const app = require("./app");
const env = require("./config/env");
const { closePool, initializePool } = require("./db/oracle");

async function startServer() {
  try {
    await initializePool();

    const server = app.listen(env.port, () => {
      console.log(`API server listening on port ${env.port}`);
    });

    async function shutdown(signal) {
      console.log(`Received ${signal}. Shutting down gracefully...`);
      server.close(async () => {
        await closePool();
        process.exit(0);
      });
    }

    process.on("SIGINT", () => shutdown("SIGINT"));
    process.on("SIGTERM", () => shutdown("SIGTERM"));
  } catch (error) {
    console.error("Failed to start server:", error);
    process.exit(1);
  }
}

startServer();
