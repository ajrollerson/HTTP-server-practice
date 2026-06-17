import type { Request, Response } from "express";
import { respondWithJSON } from "./json.js";
import { BadRequestError, UnauthorizedError } from "./errors.js";
import { createUser, getUserByEmail } from "../db/queries/users.js";
import { hashPassword, checkPasswordHash } from "./auth.js";

export async function createNewUser(req: Request, res: Response) {
  type Parameters = {
    password: string;
    email: string;
  };

  const params: Parameters = req.body;

  if (!params.email && !params.password) {
    throw new BadRequestError("Please provide valid credientials!");
  } 
  const hashedPassword = await hashPassword(params.password)
  const newUser = await createUser({ hashedPassword: hashedPassword, email: params.email });
    
  if (!newUser) {
    throw new Error("Email already in use!")
  }
  respondWithJSON(res, 201, newUser);
  };

export async function loginHandler(req: Request, res: Response) {
  type LoginRequestBody = {
    password: string;
    email: string;
  };

  const params: LoginRequestBody = req.body;

  const user = await getUserByEmail(params.email);

  if (!user) {
    throw new UnauthorizedError("Unauthorized!")
  }

  const passwordCheck = await checkPasswordHash(user.hashedPassword, params.password,)

  if (!passwordCheck) {
    throw new UnauthorizedError("Unauthorized!")
  }

  const { hashedPassword, ...userResponse } = user

  respondWithJSON(res, 200, userResponse);

}




