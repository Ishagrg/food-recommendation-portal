import "dotenv/config";
import app from "./app.js";
import { connectDatabase } from "./db.js";

for (const name of ["MONGODB_URI", "JWT_SECRET", "CLIENT_URL"]) {
  if (!process.env[name]) {
    console.error(`${name} is missing. Copy .env.example to .env and fill it in.`);
    process.exit(1);
  }
}

await connectDatabase(process.env.MONGODB_URI);

const port = process.env.PORT || 4100;
app.listen(port, () => console.log(`Backend running on http://localhost:${port}`));
