
import mongoose from "mongoose";

const CredentialSchema = new mongoose.Schema({
  id: { type: String, unique: true },
  payload: { type: Object },
  worker: { type: String },
  issued_at: { type: String },
});

export default mongoose.model("Credential", CredentialSchema);
