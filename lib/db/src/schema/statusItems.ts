import { pgTable, text, serial, integer, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";
import { tripsTable } from "./trips";

export const statusItemsTable = pgTable("status_items", {
  id: serial("id").primaryKey(),
  tripId: integer("trip_id").notNull().references(() => tripsTable.id, { onDelete: "cascade" }),
  name: text("name").notNull(),
  status: text("status").notNull().default("Pending"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const insertStatusItemSchema = createInsertSchema(statusItemsTable).omit({ id: true, createdAt: true });
export type InsertStatusItem = z.infer<typeof insertStatusItemSchema>;
export type StatusItem = typeof statusItemsTable.$inferSelect;
