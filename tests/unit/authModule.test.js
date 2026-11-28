// tests/unit/authModule.test.js — TDD for Authentication & Password Hashing
const AuthService = require('../../src/services/authService');
const bcrypt = require('bcrypt');

describe('AuthService (Unit Tests with Bcrypt Hashing)', () => {
  let authService;
  let mockDb;

  beforeEach(() => {
    mockDb = {
      prepare: jest.fn(),
    };
    authService = new AuthService(mockDb);
  });

  it('should authenticate user with valid credentials', async () => {
    const passwordHash = await bcrypt.hash('secret123', 10);
    const mockUser = {
      id: 1,
      username: 'receptionist',
      password_hash: passwordHash,
      role: 'receptionist',
      full_name: 'Jane Staff',
    };

    mockDb.prepare.mockReturnValue({
      get: jest.fn().mockReturnValue(mockUser),
    });

    const user = await authService.login('receptionist', 'secret123');
    expect(user).toBeDefined();
    expect(user.username).toBe('receptionist');
    expect(user.password_hash).toBeUndefined(); // Should omit hash in return
  });

  it('should reject login for non-existent user', async () => {
    mockDb.prepare.mockReturnValue({
      get: jest.fn().mockReturnValue(undefined),
    });

    await expect(authService.login('nobody', 'password')).rejects.toThrow('Invalid credentials');
  });

  it('should reject login with wrong password', async () => {
    const passwordHash = await bcrypt.hash('correctPassword', 10);
    mockDb.prepare.mockReturnValue({
      get: jest.fn().mockReturnValue({
        id: 2,
        username: 'admin',
        password_hash: passwordHash,
      }),
    });

    await expect(authService.login('admin', 'wrongPassword')).rejects.toThrow('Invalid credentials');
  });
});
