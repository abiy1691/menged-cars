// Utility function to get consistent user ID across the app
export const getCurrentUserId = (user) => {
  // Try to get user ID from authenticated user first
  let userId = user?._id || user?.id;
  
  // If no authenticated user, use or create temporary user ID
  if (!userId) {
    userId = localStorage.getItem('tempUserId');
    if (!userId) {
      userId = 'temp-user-' + Date.now();
      localStorage.setItem('tempUserId', userId);
      console.log('🆔 Created new temporary user ID:', userId);
    }
  }
  
  console.log('🆔 Using user ID:', userId);
  return userId;
};