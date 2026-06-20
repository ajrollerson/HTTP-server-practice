import type { Request, Response } from "express";
import { respondWithJSON } from "./json.js";
import { BadRequestError, UserForbiddenError, NotFoundError, UnauthorizedError } from "./errors.js";
import { createChirp, getChirps, getChirp, deleteChirp } from "../db/queries/users.js";
import { getBearerToken, validateJWT } from "./auth.js";
import { config } from "../config.js";


export async function createChirphandler(req: Request, res: Response) {
    type parameters = {
        body: string;
        userId: string;
    };

    const token = getBearerToken(req);
    const ownerID = validateJWT(token, config.api.secret);

    const params = req.body;

    const maxChirpLength = 140;
    if (params.body.length > maxChirpLength) {
        throw new BadRequestError("Chirp is too long. Max length is 140");
    }
    const paramList = params.body.split(" ")
    for (let i = 0; i < paramList.length; i++) {
    const word = paramList[i].toLowerCase();
        if (word === "kerfuffle" || word === "sharbert" || word === "fornax") {
            paramList[i] = "****"
        }

    }
    const cleanedBody = paramList.join(" ")

    const newchirp = await createChirp({ body: cleanedBody, userId: ownerID });


    respondWithJSON(res, 201, newchirp);
};


export async function handlerChirpsRetrieve(req: Request, res: Response) {
    let authorId: string | undefined = undefined;
    let sort: string | undefined = undefined;

    let authorIdQuery = req.query.authorId;
    if (typeof authorIdQuery === "string") {
        authorId = authorIdQuery;
    }

    let sortChoice = req.query.sort;
    if (typeof sortChoice === "string") {
        sort = sortChoice;
    }


    const result = await getChirps(authorId, sort)

    respondWithJSON(res, 200, result)
};

export async function handlerChirpRetrieve(req: Request, res: Response) {

    const { chirpId } = req.params;

    if (typeof chirpId !== "string") {
        throw new Error("Chirp ID not valid!")
    }

    const result = await getChirp(chirpId)
    


    if (!result) {
        throw new NotFoundError("Chirp not found!")
    }

    respondWithJSON(res, 200, result)
}

export async function deleteChirpHandler(req: Request, res: Response) {
    
    const token = getBearerToken(req);
    const ownerID = validateJWT(token, config.api.secret);

    const { chirpId } = req.params;

    if (typeof chirpId !== "string") {
        throw new BadRequestError("Invalid chirp ID");
    }

    const theChirp = await getChirp(chirpId)

    if (!theChirp) {
        throw new NotFoundError("Chirp not found");
    }

    if (ownerID !== theChirp.userId) {
        throw new UserForbiddenError("Unauthorized!")
    }
    const deletion = await deleteChirp(chirpId)


    if (deletion) {
        res.status(204).send()
    }
}