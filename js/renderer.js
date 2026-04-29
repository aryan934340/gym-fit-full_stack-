/* ================================================================
   AURAFIT 2.0 — RENDERER & BOOTSTRAP
   ================================================================ */

const Renderer = {
  render(page) {
    const container = document.getElementById('page-container');
    if (!container) return;

    let html = '';
    switch (page) {
      case 'home':       html = Pages.home();       break;
      case 'training':   html = Pages.training();   break;
      case 'warmup':     html = Pages.warmup();     break;
      case 'exercise':   html = Pages.exercise();   break;
      case 'nutrition':  html = Pages.nutrition();  break;
      case 'store':      html = Pages.store(Store.state.storeTab); break;
      case 'store-supplements': html = Pages.store('supplements'); break;
      case 'store-accessories': html = Pages.store('accessories'); break;
      case 'cart':       html = Pages.cart();       break;
      case 'recovery':   html = Pages.recovery();   break;
      case 'journal':    html = Pages.journal();    break;
      default:           html = Pages.home();
    }

    container.innerHTML = html;
    container.classList.remove('page-enter');
    void container.offsetWidth; // reflow
    container.classList.add('page-enter');

    // Post-render hooks
    requestAnimationFrame(() => {
      UI.animatePage();
      UI.initCounters();
      UI.initWarmupChecks();
      UI.initSorenessMap();
      UI.initDietToggle();
      this._postRender(page);
    });

    Router.updateNav(page);
    UI.updateCartBadge();
  },

  _postRender(page) {
    if (page === 'home') {
      const ring = document.getElementById('recovery-ring');
      if (ring) {
        setTimeout(() => {
          const pct = Store.state.recoveryScore;
          UI.animateRing(ring, pct, 439.8);
        }, 100);
      }
    }

    if (page === 'nutrition') {
      const ring = document.getElementById('macro-ring');
      if (ring) {
        setTimeout(() => {
          const s = Store.state;
          const pct = (s.proteinEaten / s.proteinGoal) * 100;
          UI.animateRing(ring, pct, 439.8);
        }, 100);
      }
    }

    if (page === 'recovery') {
      const ring = document.getElementById('readiness-ring');
      if (ring) {
        setTimeout(() => {
          UI.animateRing(ring, Store.state.readiness, 502.6);
        }, 100);
      }
    }
  }
};

window.Renderer = Renderer;

/* ================================================================
   BOOT
   ================================================================ */
document.addEventListener('DOMContentLoaded', () => {
  // Load embedded data into globals
  window.EXERCISES = EXERCISES_DATA;
  window.PRODUCTS  = PRODUCTS_DATA;

  // Initial render
  Renderer.render('home');
  UI.updateCartBadge();

  // Keyboard shortcut: Escape to go home
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape') Router.navigate('home');
  });
});
