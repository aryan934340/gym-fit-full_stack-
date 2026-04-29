/* ================================================================
   AURAFIT 2.0 — STATE & ROUTER
   ================================================================ */

const Store = {
  state: {
    // App
    page: 'home',
    // Workout
    location: null,
    category: null,
    currentExerciseIdx: 0,
    reps: 12,
    weight: 80,
    // Nutrition
    dietMode: localStorage.getItem('af_diet') || 'hybrid',
    proteinGoal: 150,
    proteinEaten: parseFloat(localStorage.getItem('af_protein') || '120'),
    caloriesGoal: 2200,
    caloriesEaten: parseInt(localStorage.getItem('af_kcal') || '1840'),
    // Tracking
    log: JSON.parse(localStorage.getItem('af_log') || '[]'),
    streak: parseInt(localStorage.getItem('af_streak') || '7'),
    caloriesBurned: parseInt(localStorage.getItem('af_burned') || '340'),
    // Soreness
    soreness: JSON.parse(localStorage.getItem('af_soreness') || '["Quadriceps","Glutes"]'),
    // Cart
    cart: JSON.parse(localStorage.getItem('af_cart') || '[]'),
    // Store tab
    storeTab: 'equipment',
    // Recovery
    recoveryScore: 78,
    readiness: 75,
    hrv: 64,
    sleepHrs: 8.4,
  },

  listeners: [],

  set(key, val) {
    this.state[key] = val;
    this.persist(key, val);
    this.emit(key);
  },

  get(key) { return this.state[key]; },

  persist(key, val) {
    const persistKeys = {
      af_diet:     'dietMode',
      af_protein:  'proteinEaten',
      af_kcal:     'caloriesEaten',
      af_log:      'log',
      af_streak:   'streak',
      af_burned:   'caloriesBurned',
      af_soreness: 'soreness',
      af_cart:     'cart',
    };
    for (const [lsKey, stateKey] of Object.entries(persistKeys)) {
      if (stateKey === key) {
        const toStore = typeof val === 'object' ? JSON.stringify(val) : String(val);
        localStorage.setItem(lsKey, toStore);
        break;
      }
    }
  },

  persistAll() {
    const s = this.state;
    localStorage.setItem('af_diet',     s.dietMode);
    localStorage.setItem('af_protein',  s.proteinEaten);
    localStorage.setItem('af_kcal',     s.caloriesEaten);
    localStorage.setItem('af_log',      JSON.stringify(s.log));
    localStorage.setItem('af_streak',   s.streak);
    localStorage.setItem('af_burned',   s.caloriesBurned);
    localStorage.setItem('af_soreness', JSON.stringify(s.soreness));
    localStorage.setItem('af_cart',     JSON.stringify(s.cart));
  },

  emit(key) { this.listeners.forEach(fn => fn(key, this.state)); },
  subscribe(fn) { this.listeners.push(fn); },

  addToCart(product) {
    const cart = [...this.state.cart];
    const ex = cart.find(i => i.id === product.id);
    if (ex) ex.qty++;
    else cart.push({ ...product, qty: 1 });
    this.set('cart', cart);
    UI.toast(`${product.name} added to cart ✓`, 'success');
    UI.updateCartBadge();
  },

  removeFromCart(id) {
    this.set('cart', this.state.cart.filter(i => i.id !== id));
    UI.updateCartBadge();
  },

  updateQty(id, delta) {
    const cart = [...this.state.cart];
    const item = cart.find(i => i.id === id);
    if (item) {
      item.qty = Math.max(0, item.qty + delta);
      if (item.qty === 0) this.set('cart', cart.filter(i => i.id !== id));
      else this.set('cart', cart);
    }
    UI.updateCartBadge();
  },

  cartTotal() {
    return this.state.cart.reduce((s, i) => s + i.price * i.qty, 0);
  },

  cartCount() {
    return this.state.cart.reduce((s, i) => s + i.qty, 0);
  },

  logWorkout() {
    const s = this.state;
    const loc = s.location;
    const cat = s.category;
    if (!loc || !cat) return;
    const data = EXERCISES[loc][cat];
    const cal = data.exercises.reduce((sum, e) => sum + (parseInt(e.calories) || 0), 0);
    const entry = {
      id: Date.now(),
      date: new Date().toISOString(),
      location: loc,
      category: cat,
      exercises: data.exercises.length,
      calories: cal,
      duration: data.exercises.length * 8,
    };
    const log = [entry, ...s.log];
    this.set('log', log);
    this.set('caloriesBurned', s.caloriesBurned + cal);
    this.set('streak', s.streak + 1);
    UI.toast(`Workout logged! +${cal} kcal burned 🔥`, 'success');
  },

  toggleSoreness(muscle) {
    const arr = [...this.state.soreness];
    const idx = arr.indexOf(muscle);
    if (idx >= 0) arr.splice(idx, 1);
    else arr.push(muscle);
    this.set('soreness', arr);
  },

  isSore(muscle) {
    return this.state.soreness.some(s => muscle.toLowerCase().includes(s.toLowerCase()));
  }
};

/* ================================================================
   ROUTER
   ================================================================ */
const Router = {
  navigate(page, data = {}) {
    Object.assign(Store.state, data);
    Store.state.page = page;
    Renderer.render(page);
    window.scrollTo({ top: 0, behavior: 'smooth' });
    this.updateNav(page);
  },

  updateNav(page) {
    document.querySelectorAll('.bottom-nav-item, .desktop-nav-link').forEach(el => {
      el.classList.toggle('active', el.dataset.page === page);
    });
  }
};

/* expose globally */
window.Store  = Store;
window.Router = Router;
