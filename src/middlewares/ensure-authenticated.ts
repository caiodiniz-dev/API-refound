import jwt from "jsonwebtoken";
const { verify } = jwt;
import { Request, Response, NextFunction } from "express";

import { authConfig } from "@/configs/auth";
import { AppError } from "@/utils/AppError";

interface TokenPayLoad {
  role: string
  sub: string
}

function ensureAuthenticated(request: Request, response: Response, next: NextFunction) {
  try {
    const authHeader = request.headers.authorization

    if (!authHeader) {
      throw new AppError("JWT token not found", 401)
    }

    const [, token] = authHeader.split(" ")

    const { role, sub: user_id } = verify(token, authConfig.jwt.secret) as TokenPayLoad

    request.user = {
      id: user_id,
      role,
    }

    return next()

  } catch (error) {
    throw new AppError("Invalid JWT token")
  }
}

export { ensureAuthenticated }