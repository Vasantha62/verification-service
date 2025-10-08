
import express from "express";
import cors from "cors";
import os from "os";
import mongoose from "mongoose";
import axios from "axios";
import Verification from "./models/Verification";
import { credentialHash } from "./utils/hash";

const app = express();
app.use(cors());
app.use(express.json());

const PORT = 3002;
const WORKER_ID = os.hostname();
const MONGO_URL = "mongodb://localhost:27017/verificationDB";
const ISSUANCE_URL = "http://localhost:3001"; // local call

mongoose.connect(MONGO_URL).then(() => console.log("✅ MongoDB connected to verificationDB"));

// Health check
app.get("/health", (_, res) => res.json({ status: "ok", worker: WORKER_ID }));

// Verify credential
app.post("/verify", async (req, res) => {
  const credential = req.body;
  if (!credential || typeof credential !== "object") {
    return res.status(400).json({ error: "Invalid credential JSON" });
  }

  const id = credentialHash(credential);
  try {
    const result = await axios.get(`${ISSUANCE_URL}/credentials/${id}`);
    const now = new Date().toISOString();
    await new Verification({ cred_id: id, attempted_at: now, status: "valid", worker: WORKER_ID }).save();

    res.json({
      valid: true,
      credential_id: id,
      issued_by: result.data.worker,
      issued_at: result.data.issued_at,
    });
  } catch (err) {
    const now = new Date().toISOString();
    await new Verification({ cred_id: id, attempted_at: now, status: "invalid", worker: WORKER_ID }).save();
    res.status(404).json({ valid: false, message: "Credential not issued" });
  }
});

app.listen(PORT, () => console.log(`🚀 Verification service running on port ${PORT}`));
