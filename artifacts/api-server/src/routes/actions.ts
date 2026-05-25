import { Router, type IRouter } from "express";
import { eq, and } from "drizzle-orm";
import { db, actionsTable } from "@workspace/db";
import {
  ListActionsParams,
  ListActionsResponse,
  CreateActionParams,
  CreateActionBody,
  UpdateActionParams,
  UpdateActionBody,
  UpdateActionResponse,
  DeleteActionParams,
} from "@workspace/api-zod";
import { serialize } from "../lib/serialize";

const router: IRouter = Router({ mergeParams: true });

router.get("/trips/:tripId/actions", async (req, res): Promise<void> => {
  const params = ListActionsParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const actions = await db.select().from(actionsTable).where(eq(actionsTable.tripId, params.data.tripId)).orderBy(actionsTable.createdAt);
  res.json(ListActionsResponse.parse(serialize(actions)));
});

router.post("/trips/:tripId/actions", async (req, res): Promise<void> => {
  const params = CreateActionParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const parsed = CreateActionBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  const [action] = await db.insert(actionsTable).values({ ...parsed.data, tripId: params.data.tripId }).returning();
  res.status(201).json(action);
});

router.patch("/trips/:tripId/actions/:id", async (req, res): Promise<void> => {
  const params = UpdateActionParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const parsed = UpdateActionBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  const [action] = await db.update(actionsTable).set(parsed.data).where(and(eq(actionsTable.id, params.data.id), eq(actionsTable.tripId, params.data.tripId))).returning();
  if (!action) {
    res.status(404).json({ error: "Action not found" });
    return;
  }
  res.json(UpdateActionResponse.parse(serialize(action)));
});

router.delete("/trips/:tripId/actions/:id", async (req, res): Promise<void> => {
  const params = DeleteActionParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const [action] = await db.delete(actionsTable).where(and(eq(actionsTable.id, params.data.id), eq(actionsTable.tripId, params.data.tripId))).returning();
  if (!action) {
    res.status(404).json({ error: "Action not found" });
    return;
  }
  res.sendStatus(204);
});

export default router;
