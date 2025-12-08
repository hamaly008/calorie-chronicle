import React, { useState, useEffect } from 'react';
import { mealService } from '../../services/meals';
import { foodService } from '../../services/foodDatabase';
import './MealForm.css';
import { AuthContext } from '../../context/AuthContext.jsx';

const MealForm = ({ onMealAdded, onCancel }) => {
  const [mealName, setMealName] = useState('');
  const [calories, setCalories] = useState('');
  const [protein, setProtein] = useState('');
  const [fat, setFat] = useState('');
  const [mealType, setMealType] = useState('Lunch');
  const [foodSuggestions, setFoodSuggestions] = useState([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // Handle food name input with auto-suggest
  const handleMealNameChange = (e) => {
    const value = e.target.value;
    setMealName(value);
    setError('');
    
    if (value.length > 1) {
      const suggestions = foodService.searchFoods(value);
      setFoodSuggestions(suggestions);
      setShowSuggestions(suggestions.length > 0);
    } else {
      setFoodSuggestions([]);
      setShowSuggestions(false);
    }
  };

  // When a food suggestion is selected, auto-fill the form
  const handleSelectFood = (food) => {
    setMealName(food.name);
    setCalories(food.calories.toString());
    setProtein(food.protein?.toString() || '0');
    setFat(food.fat?.toString() || '0');
    setFoodSuggestions([]);
    setShowSuggestions(false);
  };

  // Handle form submission
  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    // Basic validation
    if (!mealName.trim()) {
      setError('Meal name is required');
      setLoading(false);
      return;
    }

    if (!calories || isNaN(calories)) {
      setError('Please enter valid calories');
      setLoading(false);
      return;
    }

    const mealData = {
      name: mealName.trim(),
      calories: parseInt(calories) || 0,
      protein: parseInt(protein) || 0,
      fat: parseInt(fat) || 0,
      mealType,
      date: new Date().toISOString().split('T')[0] // Today's date
    };

    try {
      await mealService.addMeal(mealData);
      onMealAdded();
      
      // Clear form
      setMealName('');
      setCalories('');
      setProtein('');
      setFat('');
      setMealType('Lunch');
      
    } catch (error) {
      console.error('Error adding meal:', error);
      setError('Failed to add meal. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  // Close suggestions when clicking outside
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (e.target.closest('.meal-form') === null) {
        setShowSuggestions(false);
      }
    };

    document.addEventListener('click', handleClickOutside);
    return () => {
      document.removeEventListener('click', handleClickOutside);
    };
  }, []);

  return (
    <div className="meal-form-card">
      <h3 className="form-title">Add New Meal</h3>
      
      {error && <div className="error-message">{error}</div>}
      
      <form onSubmit={handleSubmit} className="meal-form">
        <div className="form-group">
          <label htmlFor="mealName" className="form-label">Meal Name *</label>
          <input
            type="text"
            id="mealName"
            value={mealName}
            onChange={handleMealNameChange}
            placeholder="e.g., Chicken Salad"
            required
            autoComplete="off"
            className="form-input"
          />
          
          {showSuggestions && foodSuggestions.length > 0 && (
            <div className="suggestions-dropdown">
              {foodSuggestions.map((food, index) => (
                <div
                  key={index}
                  className="suggestion-item"
                  onClick={() => handleSelectFood(food)}
                >
                  <div className="suggestion-name">{food.name}</div>
                  <div className="suggestion-details">
                    {food.calories} cal | P: {food.protein}g | F: {food.fat}g
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="form-group">
          <label htmlFor="calories" className="form-label">Calories *</label>
          <input
            type="number"
            id="calories"
            value={calories}
            onChange={(e) => setCalories(e.target.value)}
            placeholder="e.g., 350"
            required
            min="0"
            step="1"
            className="form-input"
          />
        </div>

        <div className="form-row">
          <div className="form-group">
            <label htmlFor="protein" className="form-label">Protein (g)</label>
            <input
              type="number"
              id="protein"
              value={protein}
              onChange={(e) => setProtein(e.target.value)}
              placeholder="0"
              min="0"
              step="0.1"
              className="form-input"
            />
          </div>

          <div className="form-group">
            <label htmlFor="fat" className="form-label">Fat (g)</label>
            <input
              type="number"
              id="fat"
              value={fat}
              onChange={(e) => setFat(e.target.value)}
              placeholder="0"
              min="0"
              step="0.1"
              className="form-input"
            />
          </div>
        </div>

        <div className="form-group">
          <label htmlFor="mealType" className="form-label">Meal Type</label>
          <select
            id="mealType"
            value={mealType}
            onChange={(e) => setMealType(e.target.value)}
            className="form-select"
          >
            <option value="Breakfast">Breakfast</option>
            <option value="Lunch">Lunch</option>
            <option value="Dinner">Dinner</option>
            <option value="Snack">Snack</option>
          </select>
        </div>

        <div className="form-actions">
          <button 
            type="button" 
            onClick={onCancel}
            className="btn-cancel"
            disabled={loading}
          >
            Cancel
          </button>
          <button 
            type="submit" 
            className="btn-submit"
            disabled={loading}
          >
            {loading ? 'Adding...' : 'Add Meal'}
          </button>
        </div>
      </form>
    </div>
  );
};

export default MealForm;
