const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');

const prisma = new PrismaClient();

async function showUsersWithPasswords() {
  try {
    console.log('\n========================================');
    console.log('🔐 USER CREDENTIALS (HASHED PASSWORDS)');
    console.log('========================================');
    console.log('Note: Passwords are bcrypt hashed for security.\n');

    // Super Admins
    console.log('👑 SUPER ADMINS');
    console.log('----------------------------------------');
    const superAdmins = await prisma.superAdmin.findMany({
      select: { id: true, name: true, email: true, password: true, createdAt: true }
    });
    
    if (superAdmins.length === 0) {
      console.log('❌ No super admins found\n');
    } else {
      superAdmins.forEach(admin => {
        console.log(`ID: ${admin.id}`);
        console.log(`Name: ${admin.name}`);
        console.log(`Email: ${admin.email}`);
        console.log(`Password Hash: ${admin.password.substring(0, 20)}...`);
        console.log(`Created: ${admin.createdAt}`);
        console.log('----------------------------------------\n');
      });
    }

    // Restaurant Admins
    console.log('🏪 RESTAURANT ADMINS');
    console.log('----------------------------------------');
    const admins = await prisma.restaurantAdmin.findMany({
      select: { 
        id: true, 
        name: true, 
        email: true, 
        password: true,
        phone: true,
        createdAt: true,
        restaurantId: true
      }
    });
    
    if (admins.length === 0) {
      console.log('❌ No restaurant admins found\n');
    } else {
      for (const admin of admins) {
        const restaurant = admin.restaurantId ? await prisma.restaurant.findUnique({
          where: { id: admin.restaurantId },
          select: { name: true }
        }) : null;
        
        console.log(`ID: ${admin.id}`);
        console.log(`Name: ${admin.name}`);
        console.log(`Email: ${admin.email}`);
        console.log(`Password Hash: ${admin.password.substring(0, 20)}...`);
        console.log(`Phone: ${admin.phone || 'N/A'}`);
        console.log(`Restaurant: ${restaurant?.name || 'N/A'}`);
        console.log(`Created: ${admin.createdAt}`);
        console.log('----------------------------------------\n');
      }
    }

    // Chefs
    console.log('👨‍🍳 CHEFS / KITCHEN STAFF');
    console.log('----------------------------------------');
    const chefs = await prisma.chef.findMany({
      select: { 
        id: true, 
        name: true, 
        email: true, 
        password: true,
        phone: true,
        isActive: true,
        createdAt: true,
        restaurantId: true
      }
    });
    
    if (chefs.length === 0) {
      console.log('❌ No chefs found\n');
    } else {
      for (const chef of chefs) {
        const restaurant = chef.restaurantId ? await prisma.restaurant.findUnique({
          where: { id: chef.restaurantId },
          select: { name: true }
        }) : null;
        
        console.log(`ID: ${chef.id}`);
        console.log(`Name: ${chef.name}`);
        console.log(`Email: ${chef.email}`);
        console.log(`Password Hash: ${chef.password.substring(0, 20)}...`);
        console.log(`Phone: ${chef.phone || 'N/A'}`);
        console.log(`Active: ${chef.isActive ? 'Yes' : 'No'}`);
        console.log(`Restaurant: ${restaurant?.name || 'N/A'}`);
        console.log(`Created: ${chef.createdAt}`);
        console.log('----------------------------------------\n');
      }
    }

    console.log('========================================');
    console.log('📊 SUMMARY');
    console.log('========================================');
    console.log(`Super Admins: ${superAdmins.length}`);
    console.log(`Restaurant Admins: ${admins.length}`);
    console.log(`Chefs: ${chefs.length}`);
    console.log(`Total Users: ${superAdmins.length + admins.length + chefs.length}`);
    console.log('\n⚠️  Note: Passwords are securely hashed with bcrypt.');
    console.log('   You cannot retrieve the original plaintext password.');
    console.log('   Use bcrypt.compare() to verify passwords.');
    console.log('========================================\n');

  } catch (error) {
    console.error('❌ Error fetching users:', error.message);
  } finally {
    await prisma.$disconnect();
  }
}

// Run if called directly
if (require.main === module) {
  showUsersWithPasswords();
}

module.exports = { showUsersWithPasswords };
