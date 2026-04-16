const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');

const prisma = new PrismaClient();

async function verifyPassword(email, plainPassword, userType) {
  try {
    let user = null;
    
    // Search in all user types
    if (!userType || userType === 'superadmin') {
      user = await prisma.superAdmin.findUnique({
        where: { email },
        select: { id: true, name: true, email: true, password: true }
      });
      if (user) user.type = 'Super Admin';
    }
    
    if (!user && (!userType || userType === 'admin')) {
      user = await prisma.restaurantAdmin.findUnique({
        where: { email },
        select: { id: true, name: true, email: true, password: true }
      });
      if (user) user.type = 'Restaurant Admin';
    }
    
    if (!user && (!userType || userType === 'chef')) {
      user = await prisma.chef.findUnique({
        where: { email },
        select: { id: true, name: true, email: true, password: true }
      });
      if (user) user.type = 'Chef';
    }

    if (!user) {
      console.log(`❌ User not found: ${email}`);
      return false;
    }

    console.log('\n========================================');
    console.log('🔐 PASSWORD VERIFICATION');
    console.log('========================================');
    console.log(`User Type: ${user.type}`);
    console.log(`Name: ${user.name}`);
    console.log(`Email: ${user.email}`);
    console.log(`Password Hash: ${user.password.substring(0, 30)}...`);
    console.log(`Input Password: ${plainPassword}`);
    console.log('----------------------------------------');

    const isMatch = await bcrypt.compare(plainPassword, user.password);
    
    if (isMatch) {
      console.log('✅ PASSWORD MATCHES!');
    } else {
      console.log('❌ PASSWORD DOES NOT MATCH!');
    }
    console.log('========================================\n');
    
    return isMatch;
  } catch (error) {
    console.error('❌ Error:', error.message);
    return false;
  } finally {
    await prisma.$disconnect();
  }
}

// CLI usage
if (require.main === module) {
  const args = process.argv.slice(2);
  
  if (args.length < 2) {
    console.log('\nUsage: node verifyPassword.js <email> <password> [userType]');
    console.log('Example: node verifyPassword.js admin@example.com mypassword');
    console.log('Example: node verifyPassword.js chef@example.com mypassword chef\n');
    process.exit(1);
  }
  
  const [email, password, userType] = args;
  verifyPassword(email, password, userType);
}

module.exports = { verifyPassword };
