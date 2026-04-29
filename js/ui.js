/* ================================================================
   AURAFIT 2.0 — UI UTILITIES
   ================================================================ */

const UI = {
  toast(msg, type = 'info', duration = 3000) {
    const el = document.getElementById('toast');
    if (!el) return;
    el.textContent = msg;
    el.className = `toast show ${type}`;
    clearTimeout(this._toastTimer);
    this._toastTimer = setTimeout(() => el.classList.remove('show'), duration);
  },

  updateCartBadge() {
    const count = Store.cartCount();
    document.querySelectorAll('#cart-badge').forEach(el => {
      el.textContent = count;
      el.style.display = count > 0 ? 'flex' : 'none';
    });
  },

  // Animate elements with data-anim attribute (stagger)
  animatePage() {
    const els = document.querySelectorAll('[data-anim]');
    els.forEach((el, i) => {
      el.style.animationDelay = `${i * 55}ms`;
      requestAnimationFrame(() => el.classList.add('animated'));
    });
  },

  // SVG ring animation
  animateRing(el, pct, totalLen = 440) {
    if (!el) return;
    const offset = totalLen - (totalLen * Math.min(pct, 100) / 100);
    requestAnimationFrame(() => {
      el.style.strokeDashoffset = offset;
    });
  },

  // Counter controls
  initCounters() {
    document.querySelectorAll('.counter-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const wrap = btn.closest('.counter-ctrl');
        const valEl = wrap.querySelector('.counter-val');
        const min  = parseFloat(wrap.dataset.min ?? 1);
        const step = parseFloat(wrap.dataset.step ?? 1);
        const key  = wrap.dataset.key;
        let val = parseFloat(valEl.textContent);
        if (btn.classList.contains('counter-minus')) val = Math.max(min, val - step);
        else val += step;
        valEl.textContent = val % 1 === 0 ? val : val.toFixed(1);
        if (key) Store.set(key, val);
      });
    });
  },

  // Warmup checkboxes
  initWarmupChecks() {
    document.querySelectorAll('.warmup-check').forEach(el => {
      el.addEventListener('click', () => {
        el.classList.toggle('done');
        if (el.classList.contains('done')) el.textContent = '✓';
        else el.textContent = '';
        this.checkAllWarmupsDone();
      });
    });
  },

  checkAllWarmupsDone() {
    const all   = document.querySelectorAll('.warmup-check');
    const done  = document.querySelectorAll('.warmup-check.done');
    const btn   = document.getElementById('warmup-proceed-btn');
    if (!btn) return;
    if (done.length === all.length && all.length > 0) {
      btn.classList.remove('btn-ghost');
      btn.classList.add('btn-lime-full');
      btn.style.opacity = '1';
    }
  },

  // Soreness buttons
  initSorenessMap() {
    document.querySelectorAll('.soreness-map-btn').forEach(btn => {
      const muscle = btn.dataset.muscle;
      if (Store.state.soreness.includes(muscle)) btn.classList.add('sore');
      btn.addEventListener('click', () => {
        Store.toggleSoreness(muscle);
        btn.classList.toggle('sore');
      });
    });
  },

  // Diet toggle
  initDietToggle() {
    document.querySelectorAll('.diet-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('.diet-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        Store.set('dietMode', btn.dataset.mode);
        Router.navigate('nutrition');
      });
    });
  },

  // Format currency
  fmt(val) {
    return '₹' + val.toLocaleString('en-IN');
  },

  // Format date
  fmtDate(iso) {
    return new Date(iso).toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short' });
  },

  // Stars render
  stars(rating) {
    const full  = Math.floor(rating);
    const empty = 5 - full;
    return '★'.repeat(full) + '☆'.repeat(empty);
  }
};

window.UI = UI;
