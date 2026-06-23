import { pgTable, text, serial, integer, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";
import { itineraryDaysTable } from "./itineraryDays";
import { tripsTable } from "./trips";

export const itineraryEventsTable = pgTable("itinerary_events", {
  id: serial("id").primaryKey(),
  dayId: integer("day_id").notNull().references(() => itineraryDaysTable.id, { onDelete: "cascade" }),
  tripId: integer("trip_id").notNull().references(() => tripsTable.id, { onDelete: "cascade" }),
  time: text("time").notNull(),
  type: text("type").notNull().default("explore"),
  title: text("title").notNull(),
  note: text("note"),
  status: text("status").notNull().default("planned"),
  sortOrder: integer("sort_order").notNull().default(0),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const insertItineraryEventSchema = createInsertSchema(itineraryEventsTable).omit({ id: true, createdAt: true });
export type InsertItineraryEvent = z.infer<typeof insertItineraryEventSchema>;
export type ItineraryEvent = typeof itineraryEventsTable.$inferSelect;
