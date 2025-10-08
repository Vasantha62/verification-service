
import express from "express";
import mongoose from "mongoose";
import cors from "cors";
import os from "os";
import Credential from "./models/Credential";
import { credentialHash } from "./utils/hash";

const app = express();
app.use(cors());
app.use(express.json());

const PORT = 3001;
const WORKER_ID = os.hostname();
const MONGO_URL = "mongodb://localhost:27017/issuanceDB";

// MongoDB Connection
mongoose.connect(MONGO_URL).then(() => console.log("✅ MongoDB connected to issuanceDB"));

// Health check
app.get("/health", (_, res) => res.json({ status: "ok", worker: WORKER_ID }));

// Issue credential
app.post("/issue", async (req, res) => {
  const credential = req.body;
  if (!credential || typeof credential !== "object") {
    return res.status(400).json({ error: "Invalid credential JSON" });
  }

  const id = credentialHash(credential);
  const existing = await Credential.findOne({ id });
  if (existing) {
    return res.status(409).json({
      message: "Credential already issued",
      worker: existing.worker,
      issued_at: existing.issued_at,
      id,
    });
  }

  const issued_at = new Date().toISOString();
  const newCred = new Credential({ id, payload: credential, worker: WORKER_ID, issued_at });
  await newCred.save();

  res.json({
    message: `Credential issued by ${WORKER_ID}`,
    id,
    worker: WORKER_ID,
    issued_at,
  });
});

// Get credential by ID
app.get("/credentials/:id", async (req, res) => {
  const { id } = req.params;
  const cred = await Credential.findOne({ id });
  if (!cred) return res.status(404).json({ message: "Not found" });
  res.json(cred);
});

app.listen(PORT, () => console.log(`🚀 Issuance service running on port ${PORT}`));
