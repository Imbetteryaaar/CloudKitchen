const { TranslationServiceClient } = require('@google-cloud/translate').v3;
require('dotenv').config();

const client = new TranslationServiceClient();

exports.translateRecipe = async (req, res) => {
  try {
    const { title, instructions, ingredients, targetLanguage } = req.body;

    if (!targetLanguage || !title || !instructions) {
      return res.status(400).json({ success: false, message: 'Missing required fields.' });
    }

    // GCP project ID
    const projectId = await client.getProjectId();
    const location = 'global';

    const texts = [
      `Title: ${title}`,
      `Instructions: ${instructions.join('\n')}`,
      `Ingredients: ${ingredients.map(i => `${i.quantity} ${i.unit} ${i.name}`).join(', ')}`
    ];

    const request = {
      parent: `projects/${projectId}/locations/${location}`,
      contents: texts,
      mimeType: 'text/plain',
      targetLanguageCode: targetLanguage,
    };

    const [response] = await client.translateText(request);

    res.status(200).json({
      success: true,
      translations: response.translations.map(t => t.translatedText)
    });
  } catch (err) {
    console.error('Translation error:', err);
    res.status(500).json({ success: false, message: 'Translation failed', error: err.message });
  }
};
