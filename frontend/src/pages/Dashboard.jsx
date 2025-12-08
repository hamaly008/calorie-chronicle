import React, { useState, useEffect } from 'react';
import { mealService } from '../services/meals';
import { foodService } from '../services/foodDatabase';
import { useAuth } from '../context/AuthContext.jsx';
import './Dashboard.css';

const Dashboard = () => {
  const { user, logout } = useAuth();
  const [showMealForm, setShowMealForm] = useState(false);
  const [meals, setMeals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [dailyGoal] = useState(1910);
  const [todaysCalories, setTodaysCalories] = useState(0);
  
  // Meal form states
  const [mealName, setMealName] = useState('');
  const [calories, setCalories] = useState('');
  const [protein, setProtein] = useState('');
  const [fat, setFat] = useState('');
  const [carbs, setCarbs] = useState('');
  const [mealType, setMealType] = useState('Lunch');
  const [foodSuggestions, setFoodSuggestions] = useState([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [formError, setFormError] = useState('');
  const [searchTimeout, setSearchTimeout] = useState(null);

  // Fetch today's meals
  useEffect(() => {
    fetchTodayMeals();
  }, []);

  // Clean up timeouts
  useEffect(() => {
    return () => {
      if (searchTimeout) {
        clearTimeout(searchTimeout);
      }
    };
  }, [searchTimeout]);

  const fetchTodayMeals = async () => {
    try {
      setLoading(true);
      
      // Try to fetch from API
      const response = await mealService.getTodayMeals();
      console.log('API Response:', response);
      
      // If response.data exists and is an array, use it
      let todayMeals = [];
      if (response && response.data && Array.isArray(response.data)) {
        todayMeals = response.data;
      } 
      // If response.data is an object with a meals array
      else if (response && response.data && response.data.meals && Array.isArray(response.data.meals)) {
        todayMeals = response.data.meals;
      }
      // Default to empty array
      else {
        todayMeals = [];
      }
      
      setMeals(todayMeals);
      
      // Calculate total calories
      const totalCalories = todayMeals.reduce((sum, meal) => {
        return sum + (Number(meal.calories) || 0);
      }, 0);
      setTodaysCalories(totalCalories);
      
    } catch (error) {
      console.error('Error fetching meals:', error);
      // Set empty array on error
      setMeals([]);
      setTodaysCalories(0);
    } finally {
      setLoading(false);
    }
  };

  // Handle food name input with auto-suggest (debounced)
  const handleMealNameChange = (e) => {
    const value = e.target.value;
    setMealName(value);
    setFormError('');
    
    // Clear any existing timeout
    if (searchTimeout) {
      clearTimeout(searchTimeout);
    }
    
    // Only search if we have at least 2 characters
    if (value.length >= 2) {
      // Set a timeout to debounce the search
      const timeout = setTimeout(() => {
        const suggestions = foodService.searchAllFoods(value);
        setFoodSuggestions(suggestions);
        setShowSuggestions(suggestions.length > 0);
      }, 300); // 300ms delay
      
      setSearchTimeout(timeout);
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
    setCarbs(food.carbs?.toString() || '0');
    setFoodSuggestions([]);
    setShowSuggestions(false);
  };

  // Handle form submission
  const handleSubmitMeal = async (e) => {
    e.preventDefault();
    
    // Validation
    if (!mealName.trim()) {
      setFormError('Meal name is required');
      return;
    }
    
    if (!calories || isNaN(calories) || calories <= 0) {
      setFormError('Please enter valid calories');
      return;
    }

    const mealData = {
      name: mealName.trim(),
      calories: parseInt(calories),
      protein: parseInt(protein) || 0,
      fat: parseInt(fat) || 0,
      carbs: parseInt(carbs) || 0,
      mealType: mealType,
      date: new Date().toISOString().split('T')[0]
    };

    try {
      await mealService.addMeal(mealData);
      
      // Reset form
      setMealName('');
      setCalories('');
      setProtein('');
      setFat('');
      setCarbs('');
      setMealType('Lunch');
      setShowMealForm(false);
      setFormError('');
      
      // Refresh meals
      fetchTodayMeals();
      
    } catch (error) {
      console.error('Error adding meal:', error);
      setFormError('Failed to add meal. Please try again.');
    }
  };

  // Calculate remaining calories
  const remainingCalories = Math.max(0, dailyGoal - todaysCalories);
  
  // Calculate progress percentage
  const progressPercentage = Math.min((todaysCalories / dailyGoal) * 100, 100);

  // Reset form
  const resetForm = () => {
    setMealName('');
    setCalories('');
    setProtein('');
    setFat('');
    setCarbs('');
    setMealType('Lunch');
    setFormError('');
    setShowMealForm(false);
    setFoodSuggestions([]);
    setShowSuggestions(false);
  };

  // Delete a meal
  const handleDeleteMeal = async (mealId) => {
    if (window.confirm('Are you sure you want to delete this meal?')) {
      try {
        await mealService.deleteMeal(mealId);
        fetchTodayMeals(); // Refresh the list
      } catch (error) {
        console.error('Error deleting meal:', error);
      }
    }
  };

  // Handle logout
  const handleLogout = () => {
    if (window.confirm('Are you sure you want to logout?')) {
      logout();
    }
  };

  // Safely render meals
  const renderMeals = () => {
    if (!Array.isArray(meals) || meals.length === 0) {
      return (
        <div className="empty-state">
          <div className="empty-icon">🍽️</div>
          <h3>No meals added today</h3>
          <p>Start by adding your first meal!</p>
          <button 
            className="empty-state-btn"
            onClick={() => setShowMealForm(true)}
          >
            Add Your First Meal
          </button>
        </div>
      );
    }

    return (
      <div className="meals-list">
        {meals.map((meal, index) => {
          // Ensure meal has required properties
          const safeMeal = meal || {};
          const mealId = safeMeal.id || safeMeal._id || `meal-${index}`;
          
          return (
            <div key={mealId} className="meal-item">
              <div className="meal-icon">
                {safeMeal.mealType === 'Breakfast' ? '🌅' : 
                 safeMeal.mealType === 'Lunch' ? '🌞' : 
                 safeMeal.mealType === 'Dinner' ? '🌙' : '🍎'}
              </div>
              <div className="meal-details">
                <div className="meal-header">
                  <h4>{safeMeal.name || 'Unnamed Meal'}</h4>
                  <span className="meal-type-badge">{safeMeal.mealType || 'Meal'}</span>
                </div>
                <div className="meal-macros">
                  <span className="macro-calories">{safeMeal.calories || 0} cal</span>
                  {safeMeal.protein > 0 && <span className="macro-item">Protein: {safeMeal.protein}g</span>}
                  {safeMeal.carbs > 0 && <span className="macro-item">Carbs: {safeMeal.carbs}g</span>}
                  {safeMeal.fat > 0 && <span className="macro-item">Fat: {safeMeal.fat}g</span>}
                </div>
              </div>
              <button 
                className="delete-meal-btn"
                onClick={() => handleDeleteMeal(mealId)}
                title="Delete meal"
              >
                ×
              </button>
            </div>
          );
        })}
      </div>
    );
  };

  return (
    <div className="dashboard">
      {/* Header Section */}
      <header className="dashboard-header">
        <div className="header-content">
          <h1>Calorie Chronicle</h1>
          <div className="user-section">
            <div className="user-greeting">
              <span className="welcome-text">Welcome back, {user?.name || 'User'}!</span>
            </div>
            <button className="logout-btn" onClick={handleLogout}>
              Logout
            </button>
          </div>
        </div>
      </header>

      <div className="dashboard-content">
        {/* Stats Section */}
        <div className="stats-container">
          <div className="stat-card">
            <div className="stat-icon">🎯</div>
            <div className="stat-info">
              <h3>Daily Goal</h3>
              <div className="stat-value">{dailyGoal.toLocaleString()}</div>
              <div className="stat-unit">calories</div>
            </div>
          </div>
          
          <div className="stat-card">
            <div className="stat-icon">🔥</div>
            <div className="stat-info">
              <h3>Consumed Today</h3>
              <div className="stat-value">{todaysCalories.toLocaleString()}</div>
              <div className="stat-unit">calories</div>
            </div>
          </div>
          
          <div className="stat-card highlight">
            <div className="stat-icon">⏳</div>
            <div className="stat-info">
              <h3>Remaining</h3>
              <div className="stat-value">{remainingCalories.toLocaleString()}</div>
              <div className="stat-unit">calories</div>
            </div>
          </div>
          
          <div className="stat-card">
            <div className="stat-icon">📊</div>
            <div className="stat-info">
              <h3>BMI</h3>
              <div className="stat-value">24.7</div>
              <div className="stat-unit">Body Mass Index</div>
            </div>
          </div>
        </div>

        {/* Progress Bar Section */}
        <div className="progress-section">
          <div className="progress-header">
            <h3>Your Daily Progress</h3>
            <span className="progress-text">
              {todaysCalories} / {dailyGoal} calories ({Math.round(progressPercentage)}%)
            </span>
          </div>
          <div className="progress-bar-container">
            <div 
              className="progress-bar-fill" 
              style={{ width: `${progressPercentage}%` }}
            ></div>
          </div>
        </div>

        {/* Main Content Area */}
        <div className="main-content-grid">
          {/* Left Column - Add Meal Button */}
          <div className="left-column">
            <div className="add-meal-card">
              <h2>Add New Meal</h2>
              <p>Track your nutrition by adding meals throughout the day</p>
              <button 
                className="add-meal-btn"
                onClick={() => setShowMealForm(true)}
              >
                + Add New Meal
              </button>
            </div>
          </div>

          {/* Right Column - Today's Meals */}
          <div className="right-column">
            <div className="today-meals-card">
              <div className="meals-header">
                <h2>Today's Meals</h2>
                <span className="meals-count">
                  {Array.isArray(meals) ? meals.length : 0} meal{meals.length !== 1 ? 's' : ''}
                </span>
              </div>
              
              {loading ? (
                <div className="loading-state">
                  <div className="loading-spinner"></div>
                  <p>Loading meals...</p>
                </div>
              ) : (
                renderMeals()
              )}
            </div>
          </div>
        </div>

        {/* Meal Form Modal */}
        {showMealForm && (
          <div className="modal-overlay">
            <div className="modal-container">
              <div className="modal-content">
                <div className="modal-header">
                  <h2>Add New Meal</h2>
                  <button 
                    className="modal-close-btn"
                    onClick={resetForm}
                  >
                    ×
                  </button>
                </div>
                
                {formError && (
                  <div className="alert alert-error">
                    ⚠️ {formError}
                  </div>
                )}
                
                <form onSubmit={handleSubmitMeal} className="meal-form">
                  {/* Meal Name with Auto-fill */}
                  <div className="form-group">
                    <label htmlFor="mealName">
                      <span className="required">*</span> Meal Name
                    </label>
                    <div className="input-with-suggestions">
                      <input
                        type="text"
                        id="mealName"
                        value={mealName}
                        onChange={handleMealNameChange}
                        placeholder="e.g., Apple, Chicken Salad, Pizza"
                        required
                        autoComplete="off"
                        className={`form-input ${showSuggestions ? 'has-suggestions' : ''}`}
                      />
                      
                      {/* Hint for user */}
                      <div className="input-hint">
                        Start typing to see suggestions (try "apple", "chicken", "rice")
                      </div>
                      
                      {/* Suggestions Dropdown */}
                      {showSuggestions && foodSuggestions.length > 0 && (
                        <div className="suggestions-container">
                          <div className="suggestions-header">
                            <span>Select a food:</span>
                            <small>{foodSuggestions.length} suggestions</small>
                          </div>
                          <div className="suggestions-list">
                            {foodSuggestions.map((food, index) => (
                              <div
                                key={`${food.name}-${index}`}
                                className="suggestion-item"
                                onClick={() => handleSelectFood(food)}
                              >
                                <div className="suggestion-main">
                                  <span className="suggestion-name">{food.name}</span>
                                  <span className="suggestion-calories">{food.calories} cal</span>
                                </div>
                                <div className="suggestion-details">
                                  <span className="macro-badge protein">P: {food.protein || 0}g</span>
                                  <span className="macro-badge carbs">C: {food.carbs || 0}g</span>
                                  <span className="macro-badge fat">F: {food.fat || 0}g</span>
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Calories */}
                  <div className="form-group">
                    <label htmlFor="calories">
                      <span className="required">*</span> Calories
                    </label>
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

                  {/* Macros Row */}
                  <div className="macros-row">
                    <div className="form-group">
                      <label htmlFor="protein">Protein (g)</label>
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
                      <label htmlFor="carbs">Carbs (g)</label>
                      <input
                        type="number"
                        id="carbs"
                        value={carbs}
                        onChange={(e) => setCarbs(e.target.value)}
                        placeholder="0"
                        min="0"
                        step="0.1"
                        className="form-input"
                      />
                    </div>
                    
                    <div className="form-group">
                      <label htmlFor="fat">Fat (g)</label>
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

                  {/* Meal Type */}
                  <div className="form-group">
                    <label htmlFor="mealType">Meal Type</label>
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

                  {/* Form Actions */}
                  <div className="form-actions">
                    <button 
                      type="button" 
                      className="btn-secondary"
                      onClick={resetForm}
                    >
                      Cancel
                    </button>
                    <button 
                      type="submit" 
                      className="btn-primary"
                    >
                      Add Meal
                    </button>
                  </div>
                </form>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Dashboard;
