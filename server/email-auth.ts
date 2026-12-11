import type { Express, Request, Response } from "express";
import * as db from "./db";
import { getSessionCookieOptions } from "./_core/cookies";
import { sdk } from "./_core/sdk";
import crypto from "crypto";

const COOKIE_NAME = "session";
const ONE_YEAR_MS = 365 * 24 * 60 * 60 * 1000;

// Use bcrypt-like hashing with crypto (production should use bcrypt package)
function hashPassword(password: string): string {
  // Generate a salt
  const salt = crypto.randomBytes(16).toString('hex');
  // Hash password with salt using PBKDF2
  const hash = crypto.pbkdf2Sync(password, salt, 100000, 64, 'sha512').toString('hex');
  // Return salt + hash combined
  return `${salt}:${hash}`;
}

function verifyPassword(password: string, storedHash: string): boolean {
  try {
    const [salt, hash] = storedHash.split(':');
    if (!salt || !hash) {
      // Fallback for old SHA256 hashes (backward compatibility)
      return crypto.createHash("sha256").update(password).digest("hex") === storedHash;
    }
    const newHash = crypto.pbkdf2Sync(password, salt, 100000, 64, 'sha512').toString('hex');
    return newHash === hash;
  } catch (error) {
    console.error("[Email Auth] Password verification error:", error);
    return false;
  }
}

export function registerEmailAuthRoutes(app: Express) {
  // Login with email/password
  app.post("/api/auth/login", async (req: Request, res: Response) => {
    const { email, password } = req.body;

    if (!email || !password) {
      res.status(400).json({ error: "email and password are required", message: "Email e senha são obrigatórios" });
      return;
    }

    try {
      // Get user by email
      const user = await db.getUserByEmail(email);

      if (!user) {
        res.status(401).json({ error: "Invalid email or password", message: "Email ou senha incorretos" });
        return;
      }

      // Check if user has passwordHash (email/password auth user)
      // If not, try to update it (user might have been created via OAuth)
      if (!user.passwordHash) {
        // Try to set password for existing user
        const passwordHash = hashPassword(password);
        await db.updateUserPassword(user.id, passwordHash);
        // Continue with login
      } else {

        // Verify password
        if (!verifyPassword(password, user.passwordHash)) {
          res.status(401).json({ error: "Invalid email or password", message: "Email ou senha incorretos" });
          return;
        }
      }

      // Refresh user data to get updated passwordHash if it was just set
      const updatedUser = await db.getUserByEmail(email);
      if (!updatedUser) {
        res.status(401).json({ error: "User not found", message: "Usuário não encontrado" });
        return;
      }

      // Create session token
      const sessionToken = await sdk.createSessionToken(updatedUser.openId, {
        name: updatedUser.name || "",
        expiresInMs: ONE_YEAR_MS,
      });

      const cookieOptions = getSessionCookieOptions(req);
      res.cookie(COOKIE_NAME, sessionToken, {
        ...cookieOptions,
        maxAge: ONE_YEAR_MS,
      });

      res.json({ 
        success: true, 
        user: { 
          id: updatedUser.id, 
          email: updatedUser.email, 
          name: updatedUser.name,
          userType: updatedUser.userType,
          phone: updatedUser.phone,
          onboardingCompleted: updatedUser.onboardingCompleted
        } 
      });
    } catch (error) {
      console.error("[Email Auth] Login failed", error);
      res.status(500).json({ error: "Login failed", message: "Erro ao fazer login. Tente novamente.", details: error instanceof Error ? error.message : String(error) });
    }
  });

  // Signup with email/password
  app.post("/api/auth/signup", async (req: Request, res: Response) => {
    const { email, password, name, phone, userType } = req.body;

    if (!email || !password || !name) {
      res.status(400).json({ error: "email, password, and name are required", message: "Email, senha e nome são obrigatórios" });
      return;
    }

    try {
      // Validate email format (allow 'admin' as special case)
      const isAdmin = email.toLowerCase() === 'admin';
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!isAdmin && !emailRegex.test(email)) {
        res.status(400).json({ error: "Invalid email format", message: "Email inválido" });
        return;
      }

      // Validate password length
      if (password.length < 6) {
        res.status(400).json({ error: "Password too short", message: "Senha deve ter pelo menos 6 caracteres" });
        return;
      }

      // Check if user already exists
      const existingUser = await db.getUserByEmail(email);
      if (existingUser) {
        res.status(409).json({ error: "User already exists", message: "Usuário já existe com este email" });
        return;
      }

      // Create new user
      const openId = `email_${crypto.randomUUID()}`;
      const passwordHash = hashPassword(password);

      await db.upsertUser({
        openId,
        name,
        email,
        loginMethod: "email",
        lastSignedIn: new Date(),
        phone: phone || null,
        userType: userType || "corretor",
        passwordHash,
      });

      // Create session token
      const sessionToken = await sdk.createSessionToken(openId, {
        name,
        expiresInMs: ONE_YEAR_MS,
      });

      const cookieOptions = getSessionCookieOptions(req);
      res.cookie(COOKIE_NAME, sessionToken, {
        ...cookieOptions,
        maxAge: ONE_YEAR_MS,
      });

      res.json({ 
        success: true, 
        user: { 
          email, 
          name,
          userType: userType || "corretor",
          phone: phone || null
        } 
      });
    } catch (error) {
      console.error("[Email Auth] Signup failed", error);
      res.status(500).json({ error: "Signup failed", message: "Erro ao criar conta. Tente novamente." });
    }
  });

  // Request password reset
  app.post("/api/auth/forgot-password", async (req: Request, res: Response) => {
    const { email } = req.body;

    if (!email) {
      res.status(400).json({ error: "email is required", message: "Email é obrigatório" });
      return;
    }

    try {
      const user = await db.getUserByEmail(email);

      if (!user) {
        // Don't reveal if user exists (security best practice)
        res.json({ success: true, message: "Se o usuário existe, um link de reset foi enviado para o email" });
        return;
      }

      // Generate reset token
      const resetToken = crypto.randomUUID();
      const resetTokenExpiry = new Date(Date.now() + 24 * 60 * 60 * 1000); // 24 hours

      // Store reset token in database
      await db.createPasswordResetToken(user.id, resetToken, resetTokenExpiry);

      // TODO: Send email with reset link
      const resetLink = `${process.env.FRONTEND_URL || 'http://localhost:3000'}/reset-password?token=${resetToken}`;
      console.log(`[Email Auth] Reset link for ${email}: ${resetLink}`);
      // await sendEmail(email, 'Reset sua senha', `Clique aqui para resetar: ${resetLink}`);

      res.json({ success: true, message: "Link de reset enviado para o email" });
    } catch (error) {
      console.error("[Email Auth] Forgot password failed", error);
      res.status(500).json({ error: "Failed to process request", message: "Erro ao processar solicitação" });
    }
  });

  // Reset password
  app.post("/api/auth/reset-password", async (req: Request, res: Response) => {
    const { token, newPassword } = req.body;

    if (!token || !newPassword) {
      res.status(400).json({ error: "token and newPassword are required", message: "Token e nova senha são obrigatórios" });
      return;
    }

    try {
      // Verify reset token from database
      const resetToken = await db.getPasswordResetToken(token);
      if (!resetToken || resetToken.expiry < new Date()) {
        res.status(400).json({ error: "Invalid or expired reset token", message: "Token inválido ou expirado" });
        return;
      }

      // Validate password length
      if (newPassword.length < 6) {
        res.status(400).json({ error: "Password too short", message: "Senha deve ter pelo menos 6 caracteres" });
        return;
      }

      // Update user password
      const passwordHash = hashPassword(newPassword);
      await db.updateUserPassword(resetToken.userId, passwordHash);
      await db.deletePasswordResetToken(token);

      res.json({ success: true, message: "Senha resetada com sucesso" });
    } catch (error) {
      console.error("[Email Auth] Reset password failed", error);
      res.status(500).json({ error: "Failed to reset password", message: "Erro ao resetar senha" });
    }
  });

  // Update user profile
  app.post("/api/auth/profile", async (req: Request, res: Response) => {
    const { name, phone, userType } = req.body;
    const userId = (req as any).userId; // Assuming middleware sets this

    if (!userId) {
      res.status(401).json({ error: "Unauthorized", message: "Não autorizado" });
      return;
    }

    try {
      const user = await db.getUserById(userId);
      if (!user) {
        res.status(404).json({ error: "User not found", message: "Usuário não encontrado" });
        return;
      }

      await db.updateUserProfile(userId, {
        name: name || user.name,
        phone: phone || user.phone,
        userType: userType || user.userType,
      });

      res.json({ success: true, message: "Perfil atualizado com sucesso" });
    } catch (error) {
      console.error("[Email Auth] Profile update failed", error);
      res.status(500).json({ error: "Failed to update profile", message: "Erro ao atualizar perfil" });
    }
  });
}
