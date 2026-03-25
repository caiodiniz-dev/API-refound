import { Request, Response } from "express"
import { UserRole } from "@prisma/client"
import { prisma } from "@/database/prisma"
import { hash } from "bcrypt"
import { z } from "zod"
import { AppError } from "@/utils/AppError"

class UsersController {
  async create(request: Request, response: Response) {
    const bodySchema = z.object({
      name: z.string().trim().min(2, { message: "Nome e obrigatorio " }),
      email: z
        .string()
        .trim()
        .email({ message: "E-mail invalido" })
        .toLowerCase(),
      password: z
        .string()
        .min(6, { message: "A senha deve ter pelo menos 6 digitos" }),
      role: z
        .enum([UserRole.employee, UserRole.maneger])
        .default(UserRole.employee)
    })

    const { name, email, password, role } = bodySchema.parse(request.body)

    const userWithSameEmail = await prisma.user.findFirst({ where: { email } })

    if (userWithSameEmail) {
      throw new AppError("Ja exixte um usuario cadastrado com esse E-mail")
    }

    const hashedPassword = await hash(password, 8)

    await prisma.user.create({
      data: {
        name,
        email,
        password: hashedPassword,
        role,
      }
    })

    response.status(201).json()

  }
}

export { UsersController }