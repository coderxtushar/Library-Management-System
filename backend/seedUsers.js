import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import dotenv from 'dotenv';
import User from './models/User.js';

dotenv.config();

const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/lms';

const seedUsers = async () => {
  try {
    await mongoose.connect(MONGO_URI);
    console.log('Connected to MongoDB');

    const usersToSeed = [
      {
        name: 'System Administrator',
        username: 'admin',
        password: 'admin123',
        role: 'admin'
      },
      {
        name: 'Rajesh Kumar',
        username: 'rajesh',
        password: 'password123',
        role: 'user'
      },
      {
        name: 'Anita Desai',
        username: 'anita',
        password: 'password123',
        role: 'user'
      },
      {
        name: 'Amit Patel',
        username: 'amit',
        password: 'password123',
        role: 'user'
      }
    ];

    for (const userData of usersToSeed) {
      // Check if user already exists based on username
      const existingUser = await User.findOne({ username: userData.username });
      if (!existingUser) {
        // Hash the password before saving
        const hashedPassword = await bcrypt.hash(userData.password, 10);
        const newUser = new User({
          ...userData,
          password: hashedPassword
        });
        await newUser.save();
        console.log(`+ User created: ${userData.username} (Role: ${userData.role})`);
      } else {
        console.log(`- User already exists: ${userData.username}`);
      }
    }

    console.log('\n=======================================');
    console.log('   AVAILABLE CREDENTIALS FOR LOGIN     ');
    console.log('=======================================');
    console.log('Role   | Username | Password');
    console.log('---------------------------------------');
    usersToSeed.forEach(u => {
      console.log(`${u.role.padEnd(6)} | ${u.username.padEnd(8)} | ${u.password}`);
    });
    console.log('=======================================\n');

    console.log('Seeding completed successfully!');
    process.exit(0);
  } catch (error) {
    console.error('Error seeding users:', error);
    process.exit(1);
  }
};

seedUsers();
