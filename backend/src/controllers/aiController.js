const { GoogleGenerativeAI } = require('@google/generative-ai');

// Initialize Gemini AI
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

// Generate menu item description
const generateDescription = async (req, res) => {
  try {
    const { dishName, category, ingredients, currentDescription } = req.body;

    if (!dishName) {
      return res.status(400).json({
        success: false,
        message: 'Dish name is required'
      });
    }

    const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });

    const prompt = `Generate an appetizing, professional restaurant menu description for:
    
Dish Name: ${dishName}
Category: ${category || 'General'}
${ingredients ? `Key Ingredients: ${ingredients}` : ''}
${currentDescription ? `Current Description (for reference): ${currentDescription}` : ''}

Requirements:
- Write 2-3 sentences maximum
- Make it mouth-watering and appealing
- Include sensory details (taste, texture, aroma)
- Keep it professional but enticing
- Suitable for a restaurant menu
- Do not include prices or portion sizes

Return only the description, no additional text.`;

    const result = await model.generateContent(prompt);
    const response = await result.response;
    const description = response.text().trim();

    res.json({
      success: true,
      data: {
        description: description,
        dishName: dishName
      }
    });

  } catch (error) {
    console.error('Generate description error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to generate description',
      error: error.message
    });
  }
};

// Translate to Swahili
const translateToSwahili = async (req, res) => {
  try {
    const { text, context } = req.body;

    if (!text) {
      return res.status(400).json({
        success: false,
        message: 'Text is required for translation'
      });
    }

    const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });

    const prompt = `Translate the following restaurant menu text to Swahili:

Original Text: "${text}"
${context ? `Context: ${context}` : ''}

Requirements:
- Translate naturally, not word-for-word
- Use common Tanzanian Swahili food terms
- Keep the appetizing, appealing tone
- If it's a dish name, keep it appetizing
- For descriptions, make them sound delicious in Swahili

Return only the Swahili translation, no additional text or explanations.`;

    const result = await model.generateContent(prompt);
    const response = await result.response;
    const translation = response.text().trim();

    res.json({
      success: true,
      data: {
        original: text,
        translation: translation,
        language: 'swahili'
      }
    });

  } catch (error) {
    console.error('Translate to Swahili error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to translate to Swahili',
      error: error.message
    });
  }
};

// Bulk translate menu items
const bulkTranslateMenu = async (req, res) => {
  try {
    const { items } = req.body;

    if (!items || !Array.isArray(items) || items.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Items array is required'
      });
    }

    const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });
    
    const translations = [];
    
    for (const item of items) {
      const prompt = `Translate this restaurant menu item to Swahili:

Dish Name: "${item.name}"
Description: "${item.description || ''}"

Return a JSON object with this exact format:
{
  "name": "Swahili dish name",
  "description": "Swahili description"
}`;

      try {
        const result = await model.generateContent(prompt);
        const response = await result.response;
        const text = response.text().trim();
        
        // Parse the JSON response
        const jsonMatch = text.match(/\{[\s\S]*\}/);
        if (jsonMatch) {
          const parsed = JSON.parse(jsonMatch[0]);
          translations.push({
            id: item.id,
            originalName: item.name,
            swahiliName: parsed.name,
            swahiliDescription: parsed.description
          });
        }
      } catch (itemError) {
        console.error(`Translation failed for item ${item.name}:`, itemError);
        translations.push({
          id: item.id,
          originalName: item.name,
          swahiliName: item.name,
          swahiliDescription: item.description,
          error: true
        });
      }
    }

    res.json({
      success: true,
      data: {
        translations: translations,
        totalProcessed: items.length,
        successful: translations.filter(t => !t.error).length
      }
    });

  } catch (error) {
    console.error('Bulk translate error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to bulk translate menu',
      error: error.message
    });
  }
};

// AI Menu Suggestions based on cuisine type
const suggestMenuItems = async (req, res) => {
  try {
    const { cuisine, restaurantName, currentMenuCount } = req.body;

    if (!cuisine) {
      return res.status(400).json({
        success: false,
        message: 'Cuisine type is required'
      });
    }

    const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });

    const prompt = `Suggest 5 popular ${cuisine} dishes for a restaurant called "${restaurantName || 'Our Restaurant'}".

Requirements:
- Include dish name and brief description for each
- Focus on dishes popular in Tanzania/East Africa if applicable
- Consider local tastes and ingredients
- Mix of appetizers, mains, and desserts
- Make descriptions appetizing

Return as a JSON array with this format:
[
  {
    "name": "Dish Name",
    "description": "Appetizing description",
    "category": "appetizer/main/dessert",
    "estimatedPrice": "price range in TZS"
  }
]`;

    const result = await model.generateContent(prompt);
    const response = await result.response;
    const text = response.text().trim();
    
    // Extract JSON
    const jsonMatch = text.match(/\[[\s\S]*\]/);
    let suggestions = [];
    
    if (jsonMatch) {
      suggestions = JSON.parse(jsonMatch[0]);
    }

    res.json({
      success: true,
      data: {
        cuisine: cuisine,
        suggestions: suggestions
      }
    });

  } catch (error) {
    console.error('Suggest menu items error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to generate menu suggestions',
      error: error.message
    });
  }
};

module.exports = {
  generateDescription,
  translateToSwahili,
  bulkTranslateMenu,
  suggestMenuItems
};
