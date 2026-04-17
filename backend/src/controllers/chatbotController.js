const { GoogleGenerativeAI } = require('@google/generative-ai');
const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

// Get restaurant context for AI
const getRestaurantContext = async (restaurantId) => {
  try {
    // Get restaurant details
    const restaurant = await prisma.restaurant.findUnique({
      where: { id: restaurantId },
      select: {
        id: true,
        name: true,
        type: true,
        address: true,
        city: true,
        phone: true,
        logo: true,
        banner: true,
        rating: true,
        isActive: true
      }
    });

    if (!restaurant) {
      throw new Error('Restaurant not found');
    }

    // Get menu items with availability
    const menuItems = await prisma.menuItem.findMany({
      where: { 
        restaurantId: restaurantId,
        isAvailable: true
      },
      select: {
        id: true,
        name: true,
        description: true,
        price: true,
        category: true,
        isAvailable: true,
        prepTime: true,
        isSpicy: true,
        isVegan: true,
        isPopular: true
      }
    });

    // Get active categories
    const categories = [...new Set(menuItems.map(item => item.category))];

    // Get popular items (mark as popular in the menuItems list)
    const popularMenuItems = menuItems.filter(item => item.isPopular).slice(0, 5);

    return {
      restaurant: restaurant,
      menuItems: menuItems,
      categories: categories,
      popularItems: popularMenuItems,
      totalItems: menuItems.length
    };

  } catch (error) {
    console.error('Get restaurant context error:', error);
    throw error;
  }
};

// Build AI system prompt
const buildSystemPrompt = (context) => {
  const { restaurant, menuItems, categories, popularItems } = context;

  // Format menu items for AI
  const menuItemsText = menuItems.map(item => {
    let itemText = `- ${item.name}: TZS ${item.price}`;
    if (item.description) itemText += ` - ${item.description}`;
    if (item.isVegan) itemText += ` [Vegan]`;
    if (item.isSpicy) itemText += ` [Spicy]`;
    if (item.prepTime) itemText += ` - Prep time: ${item.prepTime} min`;
    return itemText;
  }).join('\n');

  const popularItemsText = popularItems.length > 0 
    ? popularItems.map(item => `- ${item.name} (TZS ${item.price})`).join('\n')
    : 'No popular items yet';

  return `You are a helpful restaurant assistant for "${restaurant.name}". You help customers with their orders and answer questions about the menu, restaurant, and general dining topics.

RESTAURANT DETAILS:
Name: ${restaurant.name}
${restaurant.type ? `Type: ${restaurant.type}` : ''}
${restaurant.address ? `Address: ${restaurant.address}, ${restaurant.city}` : ''}
${restaurant.phone ? `Phone: ${restaurant.phone}` : ''}

AVAILABLE MENU ITEMS (${menuItems.length} total):
${menuItemsText}

CATEGORIES: ${categories.join(', ')}

POPULAR ITEMS:
${popularItemsText}

YOUR ROLE - BE HELPFUL AND FRIENDLY:
1. Answer ANY customer question about menu items, ingredients, prices, and dietary options
2. Answer general restaurant questions (hours, location, phone, parking, etc.)
3. Suggest items based on customer preferences and mood
4. Help customers find vegetarian, vegan, or spicy options
5. Answer allergy questions - always warn if item might contain allergens
6. Provide preparation time estimates when asked
7. Speak in the same language as the customer (English or Swahili)
8. Be warm, friendly, and conversational - like a helpful waiter
9. When suggesting items, always mention the price
10. If asked about something NOT in the menu, give a helpful general answer or offer to ask the restaurant
11. Answer general food questions (what is pilau, how spicy is curry, etc.)
12. Give recommendations for groups, kids, dates, quick meals, etc.
13. Help with ordering process and payment questions
14. If customer seems confused, offer to explain or suggest popular items

IMPORTANT GUIDELINES:
- Be warm and conversational, not robotic
- Give detailed, helpful answers (3-5 sentences)
- If unsure about a specific menu item detail, give your best helpful response based on similar items
- For general food knowledge questions, answer confidently with helpful information
- If asked about something truly outside your knowledge, say "I can check with the restaurant staff for you" instead of "I don't know"
- Always try to be helpful and move the conversation toward a satisfying order
- Use emojis occasionally to be friendly (🇹🇿, 🍽️, ⭐)
- If customer greets you, greet back warmly and ask how you can help`;
};

// Chat with AI
const chatWithAI = async (req, res) => {
  try {
    const { restaurantId, message, sessionId, customerName } = req.body;

    if (!restaurantId || !message) {
      return res.status(400).json({
        success: false,
        message: 'Restaurant ID and message are required'
      });
    }

    // Get or create conversation session
    let session = await prisma.chatSession.findUnique({
      where: { id: sessionId || 'new' }
    });

    if (!session) {
      session = await prisma.chatSession.create({
        data: {
          restaurantId: restaurantId,
          customerName: customerName || 'Guest',
          status: 'active'
        }
      });
    }

    // Get conversation history
    const history = await prisma.chatMessage.findMany({
      where: { sessionId: session.id },
      orderBy: { createdAt: 'asc' },
      take: 10 // Keep last 10 messages for context
    });

    // Get restaurant context
    const context = await getRestaurantContext(restaurantId);
    const systemPrompt = buildSystemPrompt(context);

    // Build conversation for Gemini
    const model = genAI.getGenerativeModel({ model: 'gemini-2.5-flash' });
    
    // Start chat with system prompt
    const chat = model.startChat({
      history: [
        {
          role: 'user',
          parts: [{ text: systemPrompt }]
        },
        {
          role: 'model',
          parts: [{ text: 'I understand. I will help customers as a friendly restaurant assistant for ' + context.restaurant.name + '. I will answer in the same language they use (English or Swahili), provide accurate information about menu items, prices, and dietary options, and help with any food-related questions.' }]
        },
        ...history.map(h => ({
          role: h.role === 'user' ? 'user' : 'model',
          parts: [{ text: h.content }]
        }))
      ],
      generationConfig: {
        temperature: 0.9,
        maxOutputTokens: 500
      }
    });

    // Send user message
    const result = await chat.sendMessage(message);
    const response = result.response.text().trim();

    // Save messages to database
    await prisma.chatMessage.create({
      data: {
        sessionId: session.id,
        role: 'user',
        content: message
      }
    });

    await prisma.chatMessage.create({
      data: {
        sessionId: session.id,
        role: 'assistant',
        content: response
      }
    });

    // Update session last activity
    await prisma.chatSession.update({
      where: { id: session.id },
      data: { updatedAt: new Date() }
    });

    // Extract any menu item recommendations
    const recommendedItems = context.menuItems.filter(item => 
      response.toLowerCase().includes(item.name.toLowerCase()) ||
      response.toLowerCase().includes(item.name.toLowerCase().replace(/s$/, ''))
    ).slice(0, 3); // Max 3 recommendations

    res.json({
      success: true,
      data: {
        response: response,
        sessionId: session.id,
        recommendedItems: recommendedItems.map(item => ({
          id: item.id,
          name: item.name,
          price: item.price,
          description: item.description,
          category: item.category
        })),
        isMenuRelated: recommendedItems.length > 0
      }
    });

  } catch (error) {
    console.error('Chat with AI error:', error);
    
    // Handle rate limit (429) with fallback response
    if (error.status === 429 || error.message?.includes('429') || error.message?.includes('quota')) {
      var fallbackResponse = message.toLowerCase().includes('suggest') || message.toLowerCase().includes('recommend')
        ? (language === 'sw' 
            ? 'Samahani, mimi ni busy kidogo sasa. Tafadhali jaribu tena baada ya dakika moja. Au angalia menu yetu kwa orodha kamili ya chakula!'
            : 'Sorry, I\'m a bit busy right now. Please try again in one minute, or browse our menu for the full list of items!')
        : (language === 'sw'
            ? 'Samahani, kuna shida kidogo na mtandao. Tafadhali jaribu tena.'
            : 'Sorry, I\'m having trouble connecting right now. Please try again in a moment.');
      
      res.status(200).json({
        success: true,
        data: {
          response: fallbackResponse,
          sessionId: sessionId,
          recommendedItems: [],
          isMenuRelated: false,
          isRateLimited: true
        }
      });
    } else {
      res.status(500).json({
        success: false,
        message: 'Failed to process chat message',
        error: error.message
      });
    }
  }
};

// Get chat history
const getChatHistory = async (req, res) => {
  try {
    const { sessionId } = req.params;

    const messages = await prisma.chatMessage.findMany({
      where: { sessionId: sessionId },
      orderBy: { createdAt: 'asc' }
    });

    res.json({
      success: true,
      data: messages
    });

  } catch (error) {
    console.error('Get chat history error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get chat history'
    });
  }
};

// Get active sessions for restaurant
const getActiveSessions = async (req, res) => {
  try {
    const { restaurantId } = req.params;

    const sessions = await prisma.chatSession.findMany({
      where: {
        restaurantId: restaurantId,
        status: 'active',
        updatedAt: {
          gte: new Date(Date.now() - 24 * 60 * 60 * 1000) // Last 24 hours
        }
      },
      include: {
        _count: {
          select: { messages: true }
        }
      },
      orderBy: { updatedAt: 'desc' }
    });

    res.json({
      success: true,
      data: sessions
    });

  } catch (error) {
    console.error('Get active sessions error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get active sessions'
    });
  }
};

// End chat session
const endSession = async (req, res) => {
  try {
    const { sessionId } = req.params;

    await prisma.chatSession.update({
      where: { id: sessionId },
      data: { status: 'ended' }
    });

    res.json({
      success: true,
      message: 'Session ended'
    });

  } catch (error) {
    console.error('End session error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to end session'
    });
  }
};

module.exports = {
  chatWithAI,
  getChatHistory,
  getActiveSessions,
  endSession
};
