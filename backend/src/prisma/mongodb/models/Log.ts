import mongoose from 'mongoose';

const logSchema = new mongoose.Schema({
  level: {
    type: String,
    enum: ['info', 'warn', 'error', 'debug'],
    default: 'info'
  },
  message: String,
  metadata: mongoose.Schema.Types.Mixed,
  userId: String,
  ipAddress: String,
  userAgent: String,
  endpoint: String,
  method: String,
  statusCode: Number,
  responseTime: Number
}, { timestamps: true });

logSchema.index({ createdAt: 1 });
logSchema.index({ level: 1 });
logSchema.index({ userId: 1 });

export const Log = mongoose.model('Log', logSchema);
