// Comprehensive food database with nutritional information
const foodDatabase = [
  // Fruits
  { name: "Apple", calories: 95, protein: 0.5, fat: 0.3, carbs: 25 },
  { name: "Banana", calories: 105, protein: 1.3, fat: 0.4, carbs: 27 },
  { name: "Orange", calories: 62, protein: 1.2, fat: 0.2, carbs: 15 },
  { name: "Grapes", calories: 104, protein: 1.1, fat: 0.2, carbs: 27 },
  { name: "Strawberries", calories: 49, protein: 1, fat: 0.5, carbs: 12 },
  { name: "Watermelon", calories: 85, protein: 1.7, fat: 0.4, carbs: 21 },
  { name: "Mango", calories: 99, protein: 1.4, fat: 0.6, carbs: 25 },
  { name: "Pineapple", calories: 82, protein: 0.9, fat: 0.2, carbs: 22 },
  
  // Vegetables
  { name: "Broccoli", calories: 55, protein: 4, fat: 0.6, carbs: 11 },
  { name: "Carrot", calories: 41, protein: 0.9, fat: 0.2, carbs: 10 },
  { name: "Spinach", calories: 23, protein: 2.9, fat: 0.4, carbs: 3.6 },
  { name: "Potato", calories: 161, protein: 4.3, fat: 0.2, carbs: 37 },
  { name: "Sweet Potato", calories: 103, protein: 2, fat: 0.2, carbs: 24 },
  { name: "Tomato", calories: 22, protein: 1, fat: 0.2, carbs: 5 },
  { name: "Cucumber", calories: 15, protein: 0.7, fat: 0.1, carbs: 3.6 },
  { name: "Bell Pepper", calories: 31, protein: 1, fat: 0.3, carbs: 6 },
  
  // Proteins
  { name: "Chicken Breast", calories: 165, protein: 31, fat: 3.6, carbs: 0 },
  { name: "Salmon", calories: 206, protein: 22, fat: 13, carbs: 0 },
  { name: "Egg", calories: 78, protein: 6.5, fat: 5.5, carbs: 0.6 },
  { name: "Beef Steak", calories: 271, protein: 26, fat: 18, carbs: 0 },
  { name: "Tuna", calories: 132, protein: 28, fat: 1.5, carbs: 0 },
  { name: "Pork Chop", calories: 242, protein: 26, fat: 15, carbs: 0 },
  { name: "Turkey", calories: 135, protein: 30, fat: 1, carbs: 0 },
  { name: "Shrimp", calories: 99, protein: 24, fat: 0.3, carbs: 0.2 },
  
  // Dairy
  { name: "Milk", calories: 103, protein: 8, fat: 2.4, carbs: 12 },
  { name: "Cheese", calories: 113, protein: 7, fat: 9, carbs: 0.4 },
  { name: "Yogurt", calories: 100, protein: 10, fat: 0.5, carbs: 7 },
  { name: "Greek Yogurt", calories: 100, protein: 10, fat: 0.5, carbs: 7 },
  { name: "Butter", calories: 102, protein: 0.1, fat: 12, carbs: 0 },
  { name: "Cottage Cheese", calories: 98, protein: 11, fat: 4.3, carbs: 3.4 },
  
  // Grains & Carbs
  { name: "Rice", calories: 130, protein: 2.7, fat: 0.3, carbs: 28 },
  { name: "Pasta", calories: 200, protein: 7, fat: 1, carbs: 42 },
  { name: "Bread", calories: 79, protein: 3, fat: 1, carbs: 15 },
  { name: "Oatmeal", calories: 158, protein: 6, fat: 3.2, carbs: 27 },
  { name: "Quinoa", calories: 120, protein: 4.4, fat: 1.9, carbs: 21 },
  { name: "Cereal", calories: 113, protein: 3, fat: 0.7, carbs: 25 },
  
  // Common Meals
  { name: "Chicken Salad", calories: 350, protein: 25, fat: 12, carbs: 20 },
  { name: "Tuna Sandwich", calories: 350, protein: 20, fat: 15, carbs: 35 },
  { name: "Pizza", calories: 285, protein: 12, fat: 10, carbs: 36 },
  { name: "Burger", calories: 354, protein: 18, fat: 20, carbs: 30 },
  { name: "Pasta with Sauce", calories: 320, protein: 10, fat: 8, carbs: 50 },
  { name: "Stir Fry", calories: 280, protein: 15, fat: 10, carbs: 30 },
  { name: "Soup", calories: 120, protein: 6, fat: 4, carbs: 15 },
  { name: "Protein Shake", calories: 160, protein: 30, fat: 2, carbs: 8 },
  
  // Snacks
  { name: "Chips", calories: 152, protein: 2, fat: 10, carbs: 15 },
  { name: "Chocolate", calories: 60, protein: 1, fat: 4, carbs: 5 },
  { name: "Cookies", calories: 80, protein: 1, fat: 4, carbs: 12 },
  { name: "Ice Cream", calories: 137, protein: 2.3, fat: 7, carbs: 16 },
  { name: "Nuts", calories: 170, protein: 6, fat: 15, carbs: 5 },
  { name: "Popcorn", calories: 31, protein: 1, fat: 0.4, carbs: 6 },
];

// Helper function to normalize search terms
const normalizeSearchTerm = (term) => {
  if (!term) return '';
  return term.toLowerCase().replace(/[^a-z0-9\s]/g, '').trim();
};

// Get custom foods from localStorage
const getCustomFoods = () => {
  try {
    const customFoods = localStorage.getItem('calorie-chronicle-custom-foods');
    return customFoods ? JSON.parse(customFoods) : [];
  } catch (error) {
    console.error('Error reading custom foods:', error);
    return [];
  }
};

// Save custom foods to localStorage
const saveCustomFoods = (foods) => {
  try {
    localStorage.setItem('calorie-chronicle-custom-foods', JSON.stringify(foods));
  } catch (error) {
    console.error('Error saving custom foods:', error);
  }
};

export const foodService = {
  // Search all foods (built-in + custom)
  searchAllFoods: (query) => {
    if (!query || query.trim().length < 2) return [];
    
    const normalizedQuery = normalizeSearchTerm(query);
    if (!normalizedQuery) return [];
    
    // Combine built-in and custom foods
    const allFoods = [...foodDatabase, ...getCustomFoods()];
    
    // Filter foods based on search query
    const results = allFoods.filter(food => {
      const foodName = normalizeSearchTerm(food.name);
      
      // Exact match
      if (foodName === normalizedQuery) return true;
      
      // Contains match
      if (foodName.includes(normalizedQuery)) return true;
      
      // Word-by-word match
      const queryWords = normalizedQuery.split(/\s+/);
      const foodWords = foodName.split(/\s+/);
      
      return queryWords.some(word => 
        foodWords.some(foodWord => foodWord.includes(word))
      );
    });
    
    // Remove duplicates based on name
    const uniqueResults = [];
    const seen = new Set();
    
    results.forEach(food => {
      const normalizedName = normalizeSearchTerm(food.name);
      if (!seen.has(normalizedName)) {
        seen.add(normalizedName);
        uniqueResults.push(food);
      }
    });
    
    // Sort by relevance (exact matches first, then alphabetical)
    uniqueResults.sort((a, b) => {
      const aName = normalizeSearchTerm(a.name);
      const bName = normalizeSearchTerm(b.name);
      
      // Exact match gets priority
      if (aName === normalizedQuery && bName !== normalizedQuery) return -1;
      if (bName === normalizedQuery && aName !== normalizedQuery) return 1;
      
      // Then sort by name
      return aName.localeCompare(bName);
    });
    
    return uniqueResults.slice(0, 8); // Limit to 8 results
  },

  // Get food by exact name
  getFoodByName: (foodName) => {
    const normalizedName = normalizeSearchTerm(foodName);
    const allFoods = [...foodDatabase, ...getCustomFoods()];
    
    return allFoods.find(food => 
      normalizeSearchTerm(food.name) === normalizedName
    );
  },

  // Add custom food
  addCustomFood: (foodData) => {
    try {
      const customFoods = getCustomFoods();
      
      // Check if food already exists
      const existingIndex = customFoods.findIndex(food => 
        normalizeSearchTerm(food.name) === normalizeSearchTerm(foodData.name)
      );
      
      if (existingIndex === -1) {
        customFoods.push(foodData);
        saveCustomFoods(customFoods);
        return { success: true, message: 'Food added successfully!' };
      } else {
        customFoods[existingIndex] = foodData; // Update existing
        saveCustomFoods(customFoods);
        return { success: true, message: 'Food updated successfully!' };
      }
    } catch (error) {
      console.error('Error adding custom food:', error);
      return { success: false, message: 'Failed to add food' };
    }
  },

  // Get all foods (for debugging)
  getAllFoods: () => {
    return [...foodDatabase, ...getCustomFoods()];
  },

  // Clear custom foods (for testing)
  clearCustomFoods: () => {
    localStorage.removeItem('calorie-chronicle-custom-foods');
  }
};
