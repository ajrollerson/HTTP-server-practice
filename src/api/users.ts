import type { Request, Response } from "express";
import { respondWithJSON } from "./json.js";
import { BadRequestError, NotFoundError, UnauthorizedError } from "./errors.js";
import { becomeChirpyRed, changeUserDetails, createUser, getUserByEmail } from "../db/queries/users.js";
import { saveRefreshToken, getUser, revokeToken } from "../db/queries/refresh.js";
import { hashPassword, checkPasswordHash, makeJWT, makeRefreshToken, getBearerToken, validateJWT, getAPIKey } from "./auth.js";
import { config } from "../config.js";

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

  const defaultExpiration = 3600;
  
  const userToken = makeJWT(user.id, defaultExpiration, config.api.secret)

  const refreshToken = makeRefreshToken()
  const save = await saveRefreshToken(user.id, refreshToken)
  if (!save) {
    throw new Error("Database error! Please try again later.")
  }


  const { hashedPassword, ...userResponse } = user

  const userResponseBody = {
    ...userResponse,
    token: userToken,
    refreshToken: refreshToken,
  };

  respondWithJSON(res, 200, userResponseBody);

}

export async function refreshHandler(req: Request, res: Response) {
  const bearerToken = getBearerToken(req)
  const user = await getUser(bearerToken)
  if (!user) {
    throw new UnauthorizedError("User not found!")
  }
  respondWithJSON(res, 200, { token: makeJWT(user.user.id, 3600, config.api.secret)})
}

export async function revokeHandler(req: Request, res: Response) {
  const bearerToken = getBearerToken(req)
  await revokeToken(bearerToken)
  res.status(204).end();
}

export async function updateDetails(req: Request, res: Response) {
  type changeRequestBody = {
      password: string;
      email: string;
  };

  const params: changeRequestBody = req.body;

  const token = getBearerToken(req);
  const ownerID = validateJWT(token, config.api.secret);
  const newPassword = await hashPassword(params.password)
  const request = await changeUserDetails(newPassword, params.email, ownerID)

  const { hashedPassword, ...userResponse } = request

  respondWithJSON(res, 200, userResponse)
}


export async function becomeChirpRedHandler(req: Request, res: Response) {
  type upgradeRequestBody = {
      event: string,
      data: {
        userId: string
    };
  }

  const AuthorizationKey = getAPIKey(req)
  if (AuthorizationKey !== config.api.polkaKey) {
    return res.status(401).end()
  }

  const params: upgradeRequestBody = req.body

  if (params.event !== "user.upgraded") {
    return res.status(204).end()
  } 
    
  const upgrade = await becomeChirpyRed(params.data.userId)

  if (upgrade) {
    return res.status(204).send()
  } else {
    return res.status(404).end()
  }
}

