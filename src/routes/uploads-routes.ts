import { Router } from "express";
import multer from "multer";

import uploadConfig from "@/configs/upload";
import { verifyUserAuthorization } from "@/middlewares/verify-user-authorization";
import { UpLoadsController } from "@/controllers/uploads-controller";

const uploadsRoutes = Router()
const uploadsController = new UpLoadsController()

const upload = multer(uploadConfig.MULTER)

uploadsRoutes.use(verifyUserAuthorization(["employee"]))
uploadsRoutes.post("/", upload.single("file"), uploadsController.create)

export { uploadsRoutes }