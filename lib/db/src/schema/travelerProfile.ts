import { pgTable, text, serial, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const travelerProfileTable = pgTable("traveler_profile", {
  id: serial("id").primaryKey(),
  passportNumber: text("passport_number").notNull(),
  nationality: text("nationality").notNull(),
  emergencyContact: text("emergency_contact").notNull(),
  insurance: text("insurance").notNull().default("None"),
  esim: text("esim"),
  offlineMaps: text("offline_maps"),
  vpn: text("vpn"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const insertTravelerProfileSchema = createInsertSchema(travelerProfileTable).omit({ id: true, createdAt: true });
export type InsertTravelerProfile = z.infer<typeof insertTravelerProfileSchema>;
export type TravelerProfile = typeof travelerProfileTable.$inferSelect;
