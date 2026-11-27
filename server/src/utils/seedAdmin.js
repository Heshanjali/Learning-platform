import 'dotenv/config';
import mongoose from 'mongoose';
import { connectDB } from '../config/db.js';
import User from '../models/User.js';
import { ROLES, USER_STATUS } from '../config/roles.js';

const seedAccounts = [
  {
    name: 'Platform Admin',
    email: 'admin@learnplatform.com',
    password: 'Admin@123',
    role: ROLES.ADMIN,
    status: USER_STATUS.ACTIVE,
    bio: 'System administrator managing platform users and permissions.',
  },
  {
    name: 'Maya Lin',
    email: 'instructor@learnplatform.com',
    password: 'Instructor@123',
    role: ROLES.INSTRUCTOR,
    status: USER_STATUS.ACTIVE,
    bio: 'Full-stack software engineering instructor.',
  },
  {
    name: 'Alex Rivera',
    email: 'student@learnplatform.com',
    password: 'Student@123',
    role: ROLES.STUDENT,
    status: USER_STATUS.ACTIVE,
    bio: 'Computer science learner exploring MERN development.',
  },
];

const runSeed = async () => {
  try {
    await connectDB();

    for (const account of seedAccounts) {
      const exists = await User.findOne({ email: account.email });
      if (exists) {
        console.log(`Skipping existing account: ${account.email}`);
        continue;
      }

      await User.create(account);
      console.log(`Created ${account.role} account: ${account.email}`);
    }

    console.log('Seed completed.');
  } catch (error) {
    console.error('Seed failed:', error.message);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
};

runSeed();
