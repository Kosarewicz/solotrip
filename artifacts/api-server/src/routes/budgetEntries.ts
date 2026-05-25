import { Router, type IRouter } from "express";
import { eq, and } from "drizzle-orm";
import { db, budgetEntriesTable } from "@workspace/db";
import {
  ListBudgetEntriesParams,
  ListBudgetEntriesResponse,
  CreateBudgetEntryParams,
  CreateBudgetEntryBody,
  UpdateBudgetEntryParams,
  UpdateBudgetEntryBody,
  UpdateBudgetEntryResponse,
  DeleteBudgetEntryParams,
} from "@workspace/api-zod";
import { serialize } from "../lib/serialize";

const router: IRouter = Router({ mergeParams: true });

router.get("/trips/:tripId/budget-entries", async (req, res): Promise<void> => {
  const params = ListBudgetEntriesParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const entries = await db.select().from(budgetEntriesTable).where(eq(budgetEntriesTable.tripId, params.data.tripId)).orderBy(budgetEntriesTable.createdAt);
  res.json(ListBudgetEntriesResponse.parse(serialize(entries)));
});

router.post("/trips/:tripId/budget-entries", async (req, res): Promise<void> => {
  const params = CreateBudgetEntryParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const parsed = CreateBudgetEntryBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  const [entry] = await db.insert(budgetEntriesTable).values({ ...parsed.data, tripId: params.data.tripId }).returning();
  res.status(201).json(entry);
});

router.patch("/trips/:tripId/budget-entries/:id", async (req, res): Promise<void> => {
  const params = UpdateBudgetEntryParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const parsed = UpdateBudgetEntryBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  const [entry] = await db.update(budgetEntriesTable).set(parsed.data).where(and(eq(budgetEntriesTable.id, params.data.id), eq(budgetEntriesTable.tripId, params.data.tripId))).returning();
  if (!entry) {
    res.status(404).json({ error: "Budget entry not found" });
    return;
  }
  res.json(UpdateBudgetEntryResponse.parse(serialize(entry)));
});

router.delete("/trips/:tripId/budget-entries/:id", async (req, res): Promise<void> => {
  const params = DeleteBudgetEntryParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const [entry] = await db.delete(budgetEntriesTable).where(and(eq(budgetEntriesTable.id, params.data.id), eq(budgetEntriesTable.tripId, params.data.tripId))).returning();
  if (!entry) {
    res.status(404).json({ error: "Budget entry not found" });
    return;
  }
  res.sendStatus(204);
});

export default router;
