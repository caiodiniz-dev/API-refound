import { Router } from "express";

import { RefundsController } from "@/controllers/refunds-controllers";
import { verifyUserAuthorization } from "@/middlewares/verify-user-authorization";

const refundsRoutes = Router()
const refundsController = new RefundsController()

refundsRoutes.post(
  "/",
  verifyUserAuthorization(["employee"]),
  refundsController.create
)

refundsRoutes.get(
  "/",
  verifyUserAuthorization(["maneger"]),
  refundsController.index
)

refundsRoutes.get(
  "/:id",
  verifyUserAuthorization(["employee", "maneger"]),
  refundsController.show
)

export { refundsRoutes }