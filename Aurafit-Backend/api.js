// ============================================================
// AuraFit — api.js  (Drop into AuraFit/js/)
// Connects your frontend to the backend
// ============================================================

const API_BASE = 'http://localhost:5000/api';

// ---- Token helpers ----
const getToken  = ()         => localStorage.getItem('af_token');
const setToken  = (token)    => localStorage.setItem('af_token', token);
const clearToken = ()        => localStorage.removeItem('af_token');

// ---- Base request ----
async function request(method, endpoint, body = null) {
  const headers = { 'Content-Type': 'application/json' };
  const token = getToken();
  if (token) headers['Authorization'] = `Bearer ${token}`;

  const config = { method, headers };
  if (body) config.body = JSON.stringify(body);

  try {
    const res  = await fetch(`${API_BASE}${endpoint}`, config);
    const data = await res.json();

    if (!res.ok) {
      UI.toast(data.message || 'Something went wrong', 'error');
      return null;
    }
    return data;
  } catch (err) {
    UI.toast('Cannot reach server. Check backend is running.', 'error');
    console.error('API Error:', err);
    return null;
  }
}

// ---- Convenience methods ----
const get    = (url)        => request('GET',    url);
const post   = (url, body)  => request('POST',   url, body);
const put    = (url, body)  => request('PUT',    url, body);
const del    = (url)        => request('DELETE', url);

// ============================================================
// AUTH
// ============================================================
const Auth = {
  async register(name, email, password, dietMode) {
    const data = await post('/auth/register', { name, email, password, dietMode });
    if (data?.token) {
      setToken(data.token);
      Store.state.userData = data.user;
    }
    return data;
  },

  async login(email, password) {
    const data = await post('/auth/login', { email, password });
    if (data?.token) {
      setToken(data.token);
      Store.state.userData = data.user;
      Store.set('dietMode', data.user.preferences?.dietMode || 'hybrid');
      UI.toast(`Welcome back, ${data.user.name}! ⚡`, 'success');
    }
    return data;
  },

  logout() {
    clearToken();
    Store.state.userData = null;
    Router.navigate('home');
    UI.toast('Logged out successfully', 'info');
  },

  isLoggedIn() {
    return !!getToken();
  },
};

// ============================================================
// USER / DASHBOARD
// ============================================================
const UserAPI = {
  async getDashboard() {
    const data = await get('/user/dashboard');
    if (data?.data) {
      const d = data.data;
      Store.state.streak          = d.user.streak;
      Store.state.proteinEaten    = d.today.protein;
      Store.state.caloriesEaten   = d.today.calories;
      Store.state.caloriesBurned  = d.user.totalCaloriesBurned;
      Store.state.soreness        = (d.soreness || []).map(s => s.muscle);
      Store.state.dietMode        = d.user.preferences?.dietMode || 'hybrid';
    }
    return data;
  },

  async updateProfile(profileData) {
    const data = await put('/user/profile', profileData);
    if (data) UI.toast('Profile updated ✓', 'success');
    return data;
  },

  async updateSoreness(sorenessMap) {
    return await put('/user/soreness', { sorenessMap });
  },

  async getProgress() {
    return await get('/user/progress');
  },
};

// ============================================================
// WORKOUTS
// ============================================================
const WorkoutAPI = {
  async getExercises(location, category) {
    return await get(`/workouts/exercises/${location}/${encodeURIComponent(category)}`);
  },

  async getSmartSwap(exerciseName, location) {
    return await get(`/workouts/smart-swap/${encodeURIComponent(exerciseName)}/${location}`);
  },

  async logWorkout(location, category, exercises, durationMinutes, notes) {
    const data = await post('/workouts', { location, category, exercises, durationMinutes, notes });
    if (data) {
      Store.state.streak++;
      Store.state.caloriesBurned += data.data?.totalCalories || 0;
      Store.persistAll();
      UI.toast(data.message || 'Workout logged! 🔥', 'success');
    }
    return data;
  },

  async getHistory(page = 1, limit = 10) {
    return await get(`/workouts/history?page=${page}&limit=${limit}`);
  },
};

// ============================================================
// NUTRITION
// ============================================================
const NutritionAPI = {
  async getToday() {
    const data = await get('/nutrition/today');
    if (data?.data) {
      Store.state.proteinEaten  = data.data.totals.protein;
      Store.state.caloriesEaten = data.data.totals.calories;
      Store.state.dietMode      = data.data.dietMode;
    }
    return data;
  },

  async logFood(name, meal, protein, carbs, fats, calories, quantity = 1) {
    const data = await post('/nutrition/log', { name, meal, protein, carbs, fats, calories, quantity });
    if (data) {
      Store.state.proteinEaten  = data.data.totals.protein;
      Store.state.caloriesEaten = data.data.totals.calories;
      Store.persistAll();
      UI.toast(data.message || `+${protein}g protein logged 💪`, 'success');
    }
    return data;
  },

  async switchDietMode(dietMode) {
    const data = await put('/nutrition/diet-mode', { dietMode });
    if (data) {
      Store.set('dietMode', dietMode);
      UI.toast(`Diet switched to ${dietMode.toUpperCase()} ✓`, 'success');
      Router.navigate('nutrition');
    }
    return data;
  },

  async logWater(ml) {
    return await put('/nutrition/water', { ml });
  },
};

// ============================================================
// PRODUCTS
// ============================================================
const ProductAPI = {
  async getAll(category, dietMode) {
    let url = '/products?';
    if (category) url += `category=${category}&`;
    if (dietMode) url += `dietMode=${dietMode}`;
    return await get(url);
  },

  async getById(id) {
    return await get(`/products/${id}`);
  },
};

// ============================================================
// ORDERS
// ============================================================
const OrderAPI = {
  async placeOrder(items, shippingAddress, paymentMethod = 'cod') {
    const orderItems = items.map(item => ({
      product:  item.id,
      quantity: item.qty,
    }));
    const data = await post('/orders', { items: orderItems, shippingAddress, paymentMethod });
    if (data) {
      Store.set('cart', []);
      UI.updateCartBadge();
      UI.toast(data.message || 'Order placed! 📦', 'success');
    }
    return data;
  },

  async getMyOrders() {
    return await get('/orders/my');
  },
};

// ============================================================
// RECOVERY
// ============================================================
const RecoveryAPI = {
  async getToday() {
    const data = await get('/recovery/today');
    if (data?.data) {
      Store.state.recoveryScore = data.data.recoveryScore || 75;
      Store.state.readiness     = data.data.readiness     || 75;
      Store.state.hrv           = data.data.hrv           || 64;
      Store.state.sleepHrs      = data.data.sleepHours    || 8;
    }
    return data;
  },

  async logBiometrics(hrv, restingHR, sleepHours, sleepQuality) {
    return await put('/recovery/biometrics', { hrv, restingHR, sleepHours, sleepQuality });
  },
};

// ============================================================
// AUTO-INIT: Load backend data on page load (if logged in)
// ============================================================
async function initFromBackend() {
  if (!Auth.isLoggedIn()) return;
  try {
    await Promise.all([
      UserAPI.getDashboard(),
      NutritionAPI.getToday(),
      RecoveryAPI.getToday(),
    ]);
    console.log('✅ Backend data loaded');
  } catch (e) {
    console.warn('Backend not available — using localStorage fallback');
  }
}

// Expose globally
window.Auth        = Auth;
window.UserAPI     = UserAPI;
window.WorkoutAPI  = WorkoutAPI;
window.NutritionAPI = NutritionAPI;
window.ProductAPI  = ProductAPI;
window.OrderAPI    = OrderAPI;
window.RecoveryAPI = RecoveryAPI;

document.addEventListener('DOMContentLoaded', initFromBackend);
