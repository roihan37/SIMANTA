import { authConfig } from "./auth.js";
import { app } from "./app.js";
import { connect } from "./db/index.js";
const auth = authConfig();
const server = app(await connect(), auth).listen(4100, "127.0.0.1", () =>
  console.log("API SIMANTA lokal 4100"),
);
server.on("error", (error) => { console.error(error.message); process.exitCode = 1; });
