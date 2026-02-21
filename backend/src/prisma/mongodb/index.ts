import mongoose from 'mongoose';
import { Log } from './models/Log';
import { Notification } from './models/Notification';
import { Banner } from './models/Banner';
import { AnalyticsEvent } from './models/AnalyticsEvent';

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/bookmyshow';

export const connectMongoDB = async (): Promise<void> => {
  try {
    await mongoose.connect(MONGODB_URI);
    console.log('MongoDB connected successfully');
  } catch (error) {
    console.error('MongoDB connection error:', error);
    process.exit(1);
  }
};

export { Log, Notification, Banner, AnalyticsEvent };
