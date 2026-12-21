import { app } from "./app.js";
import { connect } from "./db/index.js";
app(await connect()).listen(4100, "127.0.0.1", () =>
  console.log("API demo lokal 4100"),
);
