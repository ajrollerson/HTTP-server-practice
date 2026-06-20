import { ExecOptionsWithStringEncoding } from "node:child_process";
import { db } from "../index.js";
import { NewUser, users, NewChirp, chirps } from "../schema.js";
import { asc, desc, eq } from "drizzle-orm";


export async function createUser(user: NewUser) {
  const [result] = await db
    .insert(users)
    .values(user)
    .onConflictDoNothing()
    .returning();
  return result;
}

export async function reset() {
  return await db.delete(users);
}

export async function createChirp(chirp: NewChirp) {
  const [result] = await db
    .insert(chirps)
    .values(chirp)
    .returning();
  return result;
}

export async function getChirps(authorId?: string, sort?: string) {

  if (authorId) {
    const sortedUsers = await db
    .select()
    .from(chirps)
    .where(eq(chirps.userId, authorId))
    .orderBy(asc(chirps.createdAt));
    return sortedUsers
  } else if (sort === "desc") {
    const sortedUsers = await db
    .select()
    .from(chirps)
    .orderBy(desc(chirps.createdAt));
    return sortedUsers
  } else {
    const sortedUsers = await db
    .select()
    .from(chirps)
    .orderBy(asc(chirps.createdAt));
    return sortedUsers
  }
}

export async function getChirp(id: string) {
  const oneChirp = await db
  .select()
  .from(chirps)
  .where(eq(chirps.id, id));
  if (!oneChirp[0]) {
    return undefined
  }
  return oneChirp[0]
}

export async function deleteChirp(id: string) {
  const oneChirp = await db
  .delete(chirps)
  .where(eq(chirps.id, id))
  .returning();
  return oneChirp.length > 0
}

export async function getUserByEmail(email: string) {
  const user = await db
  .select()
  .from(users)
  .where(eq(users.email, email));
  return user[0]
}

export async function changeUserDetails(hashedPassword: string, email: string, userId: string) {
  const [user] = await db
    .update(users)
    .set({hashedPassword: hashedPassword, email: email  })
    .where(eq(users.id, userId))
    .returning();
  return user
}

export async function becomeChirpyRed(userId: string) {
  const user = await db
    .update(users)
    .set({isChirpyRed: true })
    .where(eq(users.id, userId))
    .returning();
  return user.length > 0
}
