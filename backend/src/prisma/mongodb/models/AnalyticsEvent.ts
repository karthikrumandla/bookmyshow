import mongoose from 'mongoose';

const analyticsEventSchema = new mongoose.Schema({
  eventType: {
    type: String,
    required: true,
    enum: ['PAGE_VIEW', 'MOVIE_CLICK', 'SEARCH', 'BOOKING_INITIATED', 'BOOKING_COMPLETED', 'BOOKING_CANCELLED', 'PAYMENT_SUCCESS', 'PAYMENT_FAILED', 'SEAT_SELECTED', 'SHOWTIME_SELECTED']
  },
  userId: String,
  sessionId: String,
  metadata: mongoose.Schema.Types.Mixed,
  ipAddress: String,
  userAgent: String,
  referrer: String
}, { timestamps: true });

analyticsEventSchema.index({ eventType: 1, createdAt: -1 });
analyticsEventSchema.index({ userId: 1, createdAt: -1 });
analyticsEventSchema.index({ createdAt: -1 });

export const AnalyticsEvent = mongoose.model('AnalyticsEvent', analyticsEventSchema);

export const getDailyStats = async (startDate: Date, endDate: Date) => {
  return AnalyticsEvent.aggregate([
    {
      $match: {
        createdAt: { $gte: startDate, $lte: endDate }
      }
    },
    {
      $group: {
        _id: {
          date: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } },
          eventType: '$eventType'
        },
        count: { $sum: 1 }
      }
    },
    {
      $group: {
        _id: '$_id.date',
        events: {
          $push: {
            eventType: '$_id.eventType',
            count: '$count'
          }
        },
        total: { $sum: '$count' }
      }
    },
    { $sort: { _id: -1 } }
  ]);
};

export const getRevenueStats = async (startDate: Date, endDate: Date) => {
  return AnalyticsEvent.aggregate([
    {
      $match: {
        eventType: 'BOOKING_COMPLETED',
        createdAt: { $gte: startDate, $lte: endDate }
      }
    },
    {
      $group: {
        _id: {
          date: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } }
        },
        totalRevenue: { $sum: '$metadata.amount' },
        totalBookings: { $sum: 1 }
      }
    },
    { $sort: { _id: -1 } }
  ]);
};
