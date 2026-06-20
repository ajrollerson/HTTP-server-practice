import * as argon2 from 'argon2';
import jwt from "jsonwebtoken";
import { BadRequestError, UnauthorizedError, NotFoundError } from './errors.js';
import type { JwtPayload } from "jsonwebtoken";
import type { Request } from 'express';
import crypto from "node:crypto";

type payload = Pick<JwtPayload, "iss" | "sub" | "iat" | "exp">;

export function hashPassword(password: string): Promise<string> {
    return argon2.hash(password);
}

export function checkPasswordHash(hash: string, password: string): Promise<boolean> {
    return argon2.verify(hash, password)
}


export function makeJWT(userID: string, expiresIn: number, secret: string): string {
    return jwt.sign({
    iss: "chirpy",
    sub: userID,
    iat: Math.floor(Date.now() / 1000),
    exp: Math.floor(Date.now() / 1000) + expiresIn
}, secret)
}

export function validateJWT(tokenString: string, secret: string): string {
    let result: payload;
    try {
        result = jwt.verify(tokenString, secret) as payload;
    } catch (err) {
        throw new UnauthorizedError("Invalid token");
    }

    if (result.iss !== "chirpy") {
        throw new UnauthorizedError("Wrong issuer!")
    }
    
    if (!result.sub) {
        throw new UnauthorizedError("Missing ID");
    }

    return result.sub
}

export function getBearerToken(req: Request): string {
    const bearerToken = req.get("Authorization");
    if (!bearerToken) {
        throw new UnauthorizedError("Header not found!");
    }
    const header = "Bearer ";
    if (!bearerToken.startsWith(header)) {
        throw new UnauthorizedError("Header not formatted correctly!");
    }
    return bearerToken.slice(header.length).trim();
}

export function makeRefreshToken() {
    return crypto.randomBytes(32).toString('hex');
}

export function getAPIKey(req: Request): string {
    const APIKey = req.get("Authorization");
    if (!APIKey) {
        throw new UnauthorizedError("Header not found!");
    }
    const header = "ApiKey ";
    if (!APIKey.startsWith(header)) {
        throw new UnauthorizedError("Header not formatted correctly!");
    }
    return APIKey.slice(header.length).trim();
}