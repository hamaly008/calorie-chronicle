// services/foodApi.js
import api from './api';

export const foodApiService = {
  searchFoods: async (query) => {
    try {
      // USDA FoodData Central API
      const response = await fetch(
        `https://api.nal.usda.gov/fdc/v1/foods/search?api_key=YOUR_API_KEY&query=${encodeURIComponent(query)}&pageSize=10`
      );
      
      const data = await response.json();
      
      return data.foods?.map(food => {
        const nutrients = food.foodNutrients || [];
        
        return {
          name: food.description,
          calories: nutrients.find(n => n.nutrientName === 'Energy')?.value || 0,
          protein: nutrients.find(n => n.nutrientName === 'Protein')?.value || 0,
          fat: nutrients.find(n => n.nutrientName === 'Total lipid (fat)')?.value || 0,
          carbs: nutrients.find(n => n.nutrientName === 'Carbohydrate, by difference')?.value || 0
        };
      }) || [];
      
    } catch (error) {
      console.error('Error searching foods:', error);
      return [];
    }
  }
};
