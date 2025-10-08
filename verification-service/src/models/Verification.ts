
import mongoose from "mongoose";

const VerificationSchema = new mongoose.Schema({
  cred_id: String,
  attempted_at: String,
  status: String,
  worker: String,
});

export default mongoose.model("Verification", VerificationSchema);
