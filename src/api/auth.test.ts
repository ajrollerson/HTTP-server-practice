import { describe, it, expect, beforeAll } from "vitest";
import { makeJWT, validateJWT, checkPasswordHash, hashPassword } from "./auth.js";

describe("Password Hashing", () => {
  const password1 = "correctPassword123!";
  const password2 = "anotherPassword456!";
  let hash1: string;
  let hash2: string;

  beforeAll(async () => {
    hash1 = await hashPassword(password1);
    hash2 = await hashPassword(password2);
  });

  it("should return true for the correct password", async () => {
    const result = await checkPasswordHash(hash1, password1);
    expect(result).toBe(true);
  });

  it("should return false for the incorrect password", async () => {
    const result = await checkPasswordHash(hash2, password1);
    expect(result).toBe(false);
  });
});

describe("JWT Authentication", () => {
  const secret = "super-secret-key";
  const userID = "user-123-abc";

  it("should create and validate a valid JWT", () => {

    const token = makeJWT(userID, 60, secret);

    const returnedID = validateJWT(token, secret);

    expect(returnedID).toBe(userID);
  });

  it("should reject an expired JWT", () => {
    
    const token = makeJWT(userID, -10, secret);

    
    expect(() => {
      validateJWT(token, secret);
    }).toThrow();
  });

  it("should reject a JWT signed with a different secret", () => {
    const wrongSecret = "wrong-secret-key";
    
    const token = makeJWT(userID, 60, wrongSecret);


    expect(() => {
      validateJWT(token, secret);
    }).toThrow();
  });
});