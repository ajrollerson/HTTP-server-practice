process.loadEnvFile()

import express from "express";
import { handlerReadiness, metricsHandler} from "./api/readiness.js";
import { middlewareLogResponses, middlewareMetricsInc, errorMiddleWare } from "./api/middleware.js";
import { becomeChirpRedHandler, createNewUser, loginHandler, refreshHandler, revokeHandler, updateDetails } from "./api/users.js"; 
import { createChirphandler, handlerChirpsRetrieve, handlerChirpRetrieve, deleteChirpHandler } from "./api/chirps.js";
import { resetHandler } from "./api/reset.js";
import { config } from "./config.js";

import postgres from "postgres";
import { migrate } from "drizzle-orm/postgres-js/migrator";
import { drizzle } from "drizzle-orm/postgres-js";

const migrationClient = postgres(config.db.url, { max: 1 });
await migrate(drizzle(migrationClient), config.db.migrationConfig);

const app = express();


app.use(middlewareLogResponses)
app.use(express.json());
app.use("/app", middlewareMetricsInc, express.static("./src/app"))
app.use("/app", express.static("./src/app"));
app.use("/app/assets/logo.png", express.static("assets/logo.png"));

app.get("/api/healthz", handlerReadiness);
app.get("/admin/metrics", metricsHandler)
app.post("/admin/reset", resetHandler)
app.post("/api/users", createNewUser)
app.post("/api/polka/webhooks", becomeChirpRedHandler)
app.post("/api/chirps", createChirphandler)
app.post("/api/login", loginHandler)
app.post("/api/refresh", refreshHandler)
app.post("/api/revoke", revokeHandler)
app.put("/api/users", updateDetails)
app.get("/api/chirps", handlerChirpsRetrieve)
app.get("/api/chirps/:chirpId", handlerChirpRetrieve)
app.delete("/api/chirps/:chirpId", deleteChirpHandler)
app.use(errorMiddleWare);



app.listen(config.api.port, () => {
  console.log(`Server is running at http://localhost:${config.api.port}`);
});