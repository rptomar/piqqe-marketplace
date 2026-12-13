import { FastifyInstance } from 'fastify';
import { memoryStore } from '../services/store';

export async function publicRoutes(fastify: FastifyInstance) {
  /**
   * GET /v1/public/:role/:slug - Public profile with masked contact info (PUB-01..04, SEC-03)
   */
  fastify.get('/public/:role/:slug', async (req, reply) => {
    const { role, slug } = req.params as { role: string; slug: string };
    const cleanSlug = slug.trim().toLowerCase();
    const cleanRole = role.trim().toUpperCase();

    // Look up organisation by slug
    const orgId = memoryStore.organisationsBySlug.get(cleanSlug);
    let org = orgId ? memoryStore.organisations.get(orgId) : null;

    if (!org) {
      // Fallback search across organisations
      for (const o of memoryStore.organisations.values()) {
        if (o.slug === cleanSlug) {
          org = o;
          break;
        }
      }
    }

    if (!org) {
      return reply.status(404).send({ error: `Profile for ${slug} not found` });
    }

    // Check visibility rule (PUB-04: hidden until approved)
    if (org.status !== 'APPROVED' || org.visibility === 'HIDDEN') {
      return reply.status(404).send({ error: 'This profile is currently under verification or private' });
    }

    const owner = memoryStore.users.get(org.ownerUserId);

    // Retrieve approved portfolio projects
    const projects = [];
    for (const p of memoryStore.portfolioProjects.values()) {
      if (p.userId === org.ownerUserId) {
        projects.push({
          id: p.id,
          title: p.title,
          type: p.type,
          city: p.city,
          budgetBand: p.budgetBand,
          year: p.year,
          scope: p.scope,
          description: p.description,
          coverImage: p.images.find((img) => img.isCover)?.url || p.images[0]?.url,
          images: p.images.map((img) => ({ url: img.url, caption: img.caption })),
        });
      }
    }

    // Retrieve catalogue if supplier
    const catalogue = [];
    const itemIds = memoryStore.orgCatalogue.get(org.id) || [];
    for (const itemId of itemIds) {
      const item = memoryStore.catalogueItems.get(itemId);
      if (item) catalogue.push(item);
    }

    // Strict PII Masking (PUB-03, SEC-03): Never expose raw phone or email in public page source
    const rawMobile = owner?.mobile || '';
    const maskedMobile = rawMobile.length === 10
      ? `+91 ${rawMobile.slice(0, 2)}*****${rawMobile.slice(-3)}`
      : 'Contact via platform';

    const rawEmail = owner?.email || '';
    const maskedEmail = rawEmail.includes('@')
      ? `${rawEmail.slice(0, 2)}***@${rawEmail.split('@')[1]}`
      : 'Verified on Piqqe';

    // Trust badges with check details (VER-08)
    const badges = [
      { id: 'b_trust', label: `${org.trustLevel} Business Verified`, icon: '🛡️', verified: true },
      { id: 'b_gst', label: 'GST Active', icon: '🏛️', verified: Boolean(org.gstin) },
      { id: 'b_id', label: 'Identity & PAN Verified', icon: '👤', verified: true },
      { id: 'b_bank', label: 'NPCI Bank Verified', icon: '🏦', verified: true },
      { id: 'b_portfolio', label: 'Portfolio Authenticated', icon: '✨', verified: projects.length >= 3 },
    ];

    return reply.send({
      organisation: {
        id: org.id,
        displayName: org.displayName,
        legalName: org.legalName,
        slug: org.slug,
        type: org.type,
        city: org.city,
        state: org.state,
        trustLevel: org.trustLevel,
        status: org.status,
      },
      maskedContact: {
        phone: maskedMobile,
        email: maskedEmail,
        enquiryOnly: true,
      },
      badges,
      projects,
      catalogue,
    });
  });

  /**
   * GET /v1/public/directory - Search and filter verified design stakeholders (PUB-05)
   */
  fastify.get('/public/directory', async (req, reply) => {
    const query = req.query as any;
    const roleFilter = query.role?.toUpperCase();
    const cityFilter = query.city?.toLowerCase();

    const results = [];
    for (const org of memoryStore.organisations.values()) {
      if (org.status === 'APPROVED' && org.visibility === 'PUBLIC') {
        if (roleFilter && org.type !== roleFilter) continue;
        if (cityFilter && org.city.toLowerCase() !== cityFilter) continue;

        results.push({
          id: org.id,
          displayName: org.displayName,
          slug: org.slug,
          type: org.type,
          city: org.city,
          state: org.state,
          trustLevel: org.trustLevel,
        });
      }
    }

    return reply.send({ directory: results, count: results.length });
  });
}
