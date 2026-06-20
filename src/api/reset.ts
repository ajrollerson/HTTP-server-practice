import { config } from "../config.js";
import { reset } from "../db/queries/users.js";
import { UserForbiddenError } from "./errors.js";
import { respondWithJSON } from "./json.js";
import type { Request, Response } from "express";

export async function resetHandler(req: Request, res: Response) {
    if (config.api.platform !== "dev") {
        throw new UserForbiddenError("User not a dev!")
    }
    await reset()
    respondWithJSON(res, 200, {message: "Users deleted successfully!" } )
}

