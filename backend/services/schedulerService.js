import cron from 'node-cron';
import Notification from '../models/Notification.js';
import CarRequest from '../models/CarRequest.js';

// Clean up expired notifications daily at 2 AM
const cleanupExpiredNotifications = cron.schedule('0 2 * * *', async () => {
  try {
    console.log('Starting expired notifications cleanup...');
    const result = await Notification.cleanupExpired();
    console.log(`Cleaned up ${result.deletedCount} expired notifications`);
  } catch (error) {
    console.error('Failed to cleanup expired notifications:', error);
  }
}, {
  scheduled: false,
  timezone: 'Africa/Addis_Ababa'
});

// Update expired car requests daily at 3 AM
const updateExpiredCarRequests = cron.schedule('0 3 * * *', async () => {
  try {
    console.log('Starting expired car requests update...');
    const expiredRequests = await CarRequest.findExpired();
    
    let updatedCount = 0;
    for (const request of expiredRequests) {
      request.status = 'expired';
      await request.save();
      updatedCount++;
    }
    
    console.log(`Updated ${updatedCount} expired car requests`);
  } catch (error) {
    console.error('Failed to update expired car requests:', error);
  }
}, {
  scheduled: false,
  timezone: 'Africa/Addis_Ababa'
});

// Send weekly summary of active car requests to managers (every Monday at 9 AM)
const sendWeeklySummary = cron.schedule('0 9 * * 1', async () => {
  try {
    console.log('Generating weekly car request summary...');
    
    const activeRequests = await CarRequest.countDocuments({ status: 'active' });
    const matchedRequests = await CarRequest.countDocuments({ 
      status: 'active',
      'matchedCars.0': { $exists: true }
    });
    const highPriorityRequests = await CarRequest.countDocuments({ 
      status: 'active',
      priority: { $in: ['high', 'urgent'] }
    });
    
    console.log(`Weekly Summary:
      - Active car requests: ${activeRequests}
      - Requests with matches: ${matchedRequests}
      - High priority requests: ${highPriorityRequests}
    `);
    
    // Here you could send email notifications to managers
    // await sendWeeklySummaryEmail({ activeRequests, matchedRequests, highPriorityRequests });
    
  } catch (error) {
    console.error('Failed to generate weekly summary:', error);
  }
}, {
  scheduled: false,
  timezone: 'Africa/Addis_Ababa'
});

// Start all scheduled jobs
export const startScheduler = () => {
  console.log('Starting scheduled jobs...');
  
  cleanupExpiredNotifications.start();
  console.log('✓ Expired notifications cleanup scheduled (daily at 2 AM)');
  
  updateExpiredCarRequests.start();
  console.log('✓ Expired car requests update scheduled (daily at 3 AM)');
  
  sendWeeklySummary.start();
  console.log('✓ Weekly summary scheduled (Mondays at 9 AM)');
  
  console.log('All scheduled jobs started successfully');
};

// Stop all scheduled jobs
export const stopScheduler = () => {
  console.log('Stopping scheduled jobs...');
  
  cleanupExpiredNotifications.stop();
  updateExpiredCarRequests.stop();
  sendWeeklySummary.stop();
  
  console.log('All scheduled jobs stopped');
};

// Manual cleanup functions for testing
export const manualCleanupNotifications = async () => {
  try {
    const result = await Notification.cleanupExpired();
    console.log(`Manual cleanup: ${result.deletedCount} expired notifications removed`);
    return result;
  } catch (error) {
    console.error('Manual notification cleanup failed:', error);
    throw error;
  }
};

export const manualUpdateExpiredRequests = async () => {
  try {
    const expiredRequests = await CarRequest.findExpired();
    
    let updatedCount = 0;
    for (const request of expiredRequests) {
      request.status = 'expired';
      await request.save();
      updatedCount++;
    }
    
    console.log(`Manual update: ${updatedCount} expired car requests updated`);
    return { updatedCount };
  } catch (error) {
    console.error('Manual car request update failed:', error);
    throw error;
  }
};

export default {
  startScheduler,
  stopScheduler,
  manualCleanupNotifications,
  manualUpdateExpiredRequests
};