const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');

const prisma = new PrismaClient();

async function main() {
  console.log('Starting to seed sample data...');

  // Clean existing data (optional - remove if you want to keep existing data)
  console.log('Cleaning existing data...');
  await prisma.orderItem.deleteMany();
  await prisma.feedback.deleteMany();
  await prisma.order.deleteMany();
  await prisma.menuItem.deleteMany();
  await prisma.table.deleteMany();
  await prisma.chef.deleteMany();
  await prisma.restaurantAdmin.deleteMany();
  await prisma.restaurant.deleteMany();

  // Create Restaurant first
  console.log('Creating restaurant...');
  const restaurant = await prisma.restaurant.create({
    data: {
      name: 'Safari Grill House',
      type: 'African Cuisine',
      address: 'Uhuru Street, Dar es Salaam',
      city: 'Dar es Salaam',
      phone: '+255712345678',
      logo: 'https://via.placeholder.com/150x150/FF6B00/FFFFFF?text=SGH',
      banner: 'https://via.placeholder.com/800x400/FF6B00/FFFFFF?text=Safari+Grill+House',
      rating: 4.8,
      totalRatings: 156,
      plan: 'PREMIUM',
    },
  });

  // Create Restaurant Admin
  console.log('Creating restaurant admin...');
  const hashedPassword = await bcrypt.hash('admin123', 10);
  const admin = await prisma.restaurantAdmin.create({
    data: {
      name: 'Salmin Simba',
      email: 'salminsimba41@gmail.com',
      password: hashedPassword,
      phone: '+255123456789',
      restaurantId: restaurant.id,
    },
  });

  // Create Tables
  console.log('Creating tables...');
  const tables = await Promise.all([
    { name: 'Table 1', seats: 4 },
    { name: 'Table 2', seats: 4 },
    { name: 'Table 3', seats: 2 },
    { name: 'Table 4', seats: 6 },
    { name: 'Table 5', seats: 4 },
    { name: 'Table 6', seats: 8 },
    { name: 'Table 7', seats: 2 },
    { name: 'Table 8', seats: 4 },
    { name: 'Table 9', seats: 6 },
    { name: 'Table 10', seats: 4 },
  ].map(tableData => 
    prisma.table.create({
      data: {
        ...tableData,
        restaurantId: restaurant.id,
        qrCode: `QR-${tableData.name.replace(' ', '').toLowerCase()}`,
        qrCodeUrl: `https://foodietz.com/menu/${restaurant.id}/${tableData.name.replace(' ', '').toLowerCase()}`,
      },
    })
  ));

  // Create Menu Items by Category
  console.log('Creating menu items...');

  // Breakfast Items
  const breakfastItems = [
    {
      name: 'Maharage ya Nyama',
      description: 'Traditional beans stew with tender meat pieces, served with chapati',
      price: 8000,
      category: 'BREAKFAST',
      prepTime: 20,
      isSpicy: false,
      isHalal: true,
      isPopular: true,
      stock: 15,
      image: 'https://via.placeholder.com/300x200/FF6B00/FFFFFF?text=Maharage',
    },
    {
      name: 'Chapati na Mayai',
      description: 'Freshly made chapati with fried eggs, perfect breakfast combo',
      price: 5000,
      category: 'BREAKFAST',
      prepTime: 10,
      isSpicy: false,
      isHalal: true,
      stock: 20,
      image: 'https://via.placeholder.com/300x200/FF6B00/FFFFFF?text=ChapatiMayai',
    },
    {
      name: 'Vishai na Chai',
      description: 'Traditional porridge with spiced tea, healthy start to your day',
      price: 3000,
      category: 'BREAKFAST',
      prepTime: 15,
      isSpicy: false,
      isHalal: true,
      stock: 25,
      image: 'https://via.placeholder.com/300x200/FF6B00/FFFFFF?text=Vishai',
    },
  ];

  // Main Course Items
  const mainItems = [
    {
      name: 'Grilled Chicken Tikka',
      description: 'Juicy tender chicken marinated in special spices, grilled to perfection',
      price: 15000,
      category: 'MAIN',
      prepTime: 25,
      isSpicy: true,
      isHalal: true,
      isPopular: true,
      stock: 12,
      image: 'https://via.placeholder.com/300x200/FF6B00/FFFFFF?text=ChickenTikka',
    },
    {
      name: 'Beef Nyama Choma',
      description: 'Succulent grilled beef with traditional Ugali and kachumbari',
      price: 18000,
      category: 'MAIN',
      prepTime: 30,
      isSpicy: false,
      isHalal: true,
      isPopular: true,
      stock: 8,
      image: 'https://via.placeholder.com/300x200/FF6B00/FFFFFF?text=NyamaChoma',
    },
    {
      name: 'Pilau Rice',
      description: 'Aromatic spiced rice with tender meat pieces, coastal specialty',
      price: 12000,
      category: 'MAIN',
      prepTime: 20,
      isSpicy: true,
      isHalal: true,
      isPopular: true,
      stock: 18,
      image: 'https://via.placeholder.com/300x200/FF6B00/FFFFFF?text=Pilau',
    },
    {
      name: 'Fish Coconut Curry',
      description: 'Fresh fish cooked in rich coconut milk with coastal spices',
      price: 16000,
      category: 'MAIN',
      prepTime: 25,
      isSpicy: false,
      isHalal: true,
      stock: 10,
      image: 'https://via.placeholder.com/300x200/FF6B00/FFFFFF?text=FishCurry',
    },
    {
      name: 'Ugali Sukuma Wiki',
      description: 'Traditional maize porridge with sautéed collard greens',
      price: 8000,
      category: 'MAIN',
      prepTime: 15,
      isSpicy: false,
      isHalal: true,
      isVegan: true,
      stock: 22,
      image: 'https://via.placeholder.com/300x200/FF6B00/FFFFFF?text=UgaliSukuma',
    },
  ];

  // Drinks
  const drinkItems = [
    {
      name: 'Fresh Mango Juice',
      description: 'Freshly squeezed mango juice, no added sugar',
      price: 4000,
      category: 'DRINKS',
      prepTime: 5,
      isInstant: true,
      isSpicy: false,
      isHalal: true,
      isVegan: true,
      stock: 30,
      image: 'https://via.placeholder.com/300x200/FF6B00/FFFFFF?text=MangoJuice',
    },
    {
      name: 'Stoney Tangawizi',
      description: 'Refreshing ginger soda, perfect with meals',
      price: 2500,
      category: 'DRINKS',
      prepTime: 2,
      isInstant: true,
      isSpicy: true,
      isHalal: true,
      isVegan: true,
      stock: 50,
      image: 'https://via.placeholder.com/300x200/FF6B00/FFFFFF?text=Stoney',
    },
    {
      name: 'Dawa Cocktail',
      description: 'Honey, lime, and vodka cocktail with ginger',
      price: 8000,
      category: 'DRINKS',
      prepTime: 8,
      isSpicy: true,
      isHalal: false,
      stock: 15,
      image: 'https://via.placeholder.com/300x200/FF6B00/FFFFFF?text=Dawa',
    },
  ];

  // Desserts
  const dessertItems = [
    {
      name: 'Mandazi with Tea',
      description: 'Sweet African donuts with spiced tea',
      price: 3500,
      category: 'DESSERTS',
      prepTime: 10,
      isSpicy: false,
      isHalal: true,
      isVegan: true,
      isPopular: true,
      stock: 20,
      image: 'https://via.placeholder.com/300x200/FF6B00/FFFFFF?text=Mandazi',
    },
    {
      name: 'Kashata',
      description: 'Traditional coconut and peanut sweet treats',
      price: 3000,
      category: 'DESSERTS',
      prepTime: 5,
      isInstant: true,
      isSpicy: false,
      isHalal: true,
      isVegan: true,
      stock: 25,
      image: 'https://via.placeholder.com/300x200/FF6B00/FFFFFF?text=Kashata',
    },
    {
      name: 'Fruit Salad',
      description: 'Fresh tropical fruits with honey dressing',
      price: 6000,
      category: 'DESSERTS',
      prepTime: 8,
      isSpicy: false,
      isHalal: true,
      isVegan: true,
      stock: 12,
      image: 'https://via.placeholder.com/300x200/FF6B00/FFFFFF?text=FruitSalad',
    },
  ];

  // Salads
  const saladItems = [
    {
      name: 'Kachumbari Fresh',
      description: 'Fresh tomato, onion, and cucumber salad with cilantro',
      price: 4000,
      category: 'SALADS',
      prepTime: 5,
      isInstant: true,
      isSpicy: true,
      isHalal: true,
      isVegan: true,
      stock: 18,
      image: 'https://via.placeholder.com/300x200/FF6B00/FFFFFF?text=Kachumbari',
    },
    {
      name: 'Green Salad',
      description: 'Mixed greens with avocado and light dressing',
      price: 5500,
      category: 'SALADS',
      prepTime: 8,
      isSpicy: false,
      isHalal: true,
      isVegan: true,
      stock: 14,
      image: 'https://via.placeholder.com/300x200/FF6B00/FFFFFF?text=GreenSalad',
    },
  ];

  // Soups
  const soupItems = [
    {
      name: 'Mchuzi wa Matooke',
      description: 'Plantain soup with coconut milk and spices',
      price: 7000,
      category: 'SOUPS',
      prepTime: 15,
      isSpicy: false,
      isHalal: true,
      isVegan: true,
      stock: 10,
      image: 'https://via.placeholder.com/300x200/FF6B00/FFFFFF?text=MatookeSoup',
    },
    {
      name: 'Chicken Soup',
      description: 'Hearty chicken soup with vegetables and herbs',
      price: 8000,
      category: 'SOUPS',
      prepTime: 20,
      isSpicy: false,
      isHalal: true,
      stock: 8,
      image: 'https://via.placeholder.com/300x200/FF6B00/FFFFFF?text=ChickenSoup',
    },
  ];

  // Combine all menu items
  const allMenuItems = [
    ...breakfastItems,
    ...mainItems,
    ...drinkItems,
    ...dessertItems,
    ...saladItems,
    ...soupItems,
  ];

  // Create all menu items
  const menuItems = await Promise.all(
    allMenuItems.map(item =>
      prisma.menuItem.create({
        data: {
          ...item,
          restaurantId: restaurant.id,
        },
      })
    )
  );

  // Create a Chef
  console.log('Creating chef...');
  const chefPassword = await bcrypt.hash('chef123', 10);
  const chef = await prisma.chef.create({
    data: {
      name: 'Chef Juma',
      email: 'chef@safarigrill.com',
      password: chefPassword,
      phone: '+255723456789',
      restaurantId: restaurant.id,
    },
  });

  console.log('Sample data created successfully!');
  console.log(`Restaurant: ${restaurant.name}`);
  console.log(`Admin: ${admin.email} (password: admin123)`);
  console.log(`Tables: ${tables.length} tables created`);
  console.log(`Menu Items: ${menuItems.length} items created`);
  console.log(`Chef: ${chef.name} (password: chef123)`);
  
  console.log('\nMenu Categories:');
  console.log(`- Breakfast: ${breakfastItems.length} items`);
  console.log(`- Main: ${mainItems.length} items`);
  console.log(`- Drinks: ${drinkItems.length} items`);
  console.log(`- Desserts: ${dessertItems.length} items`);
  console.log(`- Salads: ${saladItems.length} items`);
  console.log(`- Soups: ${soupItems.length} items`);
}

main()
  .catch((e) => {
    console.error('Error seeding data:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
