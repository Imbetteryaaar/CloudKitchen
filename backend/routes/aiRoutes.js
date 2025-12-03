const express = require('express');
const router = express.Router();
const { GoogleGenAI } = require('@google/genai');

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

router.post('/34380884/ai/analyse', async (req, res) => {
  try {
    const { ingredients } = req.body;
    if (!ingredients || ingredients.trim().length === 0) {
      return res.status(400).json({ success: false, message: 'Ingredients required' });
    }

    const prompt = `
You are a nutritionist AI. Analyse the healthiness of the following recipe ingredients:
${ingredients}

Return a friendly JSON response with:
- healthScore: 0-100 (higher = healthier)
- concerns: list of 2-4 health concerns
- suggestions: list of 2-4 concrete improvements
- shortSummary: a one-sentence summary.
`;

    const response = await ai.models.generateContent({
      model: "gemini-2.0-flash",
      contents: prompt,
    });

    // Clean and parse output
    let text = response.text || response.output_text || '';
    text = text.replace(/```json|```/g, '').trim();
    const analysis = JSON.parse(text);

    res.status(200).json({ success: true, analysis });
  } catch (err) {
    res.status(500).json({
      success: false,
      message: 'AI analysis failed',
      error: err.message
    });
  }
});

module.exports = router;
