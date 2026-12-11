/**
 * Health Check Endpoint
 * 
 * Provides health status information for monitoring systems
 */

import { Router } from 'express';

export function createHealthRouter() {
  const router = Router();

  /**
   * Basic health check endpoint
   */
  router.get('/health', (req, res) => {
    const health = {
      status: 'ok',
      timestamp: new Date().toISOString(),
      uptime: process.uptime(),
      memory: {
        used: Math.round(process.memoryUsage().heapUsed / 1024 / 1024),
        total: Math.round(process.memoryUsage().heapTotal / 1024 / 1024),
      },
    };

    res.status(200).json(health);
  });

  /**
   * Detailed health check endpoint
   */
  router.get('/health/detailed', (req, res) => {
    const memUsage = process.memoryUsage();
    const health = {
      status: 'ok',
      timestamp: new Date().toISOString(),
      uptime: process.uptime(),
      memory: {
        rss: Math.round(memUsage.rss / 1024 / 1024),
        heapTotal: Math.round(memUsage.heapTotal / 1024 / 1024),
        heapUsed: Math.round(memUsage.heapUsed / 1024 / 1024),
        external: Math.round(memUsage.external / 1024 / 1024),
      },
      cpu: {
        usage: process.cpuUsage(),
      },
      environment: {
        nodeVersion: process.version,
        platform: process.platform,
        arch: process.arch,
      },
    };

    res.status(200).json(health);
  });

  /**
   * Readiness check (for load balancers)
   */
  router.get('/ready', (req, res) => {
    const isReady = true; // In production, check database connection, etc.
    
    if (isReady) {
      res.status(200).json({ ready: true });
    } else {
      res.status(503).json({ ready: false, message: 'Service not ready' });
    }
  });

  /**
   * Liveness check (for Kubernetes, etc.)
   */
  router.get('/live', (req, res) => {
    const isAlive = true;
    
    if (isAlive) {
      res.status(200).json({ alive: true });
    } else {
      res.status(503).json({ alive: false });
    }
  });

  return router;
}
