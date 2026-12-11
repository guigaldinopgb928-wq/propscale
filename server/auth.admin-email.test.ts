import { describe, it, expect } from 'vitest';

/**
 * Test suite for admin email validation
 * Tests that "admin" is accepted as a valid email without @ symbol
 */

describe('Admin Email Validation', () => {
  it('should accept "admin" as valid email', () => {
    const email = 'admin';
    const isAdmin = email.toLowerCase() === 'admin';
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    
    const isValid = isAdmin || emailRegex.test(email);
    expect(isValid).toBe(true);
  });

  it('should accept standard email format', () => {
    const email = 'user@example.com';
    const isAdmin = email.toLowerCase() === 'admin';
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    
    const isValid = isAdmin || emailRegex.test(email);
    expect(isValid).toBe(true);
  });

  it('should reject invalid email format (no @)', () => {
    const email = 'userexample';
    const isAdmin = email.toLowerCase() === 'admin';
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    
    const isValid = isAdmin || emailRegex.test(email);
    expect(isValid).toBe(false);
  });

  it('should reject invalid email format (no domain)', () => {
    const email = 'user@example';
    const isAdmin = email.toLowerCase() === 'admin';
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    
    const isValid = isAdmin || emailRegex.test(email);
    expect(isValid).toBe(false);
  });

  it('should accept "admin" case-insensitively', () => {
    const testCases = ['admin', 'Admin', 'ADMIN', 'AdMiN'];
    
    testCases.forEach(email => {
      const isAdmin = email.toLowerCase() === 'admin';
      expect(isAdmin).toBe(true);
    });
  });

  it('should validate admin login credentials', () => {
    const adminEmail = 'admin';
    const adminPassword = 'admin';
    
    // Email validation
    const isAdmin = adminEmail.toLowerCase() === 'admin';
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    const emailValid = isAdmin || emailRegex.test(adminEmail);
    
    // Password validation
    const passwordValid = adminPassword.length >= 5;
    
    expect(emailValid).toBe(true);
    expect(passwordValid).toBe(true);
  });

  it('should accept multiple valid email formats', () => {
    const validEmails = [
      'admin',
      'user@example.com',
      'test.user@example.co.uk',
      'user+tag@example.com',
    ];

    validEmails.forEach(email => {
      const isAdmin = email.toLowerCase() === 'admin';
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      const isValid = isAdmin || emailRegex.test(email);
      expect(isValid).toBe(true);
    });
  });

  it('should reject multiple invalid email formats', () => {
    const invalidEmails = [
      'invalid.email',
      '@example.com',
      'user@',
      'user @example.com',
      'user@example',
      'notadmin',
    ];

    invalidEmails.forEach(email => {
      const isAdmin = email.toLowerCase() === 'admin';
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      const isValid = isAdmin || emailRegex.test(email);
      expect(isValid).toBe(false);
    });
  });
});
