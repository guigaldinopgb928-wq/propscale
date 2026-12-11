#!/usr/bin/env node

import crypto from 'crypto';
import mysql from 'mysql2/promise';
import dotenv from 'dotenv';
import { fileURLToPath } from 'url';
import { dirname } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

dotenv.config({ path: `${__dirname}/../.env` });

const dbUrl = process.env.DATABASE_URL || process.env.VITE_DATABASE_URL;
if (!dbUrl) {
  console.error('❌ DATABASE_URL environment variable not set');
  console.error('Available env vars:', Object.keys(process.env).filter(k => k.includes('DATABASE') || k.includes('DB')));
  process.exit(1);
}

// Parse connection string
const url = new URL(dbUrl);
const config = {
  host: url.hostname,
  port: parseInt(url.port),
  user: url.username,
  password: url.password,
  database: url.pathname.split('/')[1],
  ssl: { rejectUnauthorized: true },
};

const adminEmail = process.env.ADMIN_EMAIL;
const adminPassword = process.env.ADMIN_PASSWORD;
if (!adminEmail || !adminPassword || adminPassword.length < 12) {
  console.error('❌ Defina ADMIN_EMAIL e ADMIN_PASSWORD (mínimo de 12 caracteres) antes de rodar este script.');
  process.exit(1);
}

async function createAdmin() {
  let connection;
  try {
    console.log('🔗 Connecting to database...');
    connection = await mysql.createConnection(config);
    
    const salt = crypto.randomBytes(16).toString('hex');
    const hash = crypto.pbkdf2Sync(adminPassword, salt, 100000, 64, 'sha512').toString('hex');
    const passwordHash = `${salt}:${hash}`;
    
    const openId = `email_${crypto.randomUUID()}`;
    
    console.log('👤 Creating admin user...');
    
    // Check if admin exists
    const [rows] = await connection.query(
      'SELECT id FROM users WHERE email = ?',
      [adminEmail]
    );
    
    if (rows.length > 0) {
      console.log('📝 Admin user already exists. Updating password...');
      await connection.query(
        'UPDATE users SET passwordHash = ?, loginMethod = ?, role = ? WHERE email = ?',
        [passwordHash, 'email', 'admin', adminEmail]
      );
    } else {
      console.log('➕ Inserting new admin user...');
      await connection.query(
        `INSERT INTO users (openId, email, name, passwordHash, loginMethod, role, userType, onboardingCompleted, createdAt, lastSignedIn) 
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, NOW(), NOW())`,
        [openId, adminEmail, 'Admin', passwordHash, 'email', 'admin', 'admin', true]
      );
    }
    
    console.log('\n✅ Admin user created/updated successfully!\n');
    console.log(`📧 Login with: ${adminEmail}\n`);
    
  } catch (error) {
    console.error('❌ Error:', error.message);
    process.exit(1);
  } finally {
    if (connection) {
      await connection.end();
    }
  }
}

createAdmin();
