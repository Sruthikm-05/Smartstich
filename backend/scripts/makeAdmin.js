import mongoose from 'mongoose';
import User from '../models/User.js';
import dotenv from 'dotenv';
dotenv.config();

mongoose.connect(process.env.MONGO_URI);

const makeAdmin = async (email) => {
  try {
    const user = await User.findOne({ email });
    if (user) {
      user.role = 'admin';
      await user.save();
      console.log(`User ${email} is now admin`);
    } else {
      console.log('User not found');
    }
  } catch (err) {
    console.error(err);
  } finally {
    mongoose.disconnect();
  }
};

// Replace with your email
makeAdmin('Sruthi@gmail.com');