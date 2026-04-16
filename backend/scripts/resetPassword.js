const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');

const prisma = new PrismaClient();

async function resetPassword(email, newPassword, userType) {
  try {
    console.log('\n========================================');
    console.log('🔐 PASSWORD RESET');
    console.log('========================================');
    console.log(`Email: ${email}`);
    console.log(`New Password: ${newPassword}`);
    if (userType) console.log(`User Type: ${userType}`);
    console.log('----------------------------------------\n');

    let user = null;
    let modelName = '';
    
    // Search in specified user type or all types
    if (!userType || userType === 'superadmin') {
      user = await prisma.superAdmin.findUnique({
        where: { email },
        select: { id: true, name: true, email: true }
      });
      if (user) {
        user.type = 'Super Admin';
        modelName = 'superAdmin';
      }
    }
    
    if (!user && (!userType || userType === 'admin')) {
      user = await prisma.restaurantAdmin.findUnique({
        where: { email },
        select: { id: true, name: true, email: true }
      });
      if (user) {
        user.type = 'Restaurant Admin';
        modelName = 'restaurantAdmin';
      }
    }
    
    if (!user && (!userType || userType === 'chef')) {
      user = await prisma.chef.findUnique({
        where: { email },
        select: { id: true, name: true, email: true }
      });
      if (user) {
        user.type = 'Chef';
        modelName = 'chef';
      }
    }

    if (!user) {
      console.log('❌ User not found!');
      console.log('Available users:\n');
      
      // Show all users
      const superAdmins = await prisma.superAdmin.findMany({ select: { email: true, name: true } });
      const admins = await prisma.restaurantAdmin.findMany({ select: { email: true, name: true } });
      const chefs = await prisma.chef.findMany({ select: { email: true, name: true } });
      
      if (superAdmins.length > 0) {
        console.log('👑 Super Admins:');
        superAdmins.forEach(u => console.log(`  - ${u.email} (${u.name})`));
      }
      if (admins.length > 0) {
        console.log('🏪 Restaurant Admins:');
        admins.forEach(u => console.log(`  - ${u.email} (${u.name})`));
      }
      if (chefs.length > 0) {
        console.log('👨‍🍳 Chefs:');
        chefs.forEach(u => console.log(`  - ${u.email} (${u.name})`));
      }
      
      console.log('\n========================================\n');
      return false;
    }

    console.log(`✅ Found user: ${user.name}`);
    console.log(`   Type: ${user.type}`);
    console.log(`   ID: ${user.id}`);

    // Hash new password
    const hashedPassword = await bcrypt.hash(newPassword, 12);
    
    // Update password
    let updated = null;
    if (modelName === 'superAdmin') {
      updated = await prisma.superAdmin.update({
        where: { id: user.id },
        data: { password: hashedPassword }
      });
    } else if (modelName === 'restaurantAdmin') {
      updated = await prisma.restaurantAdmin.update({
        where: { id: user.id },
        data: { password: hashedPassword }
      });
    } else if (modelName === 'chef') {
      updated = await prisma.chef.update({
        where: { id: user.id },
        data: { password: hashedPassword }
      });
    }

    if (updated) {
      console.log('\n✅ Password reset successful!');
      console.log(`   New password: ${newPassword}`);
      console.log(`   New hash: ${hashedPassword.substring(0, 30)}...`);
      console.log('\n🔑 You can now login with:');
      console.log(`   Email: ${email}`);
      console.log(`   Password: ${newPassword}`);
      console.log('========================================\n');
      return true;
    } else {
      console.log('\n❌ Failed to update password');
      console.log('========================================\n');
      return false;
    }

  } catch (error) {
    console.error('\n❌ Error:', error.message);
    console.log('========================================\n');
    return false;
  } finally {
    await prisma.$disconnect();
  }
}

// CLI usage
if (require.main === module) {
  const args = process.argv.slice(2);
  
  if (args.length < 2) {
    console.log('\n========================================');
    console.log('🔐 PASSWORD RESET SCRIPT');
    console.log('========================================');
    console.log('\nUsage: node resetPassword.js <email> <new_password> [userType]');
    console.log('\nExamples:');
    console.log('  node resetPassword.js admin@example.com newpass123');
    console.log('  node resetPassword.js chef@example.com newpass123 chef');
    console.log('  node resetPassword.js superadmin@example.com admin123 superadmin');
    console.log('\nUser types: superadmin, admin, chef (optional - auto-detected if not specified)');
    console.log('========================================\n');
    process.exit(1);
  }
  
  const [email, newPassword, userType] = args;
  resetPassword(email, newPassword, userType);
}

module.exports = { resetPassword };
