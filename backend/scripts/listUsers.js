const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

async function listAllUsers() {
  try {
    console.log('\n========================================');
    console.log('👑 SUPER ADMINS');
    console.log('========================================');
    const superAdmins = await prisma.superAdmin.findMany({
      select: { id: true, name: true, email: true, createdAt: true }
    });
    
    if (superAdmins.length === 0) {
      console.log('❌ No super admins found');
    } else {
      superAdmins.forEach(admin => {
        console.log(`\nID: ${admin.id}`);
        console.log(`Name: ${admin.name}`);
        console.log(`Email: ${admin.email}`);
        console.log(`Created: ${admin.createdAt}`);
      });
    }

    console.log('\n========================================');
    console.log('🏪 RESTAURANT ADMINS');
    console.log('========================================');
    const admins = await prisma.restaurantAdmin.findMany({
      select: { 
        id: true, 
        name: true, 
        email: true, 
        phone: true,
        createdAt: true,
        restaurantId: true
      }
    });
    
    if (admins.length === 0) {
      console.log('❌ No restaurant admins found');
    } else {
      for (const admin of admins) {
        const restaurant = admin.restaurantId ? await prisma.restaurant.findUnique({
          where: { id: admin.restaurantId },
          select: { name: true }
        }) : null;
        
        console.log(`\nID: ${admin.id}`);
        console.log(`Name: ${admin.name}`);
        console.log(`Email: ${admin.email}`);
        console.log(`Phone: ${admin.phone || 'N/A'}`);
        console.log(`Restaurant: ${restaurant?.name || 'N/A'}`);
        console.log(`Created: ${admin.createdAt}`);
      }
    }

    console.log('\n========================================');
    console.log('👨‍🍳 CHEFS / KITCHEN STAFF');
    console.log('========================================');
    const chefs = await prisma.chef.findMany({
      select: { 
        id: true, 
        name: true, 
        email: true,
        phone: true,
        isActive: true,
        createdAt: true,
        restaurantId: true
      }
    });
    
    if (chefs.length === 0) {
      console.log('❌ No chefs found');
    } else {
      for (const chef of chefs) {
        const restaurant = chef.restaurantId ? await prisma.restaurant.findUnique({
          where: { id: chef.restaurantId },
          select: { name: true }
        }) : null;
        
        console.log(`\nID: ${chef.id}`);
        console.log(`Name: ${chef.name}`);
        console.log(`Email: ${chef.email}`);
        console.log(`Phone: ${chef.phone || 'N/A'}`);
        console.log(`Active: ${chef.isActive ? 'Yes' : 'No'}`);
        console.log(`Restaurant: ${restaurant?.name || 'N/A'}`);
        console.log(`Created: ${chef.createdAt}`);
      }
    }

    console.log('\n========================================');
    console.log('📊 SUMMARY');
    console.log('========================================');
    console.log(`Super Admins: ${superAdmins.length}`);
    console.log(`Restaurant Admins: ${admins.length}`);
    console.log(`Chefs: ${chefs.length}`);
    console.log(`Total Users: ${superAdmins.length + admins.length + chefs.length}`);
    console.log('========================================\n');

    // Check for demo/seed credentials
    console.log('💡 DEFAULT/SEED CREDENTIALS (if available):');
    console.log('   Super Admin: salminsimba41@gmail.com / admin123');
    console.log('========================================\n');

  } catch (error) {
    console.error('❌ Error fetching users:', error.message);
  } finally {
    await prisma.$disconnect();
  }
}

listAllUsers();
