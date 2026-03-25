import { Router } from "express"

import { userRoutes } from "./users-routes"
import { refundsRoutes } from "./refunds-routes"
import { sessionsRoutes } from "./sessions-routes"
import { uploadsRoutes } from "./uploads-routes"

import { ensureAuthenticated } from "@/middlewares/ensure-authenticated"

const routes = Router()

//rotas publicas
routes.use("/users", userRoutes)
routes.use("/sessions", sessionsRoutes)

//rotas privadas
routes.use(ensureAuthenticated)
routes.use("/refunds", refundsRoutes)
routes.use("/uploads", uploadsRoutes)

export { routes }