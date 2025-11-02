import { sql } from "drizzle-orm";
import { pgTable, text, varchar, integer, timestamp, boolean } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const serviceRequests = pgTable("service_requests", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  clientName: text("client_name").notNull(),
  email: text("email").notNull(),
  phone: text("phone"),
  serviceType: text("service_type").notNull(),
  description: text("description").notNull(),
  estimatedPrice: integer("estimated_price").notNull(),
  status: text("status").notNull().default("pending"),
  adminResponse: text("admin_response"),
  respondedBy: text("responded_by"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

export const adminSessions = pgTable("admin_sessions", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  adminName: text("admin_name").notNull(),
  isOnline: boolean("is_online").notNull().default(true),
  lastSeen: timestamp("last_seen").notNull().defaultNow(),
});

export const insertServiceRequestSchema = createInsertSchema(serviceRequests, {
  estimatedPrice: z.number().int().min(1).max(100, "Maximum price is $100"),
  email: z.string().email("Invalid email format"),
  phone: z.string().optional(),
  serviceType: z.string().min(1, "Service type is required"),
  description: z.string().min(10, "Description must be at least 10 characters"),
  clientName: z.string().min(2, "Name must be at least 2 characters"),
}).omit({ 
  id: true, 
  status: true, 
  adminResponse: true, 
  respondedBy: true, 
  createdAt: true, 
  updatedAt: true 
});

export const updateServiceRequestSchema = z.object({
  status: z.enum(["pending", "accepted", "rejected"]),
  adminResponse: z.string().min(1, "Response message is required"),
  respondedBy: z.enum(["Xyous", "ZVX"]),
});

export type ServiceRequest = typeof serviceRequests.$inferSelect;
export type InsertServiceRequest = z.infer<typeof insertServiceRequestSchema>;
export type UpdateServiceRequest = z.infer<typeof updateServiceRequestSchema>;
export type AdminSession = typeof adminSessions.$inferSelect;

export const AdminNames = ["Xyous", "ZVX"] as const;
export type AdminName = typeof AdminNames[number];
