import crypto from 'node:crypto';
import { 
  OrganisationMemberRole, 
  OrgAction, 
  checkOrgPermission 
} from '@piqqe/validation';
import { memoryStore, MembershipRecord } from './store';
import { AuditService } from './audit';

export class TenantAccessError extends Error {
  statusCode = 403;
  code = 'FORBIDDEN_CROSS_TENANT_ACCESS';
  constructor(message: string) {
    super(message);
    this.name = 'TenantAccessError';
  }
}

export class TeamService {
  /**
   * Enforces cross-tenant isolation and role-based permissions (SEC-02, TEAM-02, Acceptance Test T8)
   */
  static assertTenantAccess(params: {
    userId: string;
    organisationId: string;
    action?: OrgAction;
    ipAddress?: string;
  }): { role: OrganisationMemberRole; membership?: MembershipRecord } {
    const { userId, organisationId, action, ipAddress } = params;

    const org = memoryStore.organisations.get(organisationId);
    if (!org) {
      AuditService.log({
        actorId: userId,
        actorType: 'USER',
        action: 'CROSS_TENANT_ACCESS_BLOCKED_NOT_FOUND',
        entity: 'Organisation',
        entityId: organisationId,
        ipAddress,
      });
      throw new TenantAccessError(`Organisation not found or unauthorized access: ${organisationId}`);
    }

    // Direct owner bypass check
    if (org.ownerUserId === userId) {
      return { role: 'OWNER' };
    }

    // Check membership table
    const membershipIds = memoryStore.orgMembers.get(organisationId) || [];
    let userMembership: MembershipRecord | undefined;

    for (const memId of membershipIds) {
      const m = memoryStore.memberships.get(memId);
      if (m && m.userId === userId && m.status === 'ACTIVE') {
        userMembership = m;
        break;
      }
    }

    if (!userMembership) {
      // Cross-tenant access violation! (Acceptance Test T8)
      AuditService.log({
        actorId: userId,
        actorType: 'USER',
        action: 'CROSS_TENANT_ACCESS_BLOCKED',
        entity: 'Organisation',
        entityId: organisationId,
        beforeJson: { requestedOrgId: organisationId, attemptingUserId: userId },
        ipAddress,
      });

      throw new TenantAccessError(
        `Access denied. You do not belong to organisation [${organisationId}]. Cross-tenant access attempt recorded.`
      );
    }

    // Check action permission against matrix (TEAM-02)
    if (action && !checkOrgPermission(userMembership.role, action)) {
      AuditService.log({
        actorId: userId,
        actorType: 'USER',
        action: 'INSUFFICIENT_ROLE_PERMISSION',
        entity: 'Organisation',
        entityId: organisationId,
        beforeJson: { role: userMembership.role, attemptedAction: action },
        ipAddress,
      });
      throw new TenantAccessError(
        `Forbidden: Role '${userMembership.role}' does not have permission to perform '${action}'.`
      );
    }

    return { role: userMembership.role, membership: userMembership };
  }

  /**
   * Invite a new member to the organisation (TEAM-01)
   */
  static inviteMember(params: {
    inviterUserId: string;
    organisationId: string;
    mobile: string;
    email?: string;
    role: OrganisationMemberRole;
  }): { membership: MembershipRecord; inviteToken: string } {
    const { inviterUserId, organisationId, mobile, email, role } = params;

    // Verify inviter has permission
    this.assertTenantAccess({
      userId: inviterUserId,
      organisationId,
      action: 'INVITE_MEMBER',
    });

    const cleanMobile = mobile.replace(/\D/g, '').slice(-10);

    // Look up or pre-register user
    let targetUserId = memoryStore.usersByMobile.get(cleanMobile);
    if (!targetUserId) {
      targetUserId = crypto.randomUUID();
      memoryStore.users.set(targetUserId, {
        id: targetUserId,
        mobile: cleanMobile,
        email,
        emailVerified: false,
        language: 'en',
        status: 'ACTIVE',
        isStaff: false,
        createdAt: new Date(),
        updatedAt: new Date(),
      });
      memoryStore.usersByMobile.set(cleanMobile, targetUserId);
    }

    const membershipId = crypto.randomUUID();
    const membership: MembershipRecord = {
      id: membershipId,
      userId: targetUserId,
      organisationId,
      role,
      status: 'ACTIVE',
      invitedBy: inviterUserId,
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    memoryStore.memberships.set(membershipId, membership);
    const existing = memoryStore.orgMembers.get(organisationId) || [];
    existing.push(membershipId);
    memoryStore.orgMembers.set(organisationId, existing);

    const inviteToken = crypto.randomBytes(24).toString('hex');

    AuditService.log({
      actorId: inviterUserId,
      actorType: 'USER',
      action: 'TEAM_MEMBER_INVITED',
      entity: 'Membership',
      entityId: membershipId,
      afterJson: { organisationId, invitedMobile: cleanMobile, role },
    });

    return { membership, inviteToken };
  }

  /**
   * Remove a member from the organisation (TEAM-03)
   */
  static removeMember(params: {
    removerUserId: string;
    organisationId: string;
    membershipId: string;
  }) {
    const { removerUserId, organisationId, membershipId } = params;

    this.assertTenantAccess({
      userId: removerUserId,
      organisationId,
      action: 'REMOVE_MEMBER',
    });

    const membership = memoryStore.memberships.get(membershipId);
    if (!membership || membership.organisationId !== organisationId) {
      throw new Error('Membership not found in this organisation');
    }

    if (membership.role === 'OWNER') {
      throw new Error('Cannot remove the organisation Owner.');
    }

    membership.status = 'SUSPENDED';
    membership.updatedAt = new Date();

    AuditService.log({
      actorId: removerUserId,
      actorType: 'USER',
      action: 'TEAM_MEMBER_REMOVED',
      entity: 'Membership',
      entityId: membershipId,
    });

    return { success: true };
  }

  /**
   * Get members of an organisation (TEAM-04)
   */
  static listMembers(params: {
    userId: string;
    organisationId: string;
  }) {
    const { userId, organisationId } = params;

    this.assertTenantAccess({
      userId,
      organisationId,
      action: 'VIEW_LEADS', // any member can view team list
    });

    const membershipIds = memoryStore.orgMembers.get(organisationId) || [];
    const members = [];

    // Also include Owner
    const org = memoryStore.organisations.get(organisationId);
    if (org) {
      const owner = memoryStore.users.get(org.ownerUserId);
      if (owner) {
        members.push({
          id: `owner_${org.ownerUserId}`,
          userId: owner.id,
          name: owner.name || 'Owner',
          mobile: owner.mobile,
          email: owner.email,
          role: 'OWNER' as OrganisationMemberRole,
          status: 'ACTIVE',
          isOwner: true,
        });
      }
    }

    for (const memId of membershipIds) {
      const m = memoryStore.memberships.get(memId);
      if (m && m.status !== 'SUSPENDED') {
        const u = memoryStore.users.get(m.userId);
        members.push({
          id: m.id,
          userId: m.userId,
          name: u?.name || 'Team Member',
          mobile: u?.mobile,
          email: u?.email,
          role: m.role,
          status: m.status,
          isOwner: false,
        });
      }
    }

    return members;
  }
}
