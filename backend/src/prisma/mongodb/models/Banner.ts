import mongoose from 'mongoose';

const bannerSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true
  },
  subtitle: String,
  imageUrl: {
    type: String,
    required: true
  },
  link: String,
  type: {
    type: String,
    enum: ['PROMOTIONAL', 'MOVIE', 'EVENT', 'OFFER'],
    default: 'PROMOTIONAL'
  },
  targetId: String,
  position: {
    type: Number,
    default: 0
  },
  startDate: Date,
  endDate: Date,
  isActive: {
    type: Boolean,
    default: true
  }
}, { timestamps: true });

bannerSchema.index({ isActive: 1, startDate: 1, endDate: 1 });
bannerSchema.index({ position: 1 });

export const Banner = mongoose.model('Banner', bannerSchema);
