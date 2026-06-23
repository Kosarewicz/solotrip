import { Router, type IRouter } from "express";
import { eq, and } from "drizzle-orm";
import { db, itineraryDaysTable, itineraryEventsTable } from "@workspace/db";
import {
  ListItineraryDaysParams,
  ListItineraryDaysResponse,
  CreateItineraryDayParams,
  CreateItineraryDayBody,
  UpdateItineraryDayParams,
  UpdateItineraryDayBody,
  UpdateItineraryDayResponse,
  DeleteItineraryDayParams,
  ListItineraryEventsParams,
  ListItineraryEventsResponse,
  CreateItineraryEventParams,
  CreateItineraryEventBody,
  UpdateItineraryEventParams,
  UpdateItineraryEventBody,
  UpdateItineraryEventResponse,
  DeleteItineraryEventParams,
} from "@workspace/api-zod";
import { serialize } from "../lib/serialize";

const router: IRouter = Router({ mergeParams: true });

router.get("/trips/:tripId/itinerary-days", async (req, res): Promise<void> => {
  const params = ListItineraryDaysParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const days = await db.select().from(itineraryDaysTable)
    .where(eq(itineraryDaysTable.tripId, params.data.tripId))
    .orderBy(itineraryDaysTable.sortOrder, itineraryDaysTable.createdAt);
  res.json(ListItineraryDaysResponse.parse(serialize(days)));
});

router.post("/trips/:tripId/itinerary-days", async (req, res): Promise<void> => {
  const params = CreateItineraryDayParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const parsed = CreateItineraryDayBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  const [day] = await db.insert(itineraryDaysTable)
    .values({ ...parsed.data, tripId: params.data.tripId })
    .returning();
  res.status(201).json(serialize(day));
});

router.patch("/trips/:tripId/itinerary-days/:dayId", async (req, res): Promise<void> => {
  const params = UpdateItineraryDayParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const parsed = UpdateItineraryDayBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  const [day] = await db.update(itineraryDaysTable)
    .set(parsed.data)
    .where(and(eq(itineraryDaysTable.id, params.data.dayId), eq(itineraryDaysTable.tripId, params.data.tripId)))
    .returning();
  if (!day) {
    res.status(404).json({ error: "Itinerary day not found" });
    return;
  }
  res.json(UpdateItineraryDayResponse.parse(serialize(day)));
});

router.delete("/trips/:tripId/itinerary-days/:dayId", async (req, res): Promise<void> => {
  const params = DeleteItineraryDayParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const [day] = await db.delete(itineraryDaysTable)
    .where(and(eq(itineraryDaysTable.id, params.data.dayId), eq(itineraryDaysTable.tripId, params.data.tripId)))
    .returning();
  if (!day) {
    res.status(404).json({ error: "Itinerary day not found" });
    return;
  }
  res.sendStatus(204);
});

router.get("/trips/:tripId/itinerary-days/:dayId/events", async (req, res): Promise<void> => {
  const params = ListItineraryEventsParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const events = await db.select().from(itineraryEventsTable)
    .where(and(eq(itineraryEventsTable.dayId, params.data.dayId), eq(itineraryEventsTable.tripId, params.data.tripId)))
    .orderBy(itineraryEventsTable.sortOrder, itineraryEventsTable.time);
  res.json(ListItineraryEventsResponse.parse(serialize(events)));
});

router.post("/trips/:tripId/itinerary-days/:dayId/events", async (req, res): Promise<void> => {
  const params = CreateItineraryEventParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const parsed = CreateItineraryEventBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  const [event] = await db.insert(itineraryEventsTable)
    .values({ ...parsed.data, dayId: params.data.dayId, tripId: params.data.tripId })
    .returning();
  res.status(201).json(serialize(event));
});

router.patch("/trips/:tripId/itinerary-days/:dayId/events/:id", async (req, res): Promise<void> => {
  const params = UpdateItineraryEventParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const parsed = UpdateItineraryEventBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  const [event] = await db.update(itineraryEventsTable)
    .set(parsed.data)
    .where(and(eq(itineraryEventsTable.id, params.data.id), eq(itineraryEventsTable.dayId, params.data.dayId)))
    .returning();
  if (!event) {
    res.status(404).json({ error: "Event not found" });
    return;
  }
  res.json(UpdateItineraryEventResponse.parse(serialize(event)));
});

router.delete("/trips/:tripId/itinerary-days/:dayId/events/:id", async (req, res): Promise<void> => {
  const params = DeleteItineraryEventParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const [event] = await db.delete(itineraryEventsTable)
    .where(and(eq(itineraryEventsTable.id, params.data.id), eq(itineraryEventsTable.dayId, params.data.dayId)))
    .returning();
  if (!event) {
    res.status(404).json({ error: "Event not found" });
    return;
  }
  res.sendStatus(204);
});

export default router;
