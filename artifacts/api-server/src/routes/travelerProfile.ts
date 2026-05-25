import { Router, type IRouter } from "express";
import { db, travelerProfileTable } from "@workspace/db";
import { UpsertTravelerProfileBody } from "@workspace/api-zod";
import { serialize } from "../lib/serialize";

const router: IRouter = Router();

router.get("/traveler-profile", async (_req, res): Promise<void> => {
  const [profile] = await db.select().from(travelerProfileTable).limit(1);
  if (!profile) {
    res.status(200).json(null);
    return;
  }
  res.json(profile);
});

router.put("/traveler-profile", async (req, res): Promise<void> => {
  const parsed = UpsertTravelerProfileBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [existing] = await db.select().from(travelerProfileTable).limit(1);

  if (existing) {
    const [updated] = await db
      .update(travelerProfileTable)
      .set(parsed.data)
      .returning();
    res.json(updated);
  } else {
    const [created] = await db
      .insert(travelerProfileTable)
      .values(parsed.data)
      .returning();
    res.json(created);
  }
});

export default router;
