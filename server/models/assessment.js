import mongoose from 'mongoose';

const assessmentSchema = new mongoose.Schema(
  {
    email: { type: String, required: true, index: true },
    // PHQ-9: 9 items, each 0-3 → total 0-27
    phq9Answers: { type: [Number], required: true },
    phq9Score: { type: Number, required: true },
    // GAD-7: 7 items, each 0-3 → total 0-21
    gad7Answers: { type: [Number], required: true },
    gad7Score: { type: Number, required: true },
    // Unified risk: R = 0.5 × PHQ-9 + 0.5 × GAD-7
    riskScore: { type: Number, required: true },
    // Low | Mild | Moderate | Severe
    riskLevel: { type: String, required: true },
    takenAt: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

const Assessment =
  mongoose.models.Assessment ||
  mongoose.model('Assessment', assessmentSchema);

export default Assessment;
