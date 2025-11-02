import type { Express, Request, Response, NextFunction } from "express";
import { createServer, type Server } from "http";
import { WebSocketServer, WebSocket } from "ws";
import { randomBytes } from 'crypto';
import { storage } from "./storage";
import { 
  insertServiceRequestSchema, 
  updateServiceRequestSchema,
  type AdminName,
  AdminNames
} from "@shared/schema";
import { z } from "zod";

// Admin session storage
const adminSessions = new Map<string, { adminName: AdminName; expiresAt: Date }>();

// Generate cryptographically secure session token
function generateSessionToken(): string {
  return randomBytes(32).toString('hex');
}

// Authentication middleware
function requireAdmin(req: Request, res: Response, next: NextFunction) {
  const sessionToken = req.headers['x-admin-session'] as string;
  
  if (!sessionToken) {
    return res.status(401).json({ success: false, error: 'Unauthorized - No session token' });
  }

  const session = adminSessions.get(sessionToken);
  
  if (!session) {
    return res.status(401).json({ success: false, error: 'Unauthorized - Invalid session' });
  }

  if (session.expiresAt < new Date()) {
    adminSessions.delete(sessionToken);
    return res.status(401).json({ success: false, error: 'Unauthorized - Session expired' });
  }

  // Attach admin info to request
  (req as any).adminName = session.adminName;
  next();
}

export async function registerRoutes(app: Express): Promise<Server> {
  const httpServer = createServer(app);

  // Admin Login Endpoint
  app.post('/api/admin/login', async (req, res) => {
    try {
      const { code, adminName } = req.body;
      
      if (code !== 'admin') {
        return res.status(401).json({ success: false, error: 'Invalid code' });
      }

      if (!AdminNames.includes(adminName as AdminName)) {
        return res.status(400).json({ success: false, error: 'Invalid admin name' });
      }

      const sessionToken = generateSessionToken();
      const expiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000); // 24 hours
      
      adminSessions.set(sessionToken, {
        adminName: adminName as AdminName,
        expiresAt,
      });

      res.json({ 
        success: true, 
        sessionToken,
        adminName,
      });
    } catch (error) {
      res.status(500).json({ success: false, error: 'Login failed' });
    }
  });

  // Admin Logout Endpoint
  app.post('/api/admin/logout', requireAdmin, async (req, res) => {
    const sessionToken = req.headers['x-admin-session'] as string;
    if (sessionToken) {
      // Invalidate session and set admin offline
      const session = adminSessions.get(sessionToken);
      if (session) {
        await storage.setAdminOffline(session.adminName);
      }
      adminSessions.delete(sessionToken);
      
      // Broadcast admin status update
      const sessions = await storage.getAllAdminSessions();
      wss.clients.forEach((client) => {
        if (client.readyState === 1) {
          client.send(JSON.stringify({ type: 'admin_status', data: sessions }));
        }
      });
    }
    res.json({ success: true });
  });

  // WebSocket server for real-time updates
  const wss = new WebSocketServer({ server: httpServer, path: '/ws' });

  // Store connected clients
  const clients = new Set<WebSocket>();
  const adminClients = new Map<AdminName, Set<WebSocket>>();

  wss.on('connection', (ws: WebSocket) => {
    clients.add(ws);

    ws.on('message', async (message: string) => {
      try {
        const data = JSON.parse(message.toString());
        
        // Handle admin login/presence with session validation
        if (data.type === 'admin_login' && data.adminName && data.sessionToken) {
          const session = adminSessions.get(data.sessionToken);
          
          if (!session || session.adminName !== data.adminName) {
            ws.send(JSON.stringify({ type: 'error', message: 'Unauthorized' }));
            return;
          }

          if (session.expiresAt < new Date()) {
            adminSessions.delete(data.sessionToken);
            ws.send(JSON.stringify({ type: 'error', message: 'Session expired' }));
            return;
          }

          const adminName = data.adminName as AdminName;
          
          if (!adminClients.has(adminName)) {
            adminClients.set(adminName, new Set());
          }
          adminClients.get(adminName)!.add(ws);
          
          await storage.setAdminOnline(adminName);
          
          // Broadcast admin status to all clients
          const sessions = await storage.getAllAdminSessions();
          broadcast({ type: 'admin_status', data: sessions });
        }

        // Handle admin heartbeat with session validation
        if (data.type === 'heartbeat' && data.adminName && data.sessionToken) {
          const session = adminSessions.get(data.sessionToken);
          
          if (session && session.adminName === data.adminName && session.expiresAt >= new Date()) {
            await storage.updateAdminHeartbeat(data.adminName as AdminName);
          }
        }
      } catch (error) {
        console.error('WebSocket message error:', error);
      }
    });

    ws.on('close', async () => {
      clients.delete(ws);
      
      // Remove from admin clients and set offline
      for (const [adminName, wsSet] of adminClients.entries()) {
        if (wsSet.has(ws)) {
          wsSet.delete(ws);
          if (wsSet.size === 0) {
            await storage.setAdminOffline(adminName);
            const sessions = await storage.getAllAdminSessions();
            broadcast({ type: 'admin_status', data: sessions });
          }
        }
      }
    });

    // Send initial data
    (async () => {
      const requests = await storage.getAllRequests();
      const sessions = await storage.getAllAdminSessions();
      ws.send(JSON.stringify({ type: 'initial_data', requests, sessions }));
    })();
  });

  function broadcast(message: any) {
    const data = JSON.stringify(message);
    clients.forEach((client) => {
      if (client.readyState === WebSocket.OPEN) {
        client.send(data);
      }
    });
  }

  // Service Requests API
  app.get('/api/requests', async (req, res) => {
    try {
      const requests = await storage.getAllRequests();
      res.json(requests);
    } catch (error) {
      res.status(500).json({ success: false, error: 'Failed to fetch requests' });
    }
  });

  app.get('/api/requests/:id', async (req, res) => {
    try {
      const request = await storage.getRequest(req.params.id);
      if (!request) {
        return res.status(404).json({ success: false, error: 'Request not found' });
      }
      res.json(request);
    } catch (error) {
      res.status(500).json({ success: false, error: 'Failed to fetch request' });
    }
  });

  app.post('/api/requests', async (req, res) => {
    try {
      const validated = insertServiceRequestSchema.parse(req.body);
      const request = await storage.createRequest(validated);
      
      // Broadcast new request to all connected clients
      broadcast({ type: 'new_request', data: request });
      
      res.json({ success: true, data: request });
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ 
          success: false, 
          error: error.errors[0]?.message || 'Validation failed' 
        });
      }
      res.status(500).json({ success: false, error: 'Failed to create request' });
    }
  });

  app.patch('/api/requests/:id', requireAdmin, async (req, res) => {
    try {
      const validated = updateServiceRequestSchema.parse(req.body);
      const request = await storage.updateRequest(req.params.id, validated);
      
      if (!request) {
        return res.status(404).json({ success: false, error: 'Request not found' });
      }
      
      // Broadcast updated request to all connected clients
      broadcast({ type: 'request_updated', data: request });
      
      res.json({ success: true, data: request });
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ 
          success: false, 
          error: error.errors[0]?.message || 'Validation failed' 
        });
      }
      res.status(500).json({ success: false, error: 'Failed to update request' });
    }
  });

  // Admin Status API
  app.get('/api/admin/status', async (req, res) => {
    try {
      const sessions = await storage.getAllAdminSessions();
      res.json(sessions);
    } catch (error) {
      res.status(500).json({ success: false, error: 'Failed to fetch admin status' });
    }
  });

  return httpServer;
}
