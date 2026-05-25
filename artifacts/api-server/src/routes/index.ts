import { Router, type IRouter } from "express";
import healthRouter from "./health";
import tripsRouter from "./trips";
import actionsRouter from "./actions";
import statusItemsRouter from "./statusItems";
import documentsRouter from "./documents";
import packingItemsRouter from "./packingItems";
import budgetEntriesRouter from "./budgetEntries";
import dashboardRouter from "./dashboard";
import travelerProfileRouter from "./travelerProfile";

const router: IRouter = Router();

router.use(healthRouter);
router.use(tripsRouter);
router.use(actionsRouter);
router.use(statusItemsRouter);
router.use(documentsRouter);
router.use(packingItemsRouter);
router.use(budgetEntriesRouter);
router.use(dashboardRouter);
router.use(travelerProfileRouter);

export default router;
