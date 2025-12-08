import api from './api';

export const mealService = {
  addMeal: (mealData) => {
    return api.post('/meals', mealData);
  },

  getTodayMeals: async () => {
    try {
      const response = await api.get('/meals/today');
      console.log('Meal service raw response:', response); // Debug
      
      // Handle different response structures
      if (response.data && Array.isArray(response.data)) {
        return { data: response.data };
      } else if (response.data && response.data.data) {
        return { data: response.data.data };
      } else if (response.data) {
        // If it's an object but not an array, try to normalize
        return { data: response.data };
      }
      
      return { data: [] };
    } catch (error) {
      console.error('Error in getTodayMeals:', error);
      return { data: [] };
    }
  },

  getWeeklyStats: (startDate) => {
    return api.get(`/meals/weekly?startDate=${startDate}`);
  },

  deleteMeal: (mealId) => {
    return api.delete(`/meals/${mealId}`);
  }
};
