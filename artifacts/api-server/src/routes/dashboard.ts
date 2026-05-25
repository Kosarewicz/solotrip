import { Router, type IRouter } from "express";
import { eq } from "drizzle-orm";
import { db, tripsTable, actionsTable, statusItemsTable, packingItemsTable, budgetEntriesTable } from "@workspace/db";
import { GetTripDashboardParams } from "@workspace/api-zod";
import { serialize } from "../lib/serialize";

const router: IRouter = Router();

router.get("/trips/:tripId/dashboard", async (req, res): Promise<void> => {
  const params = GetTripDashboardParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const { tripId } = params.data;

  const [trip] = await db.select().from(tripsTable).where(eq(tripsTable.id, tripId));
  if (!trip) {
    res.status(404).json({ error: "Trip not found" });
    return;
  }

  const [actions, statusItems, packingItems, budgetEntries] = await Promise.all([
    db.select().from(actionsTable).where(eq(actionsTable.tripId, tripId)).orderBy(actionsTable.createdAt),
    db.select().from(statusItemsTable).where(eq(statusItemsTable.tripId, tripId)).orderBy(statusItemsTable.createdAt),
    db.select().from(packingItemsTable).where(eq(packingItemsTable.tripId, tripId)),
    db.select().from(budgetEntriesTable).where(eq(budgetEntriesTable.tripId, tripId)),
  ]);

  const today = new Date();
  const endDate = new Date(trip.endDate);
  const daysLeft = Math.max(0, Math.ceil((endDate.getTime() - today.getTime()) / (1000 * 60 * 60 * 24)));

  const actionsPending = actions.filter((a) => a.status === "pending").length;
  const actionsDone = actions.filter((a) => a.status === "done").length;

  const packingTotal = packingItems.length;
  const packingPacked = packingItems.filter((p) => p.packed).length;

  const budgetTotal = budgetEntries.reduce((sum, e) => sum + e.amount, 0);
  const budgetSpent = budgetEntries.reduce((sum, e) => sum + e.amount, 0);

  const recentActions = actions.slice(0, 5);

  res.json(serialize({
    trip,
    daysLeft,
    actionsPending,
    actionsDone,
    packingTotal,
    packingPacked,
    budgetTotal,
    budgetSpent,
    statusItems,
    recentActions,
  }));
});

export default router;
