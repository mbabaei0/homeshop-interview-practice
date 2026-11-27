import { createApp } from "./app.js";

// Load server/.env into process.env if it exists (Node 21.7+ built-in, no dotenv needed).
try {
  process.loadEnvFile();
} catch {
  console.warn("No .env file found – copy server/.env.example to server/.env to connect to the database.");
}

const PORT = Number(process.env.API_PORT ?? 3001);

createApp().listen(PORT, () => {
  console.log(`API listening on http://localhost:${PORT}`);
});
