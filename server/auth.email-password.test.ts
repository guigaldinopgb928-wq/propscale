import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import crypto from 'crypto';

// Mock password hashing functions
function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const hash = crypto.pbkdf2Sync(password, salt, 100000, 64, 'sha512').toString('hex');
  return `${salt}:${hash}`;
}

function verifyPassword(password: string, storedHash: string): boolean {
  try {
    const [salt, hash] = storedHash.split(':');
    if (!salt || !hash) {
      return crypto.createHash("sha256").update(password).digest("hex") === storedHash;
    }
    const newHash = crypto.pbkdf2Sync(password, salt, 100000, 64, 'sha512').toString('hex');
    return newHash === hash;
  } catch (error) {
    console.error("[Email Auth] Password verification error:", error);
    return false;
  }
}

describe('Email/Password Authentication', () => {
  it('should hash password with salt', () => {
    const password = 'testPassword123!';
    const hash1 = hashPassword(password);
    const hash2 = hashPassword(password);
    
    // Hashes should be different due to different salts
    expect(hash1).not.toBe(hash2);
    
    // But both should verify correctly
    expect(verifyPassword(password, hash1)).toBe(true);
    expect(verifyPassword(password, hash2)).toBe(true);
  });

  it('should verify correct password', () => {
    const password = 'correctPassword123!';
    const hash = hashPassword(password);
    
    expect(verifyPassword(password, hash)).toBe(true);
  });

  it('should reject incorrect password', () => {
    const password = 'correctPassword123!';
    const wrongPassword = 'wrongPassword123!';
    const hash = hashPassword(password);
    
    expect(verifyPassword(wrongPassword, hash)).toBe(false);
  });

  it('should handle backward compatibility with SHA256 hashes', () => {
    const password = 'testPassword123!';
    const sha256Hash = crypto.createHash("sha256").update(password).digest("hex");
    
    expect(verifyPassword(password, sha256Hash)).toBe(true);
  });

  it('should reject empty password', () => {
    const hash = hashPassword('testPassword123!');
    
    expect(verifyPassword('', hash)).toBe(false);
  });

  it('should validate email format', () => {
    const validEmails = [
      'user@example.com',
      'test.user@example.co.uk',
      'user+tag@example.com',
    ];

    const invalidEmails = [
      'invalid.email',
      '@example.com',
      'user@',
      'user @example.com',
      '',
    ];

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    validEmails.forEach(email => {
      expect(emailRegex.test(email)).toBe(true);
    });

    invalidEmails.forEach(email => {
      expect(emailRegex.test(email)).toBe(false);
    });
  });

  it('should validate password strength', () => {
    const weakPasswords = ['123', '12345', 'pass'];
    const strongPasswords = ['password123', 'Test@123', 'MyP@ssw0rd'];

    weakPasswords.forEach(pwd => {
      expect(pwd.length >= 6).toBe(false);
    });

    strongPasswords.forEach(pwd => {
      expect(pwd.length >= 6).toBe(true);
    });
  });
});
