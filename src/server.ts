import "dotenv/config";
import cors from "cors";
import express from "express";
import path from "node:path";
import { routineRoutes } from "./routes/routineRoutes";

const app = express();
const port = Number(process.env.PORT) || 3333;

app.use(cors());
app.use(express.json());
app.use(express.static(path.resolve(process.cwd(), "public")));

app.get("/health", (_request, response) => {
  response.json({ status: "ok", timestamp: new Date().toISOString() });
});

app.use("/api/routines", routineRoutes);

app.use((_request, response) => {
  response.sendFile(path.resolve(process.cwd(), "public", "index.html"));
});

app.listen(port, () => {
  console.log(`Servidor da rotina ativo em http://localhost:${port}`);
});
