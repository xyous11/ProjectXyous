import { 
  type ServiceRequest, 
  type InsertServiceRequest,
  type UpdateServiceRequest,
  type AdminSession,
  type AdminName 
} from "@shared/schema";
import { randomUUID } from "crypto";

export interface IStorage {
  // Service Requests
  getAllRequests(): Promise<ServiceRequest[]>;
  getRequest(id: string): Promise<ServiceRequest | undefined>;
  createRequest(request: InsertServiceRequest): Promise<ServiceRequest>;
  updateRequest(id: string, update: UpdateServiceRequest): Promise<ServiceRequest | undefined>;
  
  // Admin Sessions
  getAllAdminSessions(): Promise<AdminSession[]>;
  getAdminSession(adminName: AdminName): Promise<AdminSession | undefined>;
  setAdminOnline(adminName: AdminName): Promise<AdminSession>;
  setAdminOffline(adminName: AdminName): Promise<void>;
  updateAdminHeartbeat(adminName: AdminName): Promise<void>;
}

export class MemStorage implements IStorage {
  private requests: Map<string, ServiceRequest>;
  private adminSessions: Map<AdminName, AdminSession>;

  constructor() {
    this.requests = new Map();
    this.adminSessions = new Map();
    
    // Initialize both admins as offline
    this.adminSessions.set("Xyous", {
      id: randomUUID(),
      adminName: "Xyous",
      isOnline: false,
      lastSeen: new Date(),
    });
    this.adminSessions.set("ZVX", {
      id: randomUUID(),
      adminName: "ZVX",
      isOnline: false,
      lastSeen: new Date(),
    });
  }

  async getAllRequests(): Promise<ServiceRequest[]> {
    return Array.from(this.requests.values());
  }

  async getRequest(id: string): Promise<ServiceRequest | undefined> {
    return this.requests.get(id);
  }

  async createRequest(insertRequest: InsertServiceRequest): Promise<ServiceRequest> {
    const id = randomUUID();
    const now = new Date();
    const request: ServiceRequest = {
      ...insertRequest,
      id,
      status: "pending",
      adminResponse: null,
      respondedBy: null,
      createdAt: now,
      updatedAt: now,
    };
    this.requests.set(id, request);
    return request;
  }

  async updateRequest(id: string, update: UpdateServiceRequest): Promise<ServiceRequest | undefined> {
    const existing = this.requests.get(id);
    if (!existing) return undefined;

    const updated: ServiceRequest = {
      ...existing,
      ...update,
      updatedAt: new Date(),
    };
    this.requests.set(id, updated);
    return updated;
  }

  async getAllAdminSessions(): Promise<AdminSession[]> {
    return Array.from(this.adminSessions.values());
  }

  async getAdminSession(adminName: AdminName): Promise<AdminSession | undefined> {
    return this.adminSessions.get(adminName);
  }

  async setAdminOnline(adminName: AdminName): Promise<AdminSession> {
    const session = this.adminSessions.get(adminName);
    if (!session) {
      const newSession: AdminSession = {
        id: randomUUID(),
        adminName,
        isOnline: true,
        lastSeen: new Date(),
      };
      this.adminSessions.set(adminName, newSession);
      return newSession;
    }

    const updated: AdminSession = {
      ...session,
      isOnline: true,
      lastSeen: new Date(),
    };
    this.adminSessions.set(adminName, updated);
    return updated;
  }

  async setAdminOffline(adminName: AdminName): Promise<void> {
    const session = this.adminSessions.get(adminName);
    if (session) {
      const updated: AdminSession = {
        ...session,
        isOnline: false,
        lastSeen: new Date(),
      };
      this.adminSessions.set(adminName, updated);
    }
  }

  async updateAdminHeartbeat(adminName: AdminName): Promise<void> {
    const session = this.adminSessions.get(adminName);
    if (session && session.isOnline) {
      const updated: AdminSession = {
        ...session,
        lastSeen: new Date(),
      };
      this.adminSessions.set(adminName, updated);
    }
  }
}

export const storage = new MemStorage();
