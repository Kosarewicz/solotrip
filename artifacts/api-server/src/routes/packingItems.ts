import { Router, type IRouter } from "express";
import { eq, and } from "drizzle-orm";
import { db, packingItemsTable } from "@workspace/db";
import {
  ListPackingItemsParams,
  ListPackingItemsResponse,
  CreatePackingItemParams,
  CreatePackingItemBody,
  UpdatePackingItemParams,
  UpdatePackingItemBody,
  UpdatePackingItemResponse,
  DeletePackingItemParams,
} from "@workspace/api-zod";
import { serialize } from "../lib/serialize";

const router: IRouter = Router({ mergeParams: true });

router.get("/trips/:tripId/packing-items", async (req, res): Promise<void> => {
  const params = ListPackingItemsParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const items = await db.select().from(packingItemsTable).where(eq(packingItemsTable.tripId, params.data.tripId)).orderBy(packingItemsTable.createdAt);
  res.json(ListPackingItemsResponse.parse(serialize(items)));
});

router.post("/trips/:tripId/packing-items", async (req, res): Promise<void> => {
  const params = CreatePackingItemParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const parsed = CreatePackingItemBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  const [item] = await db.insert(packingItemsTable).values({ ...parsed.data, tripId: params.data.tripId }).returning();
  res.status(201).json(item);
});

router.patch("/trips/:tripId/packing-items/:id", async (req, res): Promise<void> => {
  const params = UpdatePackingItemParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const parsed = UpdatePackingItemBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  const [item] = await db.update(packingItemsTable).set(parsed.data).where(and(eq(packingItemsTable.id, params.data.id), eq(packingItemsTable.tripId, params.data.tripId))).returning();
  if (!item) {
    res.status(404).json({ error: "Packing item not found" });
    return;
  }
  res.json(UpdatePackingItemResponse.parse(serialize(item)));
});

router.delete("/trips/:tripId/packing-items/:id", async (req, res): Promise<void> => {
  const params = DeletePackingItemParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const [item] = await db.delete(packingItemsTable).where(and(eq(packingItemsTable.id, params.data.id), eq(packingItemsTable.tripId, params.data.tripId))).returning();
  if (!item) {
    res.status(404).json({ error: "Packing item not found" });
    return;
  }
  res.sendStatus(204);
});

export default router;
