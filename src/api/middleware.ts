import type { Request, Response, NextFunction } from "express";
import { config } from "../config.js";
import { BadRequestError, UnauthorizedError, NotFoundError, UserForbiddenError } from "./errors.js";


export function middlewareLogResponses(req: Request, res: Response, next: NextFunction) {
  res.on("finish", () => {
  if (res.statusCode < 200 || res.statusCode > 299) {
    console.log(`[NON-OK] ${req.method} ${req.url} - Status: ${res.statusCode}`)
  }
});
next()
}

export function middlewareMetricsInc(req: Request, res: Response, next: NextFunction) {
  config.api.fileServerHits++;
  next()
}

export function errorMiddleWare(
  err: Error,
  req: Request,
  res: Response,
  next: NextFunction,
) {
  if (err instanceof BadRequestError) {
    console.error(err.message);
    res.status(400).json({ error: err.message });
  } else if (err instanceof UnauthorizedError) {
    console.error(err.message);
    res.status(401).json({ error: err.message }); 
  } else if (err instanceof UserForbiddenError) {
    console.error(err.message);
    res.status(403).json({ error: err.message });
  } else if (err instanceof NotFoundError) {
    console.error(err.message);
    res.status(404).json({ error: err.message });
  } else {
    console.error(err.message);
    res.status(500).json({ error: err.message });
  }
}

