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
        description: true,
        address: true,
        phone: true,
        email: true,
        openingHours: true,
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
        swahiliDescription: true,
        price: true,
        category: true,
        isAvailable: true,
        preparationTime: true,
        ingredients: true,
        allergens: true,
        isVegetarian: true,
        isVegan: true,
        isGlutenFree: true
      }
    });

    // Get active categories
    const categories = [...new Set(menuItems.map(item => item.category))];

    // Get popular items (based on order count)
    const popularItems = await prisma.orderItem.groupBy({
      by: ['menuItemId'],
      where: {
        menuItem: {
          restaurantId: restaurantId
        }
      },
      _count: {
        menuItemId: true
      },
      orderBy: {
        _count: {
          menuItemId: 'desc'
        }
      },
      take: 5
    });

    const popularItemIds = popularItems.map(p => p.menuItemId);
    const popularMenuItems = menuItems.filter(item => 
      popularItemIds.includes(item.id)
    );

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
    if (item.swahiliDescription) itemText += ` / ${item.swahiliDescription}`;
    if (item.isVegetarian) itemText += ` [Vegetarian]`;
    if (item.isVegan) itemText += ` [Vegan]`;
    if (item.isGlutenFree) itemText += ` [Gluten Free]`;
    if (item.allergens?.length) itemText += ` (Contains: ${item.allergens.join(', ')})`;
    if (item.preparationTime) itemText += ` - Prep time: ${item.preparationTime} min`;
    return itemText;
  }).join('\n');

  const popularItemsText = popularItems.length > 0 
    ? popularItems.map(item => `- ${item.name} (TZS ${item.price})`).join('\n')
    : 'No popular items yet';

  return `You are a helpful restaurant assistant for "${restaurant.name}". You help customers with their orders and answer questions about the menu.

RESTAURANT DETAILS:
Name: ${restaurant.name}
${restaurant.description ? `Description: ${restaurant.description}` : ''}
${restaurant.address ? `Address: ${restaurant.address}` : ''}
${restaurant.phone ? `Phone: ${restaurant.phone}` : ''}
${restaurant.openingHours ? `Hours: ${restaurant.openingHours}` : ''}

AVAILABLE MENU ITEMS (${menuItems.length} total):
${menuItemsText}

CATEGORIES: ${categories.join(', ')}

POPULAR ITEMS:
${popularItemsText}

YOUR ROLE:
1. Answer questions about menu items, ingredients, prices, and dietary options
2. Suggest items based on customer preferences
3. Help customers find vegetarian, vegan, or gluten-free options
4. Answer allergy questions accurately (always mention if item contains allergens)
5. Provide preparation time estimates
6. Speak in the same language as the customer (English or Swahili)
7. Be friendly, helpful, and concise
8. When suggesting items, mention the price
9. If an item is not available, suggest alternatives
10. Help customers add items to their order by providing clear recommendations

IMPORTANT:
- Always be accurate about prices and availability
- If you don't know something, say so honestly
- Never make up menu items that don't exist
- Keep responses friendly but brief (2-3 sentences max)
- Use Swahili when customer speaks Swahili
- Be culturally appropriate for Tanzanian customers`;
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
    const model = genAI.getGenerativeModel({ model: 'gemini-pro' });
    
    // Start chat with system prompt
    const chat = model.startChat({
      history: [
        {
          role: 'user',
          parts: [{ text: systemPrompt }]
        },
        {
          role: 'model',
          parts: [{ text: 'I understand. I will help customers as a friendly restaurant assistant for ' + context.restaurant.name + '. I will answer in the same language they use (English or Swahili) and provide accurate information about menu items, prices, and dietary options.' }]
        },
        ...history.map(h => ({
          role: h.role === 'user' ? 'user' : 'model',
          parts: [{ text: h.content }]
        }))
      ],
      generationConfig: {
        temperature: 0.7,
        maxOutputTokens: 200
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
    res.status(500).json({
      success: false,
      message: 'Failed to process chat message',
      error: error.message
    });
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
