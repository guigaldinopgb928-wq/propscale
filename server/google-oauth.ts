import type { Express, Request, Response } from "express";
import * as db from "./db";
import { getSessionCookieOptions } from "./_core/cookies";
import { sdk } from "./_core/sdk";

const COOKIE_NAME = "session";
const ONE_YEAR_MS = 365 * 24 * 60 * 60 * 1000;

interface GoogleTokenResponse {
  access_token: string;
  expires_in: number;
  scope: string;
  token_type: string;
  id_token?: string;
}

interface GoogleUserInfo {
  id: string;
  email: string;
  name: string;
  picture: string;
  email_verified?: boolean;
}

async function getGoogleUserInfo(accessToken: string): Promise<GoogleUserInfo> {
  try {
    const response = await fetch("https://www.googleapis.com/oauth2/v2/userinfo", {
      headers: { Authorization: `Bearer ${accessToken}` },
    });

    if (!response.ok) {
      throw new Error(`Failed to fetch Google user info: ${response.statusText}`);
    }

    return response.json();
  } catch (error) {
    console.error("[Google OAuth] Failed to fetch user info:", error);
    throw error;
  }
}

// Decode JWT token without verification (for client-side tokens)
function decodeJWT(token: string): any {
  try {
    const parts = token.split('.');
    if (parts.length !== 3) throw new Error('Invalid token format');
    
    const decoded = JSON.parse(Buffer.from(parts[1], 'base64').toString('utf8'));
    return decoded;
  } catch (error) {
    console.error("[Google OAuth] Failed to decode JWT:", error);
    throw error;
  }
}

export function registerGoogleOAuthRoutes(app: Express) {
  app.post("/api/auth/google", async (req: Request, res: Response) => {
    const { token, credential } = req.body;

    if (!token && !credential) {
      res.status(400).json({ error: "token or credential is required", message: "Token é obrigatório" });
      return;
    }

    try {
      let googleUserInfo: GoogleUserInfo;
      const authToken = token || credential;

      // Try to decode as JWT first (client-side token)
      try {
        const decoded = decodeJWT(authToken);
        if (decoded.sub && decoded.email) {
          googleUserInfo = {
            id: decoded.sub,
            email: decoded.email,
            name: decoded.name || decoded.email.split('@')[0],
            picture: decoded.picture || '',
            email_verified: decoded.email_verified,
          };
        } else {
          throw new Error('Invalid JWT payload');
        }
      } catch (jwtError) {
        // If JWT decode fails, try as access token
        console.log("[Google OAuth] JWT decode failed, trying as access token");
        googleUserInfo = await getGoogleUserInfo(authToken);
      }

      // Validate email
      if (!googleUserInfo.email) {
        res.status(400).json({ error: "Email not provided by Google", message: "Email não fornecido pelo Google" });
        return;
      }

      // Upsert user in database
      await db.upsertUser({
        openId: `google_${googleUserInfo.id}`,
        name: googleUserInfo.name || null,
        email: googleUserInfo.email ?? null,
        loginMethod: "google",
        lastSignedIn: new Date(),
        userType: "corretor", // Default user type
      });

      // Create session token
      const sessionToken = await sdk.createSessionToken(
        `google_${googleUserInfo.id}`,
        {
          name: googleUserInfo.name || "",
          expiresInMs: ONE_YEAR_MS,
        }
      );

      const cookieOptions = getSessionCookieOptions(req);
      res.cookie(COOKIE_NAME, sessionToken, {
        ...cookieOptions,
        maxAge: ONE_YEAR_MS,
      });

      res.json({ 
        success: true, 
        user: {
          id: googleUserInfo.id,
          email: googleUserInfo.email,
          name: googleUserInfo.name,
          picture: googleUserInfo.picture,
          userType: "corretor",
        }
      });
    } catch (error) {
      console.error("[Google OAuth] Callback failed", error);
      res.status(500).json({ error: "Google OAuth callback failed", message: "Erro ao fazer login com Google. Tente novamente." });
    }
  });
}
