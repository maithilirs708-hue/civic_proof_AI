const { app } = require("./app");
const { env } = require("./config/env");
const { connectToDatabase } = require("./config/db");
const mongoose = require("mongoose");

async function start() {
  await connectToDatabase(env.mongoUri);
  const server = app.listen(env.port, () => {
    console.log(`CivicProof API listening on port ${env.port}`);
  });
  const shutdown = async () => {
    server.close(async () => {
      await mongoose.disconnect();
      process.exit(0);
    });
  };
  process.on("SIGINT", shutdown);
  process.on("SIGTERM", shutdown);
}

start().catch((error) => {
  console.error(`Unable to start CivicProof API: ${error.message}`);
  process.exitCode = 1;
});
