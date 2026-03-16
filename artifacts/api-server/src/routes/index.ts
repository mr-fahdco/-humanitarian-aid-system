import { Router, type IRouter } from "express";
import healthRouter from "./health";
import beneficiaries from "./beneficiaries";
import aidItems from "./aid-items";
import distributionCenters from "./distribution-centers";
import users from "./users";
import distributions from "./distributions";
import reports from "./reports";

const router: IRouter = Router();

router.use(healthRouter);
router.use("/beneficiaries", beneficiaries);
router.use("/aid-items", aidItems);
router.use("/distribution-centers", distributionCenters);
router.use("/users", users);
router.use("/distributions", distributions);
router.use("/reports", reports);

export default router;
