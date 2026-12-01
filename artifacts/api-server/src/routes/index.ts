import { Router, type IRouter } from "express";
import healthRouter from "./health";
import analyticsRouter from "./analytics";
import contactRouter from "./contact";
import setupLeadsRouter from "./setupLeads";

const router: IRouter = Router();

router.use(healthRouter);
router.use(analyticsRouter);
router.use(contactRouter);
router.use(setupLeadsRouter);

export default router;
