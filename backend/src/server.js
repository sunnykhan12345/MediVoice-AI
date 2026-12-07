import { configureCloudinary } from "./config/cloudinary.js";
import { connectDatabase } from "./config/database.js";
import { env, hasMongoConfig } from "./config/environment.js";
import { createApp } from "./app.js";

async function startServer() {
  const cloudinaryReady = configureCloudinary();
  console.log(
    cloudinaryReady
      ? "[Cloudinary] Configured and ready"
      : "[Cloudinary] Missing credentials in .env (file upload disabled until set)"
  );

  if (hasMongoConfig()) {
    await connectDatabase();
    console.log("[MongoDB] Connected successfully");
  } else {
    console.warn(
      "[MongoDB] MONGO_URI is not configured in backend/.env — starting server in health-check mode"
    );
  }

  const app = createApp();
  app.listen(env.port, () => {
    console.log(`[MediVoice Backend] Listening on http://localhost:${env.port}`);
  });
}

startServer().catch((err) => {
  console.error("[MediVoice Backend] Failed to start:", err);
  process.exit(1);
});
