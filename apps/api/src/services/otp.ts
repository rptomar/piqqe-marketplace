import crypto from 'node:crypto';
import { memoryStore, OtpRecord } from './store';

export interface RequestOtpResult {
  success: boolean;
  message: string;
  resendCooldownSeconds: number;
  testOtp?: string; // provided only in non-production
  lockedRemainingSeconds?: number;
}

export interface VerifyOtpResult {
  success: boolean;
  message: string;
  isNewUser?: boolean;
  userId?: string;
  attemptsLeft?: number;
  lockedRemainingSeconds?: number;
}

const OTP_VALIDITY_MS = 5 * 60 * 1000; // 5 minutes
const LOCKOUT_MS = 15 * 60 * 1000; // 15 minutes lockout after 5 wrong attempts
const RESEND_COOLDOWN_MS = 30 * 1000; // 30 seconds
const MAX_ATTEMPTS = 5;
const MAX_HOURLY_PER_MOBILE = 5;
const MAX_HOURLY_PER_IP = 20;

export class OtpService {
  /**
   * Request an OTP (AUTH-01)
   */
  static requestOtp(mobile: string, ipAddress: string): RequestOtpResult {
    const now = Date.now();

    // Check IP rate limit (max 20/hour/IP)
    const ipData = memoryStore.ipOtpCounters.get(ipAddress) || { count: 0, windowStart: now };
    if (now - ipData.windowStart > 60 * 60 * 1000) {
      ipData.count = 0;
      ipData.windowStart = now;
    }
    if (ipData.count >= MAX_HOURLY_PER_IP) {
      return {
        success: false,
        message: 'Too many OTP requests from this IP. Please try again after an hour.',
        resendCooldownSeconds: 60,
      };
    }

    const existing = memoryStore.otpChallenges.get(mobile);

    // Check if account/number is locked due to 5 wrong attempts
    if (existing?.lockedUntil && existing.lockedUntil.getTime() > now) {
      const remainingSeconds = Math.ceil((existing.lockedUntil.getTime() - now) / 1000);
      return {
        success: false,
        message: `Account temporarily locked due to multiple incorrect attempts. Try again in ${Math.ceil(remainingSeconds / 60)} minutes.`,
        resendCooldownSeconds: remainingSeconds,
        lockedRemainingSeconds: remainingSeconds,
      };
    }

    // Check 30-second cooldown
    if (existing && now - existing.lastRequestedAt.getTime() < RESEND_COOLDOWN_MS) {
      const waitSeconds = Math.ceil((RESEND_COOLDOWN_MS - (now - existing.lastRequestedAt.getTime())) / 1000);
      return {
        success: false,
        message: `Please wait ${waitSeconds} seconds before requesting a new OTP.`,
        resendCooldownSeconds: waitSeconds,
      };
    }

    // Check hourly limit per mobile (max 5/hour)
    if (existing) {
      const hourPassed = now - existing.createdAt.getTime() > 60 * 60 * 1000;
      if (!hourPassed && existing.requestCountPerHour >= MAX_HOURLY_PER_MOBILE) {
        return {
          success: false,
          message: 'Max hourly OTP requests reached for this mobile number. Please try again after an hour.',
          resendCooldownSeconds: 60,
        };
      }
    }

    // Generate 6-digit OTP
    const otp = Math.floor(100000 + Math.random() * 900000).toString();

    // In local dev, predictable fixed OTP for convenience if desired or random
    const newRecord: OtpRecord = {
      id: crypto.randomUUID(),
      mobile,
      otp,
      attempts: 0,
      lockedUntil: undefined,
      expiresAt: new Date(now + OTP_VALIDITY_MS),
      lastRequestedAt: new Date(now),
      requestCountPerHour: existing ? existing.requestCountPerHour + 1 : 1,
      createdAt: existing ? existing.createdAt : new Date(now),
    };

    memoryStore.otpChallenges.set(mobile, newRecord);

    // Update IP counter
    ipData.count += 1;
    memoryStore.ipOtpCounters.set(ipAddress, ipData);

    console.log(`[OTP SERVICE] Sent OTP ${otp} to mobile: +91 ${mobile}`);

    return {
      success: true,
      message: 'OTP sent successfully to your mobile number.',
      resendCooldownSeconds: 30,
      testOtp: process.env.NODE_ENV !== 'production' ? otp : undefined,
    };
  }

  /**
   * Verify an OTP (AUTH-01)
   */
  static verifyOtp(mobile: string, enteredOtp: string): VerifyOtpResult {
    const now = Date.now();
    const challenge = memoryStore.otpChallenges.get(mobile);

    if (!challenge) {
      return {
        success: false,
        message: 'No active OTP request found. Please request a new OTP.',
      };
    }

    // Check lockout
    if (challenge.lockedUntil && challenge.lockedUntil.getTime() > now) {
      const remainingSeconds = Math.ceil((challenge.lockedUntil.getTime() - now) / 1000);
      return {
        success: false,
        message: `Account locked. Please try again in ${Math.ceil(remainingSeconds / 60)} minutes.`,
        lockedRemainingSeconds: remainingSeconds,
      };
    }

    // Check expiration (5 min)
    if (challenge.expiresAt.getTime() < now) {
      return {
        success: false,
        message: 'This OTP has expired. Please request a new one.',
      };
    }

    // Check code correctness
    if (challenge.otp !== enteredOtp) {
      challenge.attempts += 1;

      if (challenge.attempts >= MAX_ATTEMPTS) {
        challenge.lockedUntil = new Date(now + LOCKOUT_MS);
        memoryStore.otpChallenges.set(mobile, challenge);
        const lockMinutes = Math.ceil(LOCKOUT_MS / 60000);
        return {
          success: false,
          message: `Too many failed attempts. Your account is locked for ${lockMinutes} minutes.`,
          attemptsLeft: 0,
          lockedRemainingSeconds: Math.ceil(LOCKOUT_MS / 1000),
        };
      }

      const attemptsLeft = MAX_ATTEMPTS - challenge.attempts;
      memoryStore.otpChallenges.set(mobile, challenge);

      return {
        success: false,
        message: `That code is incorrect. ${attemptsLeft} ${attemptsLeft === 1 ? 'try' : 'tries'} left.`,
        attemptsLeft,
      };
    }

    // Verified! Clear challenge
    memoryStore.otpChallenges.delete(mobile);

    // Retrieve or create User (AUTH-04: one account per mobile)
    let userId = memoryStore.usersByMobile.get(mobile);
    let isNewUser = false;

    if (!userId) {
      isNewUser = true;
      userId = crypto.randomUUID();
      const newUser = {
        id: userId,
        mobile,
        emailVerified: false,
        language: 'en',
        status: 'ACTIVE' as const,
        isStaff: false,
        roles: [],
        createdAt: new Date(),
        updatedAt: new Date(),
      };
      memoryStore.users.set(userId, newUser);
      memoryStore.usersByMobile.set(mobile, userId);
    }

    return {
      success: true,
      message: 'Mobile number verified successfully.',
      isNewUser,
      userId,
    };
  }
}
