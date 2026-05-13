import express from 'express';
import Assessment from '../models/assessment.js';
import userMiddleware from '../Middlewares/userAuth.js';

const router = express.Router();

// ── Helper: compute risk level from R score ──────────────────────────────────
function getRiskLevel(R) {
  if (R < 5)  return 'Low';
  if (R < 10) return 'Mild';
  if (R < 15) return 'Moderate';
  return 'Severe';
}

// ── POST /api/assessment/save ─────────────────────────────────────────────────
// Body: { email, phq9Answers: number[9], gad7Answers: number[7] }
router.post('/save', userMiddleware, async (req, res) => {
  try {
    const { email, phq9Answers, gad7Answers } = req.body;

    if (!email || !Array.isArray(phq9Answers) || !Array.isArray(gad7Answers))
      return res.status(400).json({ success: false, message: 'Missing fields' });

    if (phq9Answers.length !== 9 || gad7Answers.length !== 7)
      return res.status(400).json({ success: false, message: 'PHQ-9 needs 9 answers, GAD-7 needs 7' });

    const phq9Score = phq9Answers.reduce((a, b) => a + Number(b), 0);   // 0–27
    const gad7Score = gad7Answers.reduce((a, b) => a + Number(b), 0);   // 0–21
    const riskScore = parseFloat((0.5 * phq9Score + 0.5 * gad7Score).toFixed(2));
    const riskLevel = getRiskLevel(riskScore);

    const doc = await Assessment.create({
      email, phq9Answers, phq9Score, gad7Answers, gad7Score, riskScore, riskLevel,
    });

    return res.json({ success: true, assessment: doc });
  } catch (err) {
    console.error('Assessment save error:', err);
    return res.status(500).json({ success: false, message: 'Server error' });
  }
});

// ── GET /api/assessment/latest?email=xxx ─────────────────────────────────────
router.get('/latest', userMiddleware, async (req, res) => {
  try {
    const { email } = req.query;
    if (!email) return res.status(400).json({ success: false, message: 'Email required' });

    const latest = await Assessment.findOne({ email }).sort({ takenAt: -1 }).lean();
    return res.json({ success: true, assessment: latest || null });
  } catch (err) {
    console.error('Assessment latest error:', err);
    return res.status(500).json({ success: false, message: 'Server error' });
  }
});

// ── GET /api/assessment/history?email=xxx ────────────────────────────────────
router.get('/history', userMiddleware, async (req, res) => {
  try {
    const { email } = req.query;
    if (!email) return res.status(400).json({ success: false, message: 'Email required' });

    const history = await Assessment.find({ email }).sort({ takenAt: -1 }).limit(10).lean();
    return res.json({ success: true, history });
  } catch (err) {
    console.error('Assessment history error:', err);
    return res.status(500).json({ success: false, message: 'Server error' });
  }
});

export default router;

