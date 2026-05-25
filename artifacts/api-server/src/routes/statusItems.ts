import { Router, type IRouter } from "express";
import { eq, and } from "drizzle-orm";
import { db, statusItemsTable } from "@workspace/db";
import {
  ListStatusItemsParams,
  ListStatusItemsResponse,
  CreateStatusItemParams,
  CreateStatusItemBody,
  UpdateStatusItemParams,
  UpdateStatusItemBody,
  UpdateStatusItemResponse,
  DeleteStatusItemParams,
} from "@workspace/api-zod";
import { serialize } from "../lib/serialize";

const router: IRouter = Router({ mergeParams: true });

router.get("/trips/:tripId/status-items", async (req, res): Promise<void> => {
  const params = ListStatusItemsParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const items = await db.select().from(statusItemsTable).where(eq(statusItemsTable.tripId, params.data.tripId)).orderBy(statusItemsTable.createdAt);
  res.json(ListStatusItemsResponse.parse(serialize(items)));
});

router.post("/trips/:tripId/status-items", async (req, res): Promise<void> => {
  const params = CreateStatusItemParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const parsed = CreateStatusItemBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  const [item] = await db.insert(statusItemsTable).values({ ...parsed.data, tripId: params.data.tripId }).returning();
  res.status(201).json(item);
});

router.patch("/trips/:tripId/status-items/:id", async (req, res): Promise<void> => {
  const params = UpdateStatusItemParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const parsed = UpdateStatusItemBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  const [item] = await db.update(statusItemsTable).set(parsed.data).where(and(eq(statusItemsTable.id, params.data.id), eq(statusItemsTable.tripId, params.data.tripId))).returning();
  if (!item) {
    res.status(404).json({ error: "Status item not found" });
    return;
  }
  res.json(UpdateStatusItemResponse.parse(serialize(item)));
});

router.delete("/trips/:tripId/status-items/:id", async (req, res): Promise<void> => {
  const params = DeleteStatusItemParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const [item] = await db.delete(statusItemsTable).where(and(eq(statusItemsTable.id, params.data.id), eq(statusItemsTable.tripId, params.data.tripId))).returning();
  if (!item) {
    res.status(404).json({ error: "Status item not found" });
    return;
  }
  res.sendStatus(204);
});

export default router;
