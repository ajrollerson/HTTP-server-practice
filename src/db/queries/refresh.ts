import { db } from "../index.js";
import { NewUser, users, NewChirp, chirps, NewToken, refreshTokens } from "../schema.js";
import { asc, eq, and, isNull, gt } from "drizzle-orm";

export async function saveRefreshToken(userId: string, token: string) {
  const sixtyDaysMs = 60 * 24 * 60 * 60 * 1000;
  const result = await db
    .insert(refreshTokens)
    .values({
            token: token,
            userId: userId,
            expiresAt: new Date(Date.now() + sixtyDaysMs),
            revokedAt: null,
        })
    .returning();
  return result.length > 0;
}

export async function getUser( token: string) {
  const [result] = await db
    .select({ user: users })
    .from(refreshTokens)
    .innerJoin(users, eq(users.id, refreshTokens.userId))
    .where(and(eq(refreshTokens.token, token), isNull(refreshTokens.revokedAt), gt(refreshTokens.expiresAt, new Date())))
    .limit(1)
return result
}

export async function revokeToken( token: string) {
  const [result] = await db
  .update(refreshTokens)        
  .set({ revokedAt: new Date() }) 
  .where(eq(refreshTokens.token, token))        
  .returning();   
return result
}