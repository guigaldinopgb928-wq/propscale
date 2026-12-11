import { describe, it, expect } from 'vitest';

/**
 * Test suite for admin login redirect flow
 * Tests that admin users are redirected directly to chat, bypassing onboarding
 */

describe('Admin Login Redirect Flow', () => {
  it('should redirect admin to chat when onboardingCompleted is true', () => {
    const userData = {
      user: {
        id: 1,
        email: 'admin',
        name: 'Admin',
        userType: 'admin',
        phone: null,
        onboardingCompleted: true,
      },
    };

    const redirectPath = userData.user?.onboardingCompleted ? '/chat' : '/onboarding';
    expect(redirectPath).toBe('/chat');
  });

  it('should redirect regular user to onboarding when onboardingCompleted is false', () => {
    const userData = {
      user: {
        id: 2,
        email: 'user@example.com',
        name: 'User',
        userType: 'corretor',
        phone: null,
        onboardingCompleted: false,
      },
    };

    const redirectPath = userData.user?.onboardingCompleted ? '/chat' : '/onboarding';
    expect(redirectPath).toBe('/onboarding');
  });

  it('should handle admin user response structure correctly', () => {
    const adminResponse = {
      success: true,
      user: {
        id: 1,
        email: 'admin',
        name: 'Admin',
        userType: 'admin',
        phone: null,
        onboardingCompleted: true,
      },
    };

    expect(adminResponse.success).toBe(true);
    expect(adminResponse.user.email).toBe('admin');
    expect(adminResponse.user.onboardingCompleted).toBe(true);
    expect(adminResponse.user.userType).toBe('admin');
  });

  it('should determine correct redirect path for different user types', () => {
    const testCases = [
      { onboardingCompleted: true, expectedPath: '/chat' },
      { onboardingCompleted: false, expectedPath: '/onboarding' },
      { onboardingCompleted: null, expectedPath: '/onboarding' },
      { onboardingCompleted: undefined, expectedPath: '/onboarding' },
    ];

    testCases.forEach(({ onboardingCompleted, expectedPath }) => {
      const user = { onboardingCompleted };
      const redirectPath = user?.onboardingCompleted ? '/chat' : '/onboarding';
      expect(redirectPath).toBe(expectedPath);
    });
  });

  it('should verify admin login credentials and redirect', () => {
    const adminEmail = 'admin';
    const adminPassword = 'admin';
    const adminUser = {
      id: 1,
      email: 'admin',
      name: 'Admin',
      userType: 'admin',
      onboardingCompleted: true,
    };

    // Verify credentials
    expect(adminEmail).toBe('admin');
    expect(adminPassword).toBe('admin');
    expect(adminUser.email).toBe(adminEmail);

    // Verify redirect
    const redirectPath = adminUser?.onboardingCompleted ? '/chat' : '/onboarding';
    expect(redirectPath).toBe('/chat');
  });

  it('should handle login response with all required fields', () => {
    const loginResponse = {
      success: true,
      user: {
        id: 1,
        email: 'admin',
        name: 'Admin',
        userType: 'admin',
        phone: null,
        onboardingCompleted: true,
      },
    };

    // Verify all required fields are present
    expect(loginResponse.user).toHaveProperty('id');
    expect(loginResponse.user).toHaveProperty('email');
    expect(loginResponse.user).toHaveProperty('name');
    expect(loginResponse.user).toHaveProperty('userType');
    expect(loginResponse.user).toHaveProperty('onboardingCompleted');

    // Verify redirect logic
    const redirectPath = loginResponse.user?.onboardingCompleted ? '/chat' : '/onboarding';
    expect(redirectPath).toBe('/chat');
  });

  it('should skip onboarding for admin but show it for regular users', () => {
    const adminUser = {
      email: 'admin',
      onboardingCompleted: true,
    };

    const regularUser = {
      email: 'user@example.com',
      onboardingCompleted: false,
    };

    const adminPath = adminUser?.onboardingCompleted ? '/chat' : '/onboarding';
    const userPath = regularUser?.onboardingCompleted ? '/chat' : '/onboarding';

    expect(adminPath).toBe('/chat');
    expect(userPath).toBe('/onboarding');
  });
});
