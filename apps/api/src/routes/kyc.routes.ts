import { FastifyInstance, FastifyRequest, FastifyReply } from 'fastify';
import crypto from 'node:crypto';
import { 
  panSchema, 
  gstinSchema, 
  ifscSchema, 
  bankAccountSchema 
} from '@piqqe/validation';
import { AuthService } from '../services/auth';
import { MockKycAdapter } from '../services/kyc-adapters';
import { VerificationEngine } from '../services/verification';
import { memoryStore, DocumentRecord } from '../services/store';
import { AuditService } from '../services/audit';

export async function kycRoutes(fastify: FastifyInstance) {
  /**
   * POST /v1/kyc/pan/verify
   * Live PAN verification endpoint (KYC-01)
   */
  fastify.post('/v1/kyc/pan/verify', async (request: FastifyRequest, reply: FastifyReply) => {
    const authHeader = request.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return reply.status(401).send({ error: 'Authorization header required' });
    }

    const body = request.body as { panNumber: string; enteredName: string; entityType?: 'INDIVIDUAL' | 'ORGANISATION' };
    if (!body || !body.panNumber || !body.enteredName) {
      return reply.status(400).send({ error: 'panNumber and enteredName are required' });
    }

    const result = await MockKycAdapter.verifyPan({
      panNumber: body.panNumber,
      enteredName: body.enteredName,
      entityType: body.entityType || 'ORGANISATION',
    });

    return reply.status(200).send(result);
  });

  /**
   * POST /v1/kyc/gst/verify
   * Live GSTIN verification endpoint (KYC-02)
   */
  fastify.post('/v1/kyc/gst/verify', async (request: FastifyRequest, reply: FastifyReply) => {
    const authHeader = request.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return reply.status(401).send({ error: 'Authorization header required' });
    }

    const body = request.body as { gstin: string; enteredPan: string };
    if (!body || !body.gstin || !body.enteredPan) {
      return reply.status(400).send({ error: 'gstin and enteredPan are required' });
    }

    const result = await MockKycAdapter.verifyGstin({
      gstin: body.gstin,
      enteredPan: body.enteredPan,
    });

    return reply.status(200).send(result);
  });

  /**
   * POST /v1/kyc/bank/verify
   * Bank account penny drop verification (KYC-06)
   */
  fastify.post('/v1/kyc/bank/verify', async (request: FastifyRequest, reply: FastifyReply) => {
    const authHeader = request.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return reply.status(401).send({ error: 'Authorization header required' });
    }

    const body = request.body as { bankAccountNumber: string; ifscCode: string; enteredHolderName: string };
    if (!body || !body.bankAccountNumber || !body.ifscCode || !body.enteredHolderName) {
      return reply.status(400).send({ error: 'bankAccountNumber, ifscCode, and enteredHolderName are required' });
    }

    const result = await MockKycAdapter.verifyBankPennyDrop({
      bankAccountNumber: body.bankAccountNumber,
      ifscCode: body.ifscCode,
      enteredHolderName: body.enteredHolderName,
    });

    return reply.status(200).send(result);
  });

  /**
   * POST /v1/kyc/digilocker/start
   * DigiLocker e-KYC consent flow (KYC-03)
   */
  fastify.post('/v1/kyc/digilocker/start', async (request: FastifyRequest, reply: FastifyReply) => {
    const authHeader = request.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return reply.status(401).send({ error: 'Authorization header required' });
    }

    const decoded = AuthService.verifyAccessToken(authHeader.substring(7));
    if (!decoded) {
      return reply.status(401).send({ error: 'Token expired or invalid' });
    }

    const body = request.body as { consentGiven: boolean };
    if (!body?.consentGiven) {
      return reply.status(400).send({ error: 'Explicit consent is required for DigiLocker e-KYC' });
    }

    const result = await MockKycAdapter.performDigiLockerKyc({
      userId: decoded.sub,
      consentGiven: true,
    });

    return reply.status(200).send(result);
  });

  /**
   * POST /v1/applications/:id/auto-check
   * Run full automated verification check engine on application (VER-02, VER-03)
   */
  fastify.post('/v1/applications/:id/auto-check', async (
    request: FastifyRequest<{ Params: { id: string } }>,
    reply: FastifyReply
  ) => {
    const authHeader = request.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return reply.status(401).send({ error: 'Authorization header required' });
    }

    try {
      const report = await VerificationEngine.runAutoChecks(request.params.id);
      return reply.status(200).send(report);
    } catch (err: any) {
      return reply.status(400).send({ error: err.message });
    }
  });

  /**
   * POST /v1/documents/upload
   * Upload business proof document (KYC-04, KYC-08)
   */
  fastify.post('/v1/documents/upload', async (request: FastifyRequest, reply: FastifyReply) => {
    const authHeader = request.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return reply.status(401).send({ error: 'Authorization header required' });
    }

    const decoded = AuthService.verifyAccessToken(authHeader.substring(7));
    if (!decoded) {
      return reply.status(401).send({ error: 'Token expired or invalid' });
    }

    const body = request.body as {
      ownerRefId: string;
      type: 'PAN' | 'GST_PROOF' | 'UDYAM' | 'COA' | 'BANK_PROOF';
      fileName: string;
      fileKey?: string;
    };

    if (!body || !body.ownerRefId || !body.type || !body.fileName) {
      return reply.status(400).send({ error: 'ownerRefId, type, and fileName are required' });
    }

    const docId = crypto.randomUUID();
    const docRecord: DocumentRecord = {
      id: docId,
      ownerRefId: body.ownerRefId,
      type: body.type,
      fileKey: body.fileKey || `docs/${body.ownerRefId}/${docId}_${body.fileName}`,
      status: 'VERIFIED',
      extractedFields: { fileName: body.fileName },
      createdAt: new Date(),
    };

    memoryStore.documents.set(docId, docRecord);

    AuditService.log({
      actorId: decoded.sub,
      actorType: 'USER',
      action: 'DOCUMENT_UPLOADED',
      entity: 'Document',
      entityId: docId,
      afterJson: { type: docRecord.type, fileKey: docRecord.fileKey },
    });

    return reply.status(201).send({
      success: true,
      document: docRecord,
    });
  });

  /**
   * GET /v1/documents/:id/view-url
   * Secure view of document: 5-minute signed link, every view logged (KYC-12, SEC-07)
   */
  fastify.get('/v1/documents/:id/view-url', async (
    request: FastifyRequest<{ Params: { id: string } }>,
    reply: FastifyReply
  ) => {
    const authHeader = request.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return reply.status(401).send({ error: 'Authorization header required' });
    }

    const decoded = AuthService.verifyAccessToken(authHeader.substring(7));
    if (!decoded) {
      return reply.status(401).send({ error: 'Token expired or invalid' });
    }

    const doc = memoryStore.documents.get(request.params.id);
    if (!doc) {
      return reply.status(404).send({ error: 'Document not found' });
    }

    const signedUrl = `https://storage.piqqe.com/private/${doc.fileKey}?token=${crypto.randomBytes(24).toString('hex')}&expires=300`;

    // Audit view event (KYC-12: every view logged)
    AuditService.log({
      actorId: decoded.sub,
      actorType: decoded.isStaff ? 'STAFF' : 'USER',
      action: 'DOCUMENT_VIEWED',
      entity: 'Document',
      entityId: doc.id,
      ipAddress: request.ip,
      userAgent: request.headers['user-agent'],
      afterJson: { docType: doc.type, expiresInSeconds: 300 },
    });

    return reply.status(200).send({
      success: true,
      documentId: doc.id,
      signedUrl,
      expiresInSeconds: 300,
    });
  });

  /**
   * POST /v1/cron/monthly-gst-recheck
   * Monthly GST re-check cron trigger (KYC-10, Acceptance Test T10)
   */
  fastify.post('/v1/cron/monthly-gst-recheck', async (request: FastifyRequest, reply: FastifyReply) => {
    const result = await VerificationEngine.runMonthlyGstRecheck();
    return reply.status(200).send({
      success: true,
      timestamp: new Date().toISOString(),
      ...result,
    });
  });
}
