#!/usr/bin/env node

/**
 * Development Server Health Monitor
 * 
 * Monitors the dev server health and automatically restarts if it becomes unresponsive.
 * Logs all events and maintains uptime statistics.
 */

import http from 'http';
import fs from 'fs';
import path from 'path';
import { spawn } from 'child_process';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const projectRoot = path.join(__dirname, '..');
const logsDir = path.join(projectRoot, '.manus-logs');
const monitorLogFile = path.join(logsDir, 'server-monitor.log');

// Ensure logs directory exists
if (!fs.existsSync(logsDir)) {
  fs.mkdirSync(logsDir, { recursive: true });
}

// Configuration
const CONFIG = {
  healthCheckUrl: 'http://localhost:3000/health',
  checkInterval: 30000, // 30 seconds
  timeout: 5000, // 5 seconds
  maxConsecutiveFailures: 3,
  restartDelay: 5000, // 5 seconds before restart
};

// State
let serverProcess = null;
let consecutiveFailures = 0;
let isRestarting = false;
let startTime = Date.now();
let restartCount = 0;
let lastHealthCheckTime = null;

/**
 * Log message to file and console
 */
function log(level, message) {
  const timestamp = new Date().toISOString();
  const logMessage = `[${timestamp}] [${level}] ${message}`;
  
  console.log(logMessage);
  
  try {
    fs.appendFileSync(monitorLogFile, logMessage + '\n');
  } catch (err) {
    console.error('Failed to write to log file:', err);
  }
}

/**
 * Perform health check
 */
function performHealthCheck() {
  return new Promise((resolve) => {
    const startTime = Date.now();
    
    const req = http.get(CONFIG.healthCheckUrl, { timeout: CONFIG.timeout }, (res) => {
      const duration = Date.now() - startTime;
      
      if (res.statusCode === 200) {
        log('INFO', `Health check passed (${duration}ms)`);
        consecutiveFailures = 0;
        lastHealthCheckTime = new Date();
        resolve(true);
      } else {
        log('WARN', `Health check failed with status ${res.statusCode}`);
        consecutiveFailures++;
        resolve(false);
      }
    });
    
    req.on('error', (err) => {
      const duration = Date.now() - startTime;
      log('WARN', `Health check error after ${duration}ms: ${err.message}`);
      consecutiveFailures++;
      resolve(false);
    });
    
    req.on('timeout', () => {
      req.destroy();
      log('WARN', `Health check timeout after ${CONFIG.timeout}ms`);
      consecutiveFailures++;
      resolve(false);
    });
  });
}

/**
 * Start development server
 */
function startServer() {
  if (isRestarting) {
    log('INFO', 'Server restart already in progress, skipping...');
    return;
  }
  
  isRestarting = true;
  restartCount++;
  
  log('INFO', `Starting development server (attempt ${restartCount})...`);
  
  try {
    serverProcess = spawn('pnpm', ['dev'], {
      cwd: projectRoot,
      stdio: 'inherit',
      shell: true,
    });
    
    serverProcess.on('error', (err) => {
      log('ERROR', `Failed to start server: ${err.message}`);
      isRestarting = false;
    });
    
    serverProcess.on('exit', (code, signal) => {
      log('WARN', `Server process exited with code ${code} and signal ${signal}`);
      isRestarting = false;
      
      // If server exits unexpectedly, restart it
      if (code !== 0 && !isRestarting) {
        log('INFO', `Scheduling server restart in ${CONFIG.restartDelay}ms...`);
        setTimeout(() => startServer(), CONFIG.restartDelay);
      }
    });
    
    // Wait a bit before marking restart as complete
    setTimeout(() => {
      isRestarting = false;
      log('INFO', 'Server restart complete');
    }, 3000);
    
  } catch (err) {
    log('ERROR', `Error spawning server process: ${err.message}`);
    isRestarting = false;
  }
}

/**
 * Stop development server
 */
function stopServer() {
  if (serverProcess) {
    log('INFO', 'Stopping development server...');
    serverProcess.kill('SIGTERM');
    serverProcess = null;
  }
}

/**
 * Get uptime statistics
 */
function getUptimeStats() {
  const uptime = Date.now() - startTime;
  const uptimeMinutes = Math.floor(uptime / 60000);
  const uptimeHours = Math.floor(uptimeMinutes / 60);
  
  return {
    uptime: `${uptimeHours}h ${uptimeMinutes % 60}m`,
    restartCount,
    consecutiveFailures,
    lastHealthCheck: lastHealthCheckTime ? lastHealthCheckTime.toISOString() : 'Never',
  };
}

/**
 * Main monitoring loop
 */
async function monitor() {
  log('INFO', 'Starting development server monitor...');
  log('INFO', `Health check interval: ${CONFIG.checkInterval}ms`);
  log('INFO', `Max consecutive failures before restart: ${CONFIG.maxConsecutiveFailures}`);
  
  startServer();
  
  // Initial delay to let server start
  await new Promise(resolve => setTimeout(resolve, 5000));
  
  // Main monitoring loop
  const monitoringInterval = setInterval(async () => {
    const isHealthy = await performHealthCheck();
    
    if (!isHealthy && consecutiveFailures >= CONFIG.maxConsecutiveFailures) {
      log('ERROR', `Server unhealthy for ${consecutiveFailures} consecutive checks. Restarting...`);
      log('INFO', `Current stats: ${JSON.stringify(getUptimeStats())}`);
      
      stopServer();
      await new Promise(resolve => setTimeout(resolve, CONFIG.restartDelay));
      startServer();
      
      // Wait for server to start
      await new Promise(resolve => setTimeout(resolve, 5000));
    }
  }, CONFIG.checkInterval);
  
  // Graceful shutdown
  process.on('SIGINT', () => {
    log('INFO', 'Received SIGINT, shutting down monitor...');
    clearInterval(monitoringInterval);
    stopServer();
    process.exit(0);
  });
  
  process.on('SIGTERM', () => {
    log('INFO', 'Received SIGTERM, shutting down monitor...');
    clearInterval(monitoringInterval);
    stopServer();
    process.exit(0);
  });
  
  // Log stats periodically
  setInterval(() => {
    const stats = getUptimeStats();
    log('INFO', `Monitor stats: ${JSON.stringify(stats)}`);
  }, 300000); // Every 5 minutes
}

// Start monitoring
monitor().catch(err => {
  log('ERROR', `Monitor error: ${err.message}`);
  process.exit(1);
});
