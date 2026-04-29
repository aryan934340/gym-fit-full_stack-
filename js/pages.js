/* ================================================================
   AURAFIT 2.0 — PAGE RENDERERS
   ================================================================ */

const Pages = {

  /* ---- HOME ---- */
  home() {
    const s = Store.state;
    const proteinPct = Math.min(100, (s.proteinEaten / s.proteinGoal) * 100);
    const calPct     = Math.min(100, (s.caloriesEaten / s.caloriesGoal) * 100);
    const gap        = Math.max(0, s.proteinGoal - s.proteinEaten).toFixed(0);

    return /* html */`
    <div class="page home-hero">

      <!-- Recovery Score Card -->
      <div class="recovery-card card" data-anim>
        <div class="label-caps mb-8">Recovery Score</div>
        <div class="recovery-ring-wrap">
          <svg class="recovery-ring-svg" viewBox="0 0 160 160">
            <circle class="recovery-ring-bg" cx="80" cy="80" r="70"/>
            <circle class="recovery-ring-fill" id="recovery-ring" cx="80" cy="80" r="70"/>
          </svg>
          <div class="recovery-center">
            <span class="recovery-score-val" id="recovery-val">${s.recoveryScore}</span>
            <span class="recovery-score-label">Score</span>
          </div>
        </div>
        <p class="muted" style="text-align:center;font-size:14px">
          ${s.recoveryScore >= 75 ? '⚡ Your nervous system is ready for high-intensity power.' : '🔄 Moderate recovery — consider light work today.'}
        </p>
      </div>

      <!-- Today's Protocol -->
      <div class="protocol-card" data-anim>
        <div class="label-caps lime mb-8">Today's Protocol</div>
        <div class="protocol-title-row">
          <div>
            <div class="display-md" style="line-height:1.05">
              ${s.log.length > 0 ? s.log[0].category + '<br>' + s.log[0].location.charAt(0).toUpperCase() + s.log[0].location.slice(1) : 'Lower Body<br>Power'}
            </div>
          </div>
          <div class="protocol-duration">
            <span class="protocol-duration-val">65</span>
            <span class="protocol-duration-label">Min</span>
          </div>
        </div>
        <div class="cal-row mt-12">
          <div class="cal-progress-wrap">
            <div class="label-caps" style="white-space:nowrap">Calories Burned</div>
            <div class="progress-track flex-1">
              <div class="progress-fill progress-fill-lime" style="width:${Math.min(100,(s.caloriesBurned/800)*100)}%"></div>
            </div>
            <div style="font-size:12px;font-weight:700;white-space:nowrap;color:var(--text-2)">${s.caloriesBurned} / 800 kcal</div>
          </div>
          <button class="btn btn-lime btn-sm" onclick="Router.navigate('workout')">START →</button>
        </div>
      </div>

      <!-- Location Quick Picks -->
      <div class="location-strip" data-anim>
        ${[['🏋️','GYM','gym'],['🏠','HOME','home'],['🌳','PARK','park']].map(([icon,name,key]) => `
          <div class="location-chip ${s.location===key?'selected':''}" onclick="Router.navigate('training',{location:'${key}'})">
            <span class="location-chip-icon">${icon}</span>
            <span class="location-chip-label">${name}</span>
          </div>
        `).join('')}
      </div>

      <!-- Soreness Map -->
      <div class="soreness-section" data-anim>
        <div class="section-label"><span class="section-label-text">Aura Soreness Map</span></div>
        ${this._sorenessItems(s.soreness)}
        <button class="btn btn-ghost btn-sm mt-12 w-full" onclick="Router.navigate('recovery')" style="border-radius:var(--r)">
          Full Recovery Analysis →
        </button>
      </div>

      <!-- Body Visual -->
      <div class="body-visual card" data-anim>
        <div class="body-svg-wrap">
          <div style="font-size:120px;line-height:1;opacity:0.6">🧍</div>
          <div class="fatigue-label">${Math.round((s.caloriesBurned/800)*100)}% Fatigue Load</div>
        </div>
      </div>

      <!-- Biometrics -->
      <div class="bio-row" data-anim>
        <div class="bio-card">
          <div class="bio-icon-wrap" style="background:rgba(255,59,92,0.1)">❤️</div>
          <div>
            <div class="label-caps mb-4">Heart Rate</div>
            <div class="bio-value">${62}</div>
            <div class="bio-unit">BPM</div>
          </div>
        </div>
        <div class="bio-card">
          <div class="bio-icon-wrap" style="background:rgba(0,229,255,0.1)">🌙</div>
          <div>
            <div class="label-caps mb-4">Sleep Quality</div>
            <div class="bio-value">${s.sleepHrs}</div>
            <div class="bio-unit" style="color:var(--green);font-weight:700">Excellent</div>
          </div>
        </div>
      </div>

    </div>
    `;
  },

  _sorenessItems(soreness) {
    const map = {
      Quadriceps: { color: '#FF3B5C', status: 'HIGH STRAIN · 48H RECOVERY' },
      Glutes:     { color: '#FFB800', status: 'MODERATE TENSION' },
      'Upper Body': { color: '#4A5A6A', status: 'FULLY RESTORED' },
    };
    const display = Object.keys(map);
    return display.map(name => {
      const active = soreness.includes(name) || map[name].status !== 'FULLY RESTORED';
      return `
      <div class="soreness-item">
        <div class="soreness-dot" style="background:${map[name].color}"></div>
        <div class="soreness-info">
          <div class="soreness-name" style="color:${active?'var(--text-0)':'var(--text-3)'}">${name}</div>
          <div class="soreness-sub">${map[name].status}</div>
        </div>
      </div>`;
    }).join('');
  },

  /* ---- TRAINING / WORKOUT ---- */
  training() {
    const s = Store.state;
    const locs = [['🏋️','GYM','gym'],['🏠','HOME','home'],['🌳','PARK','park']];
    const cats = [
      { key:'Regular Fitness', icon:'⚡', bg:'linear-gradient(135deg,#1a1a2e,#16213e)', emoji:'🏃' },
      { key:'Bodybuilding',    icon:'💪', bg:'linear-gradient(135deg,#0d1117,#161b22)', emoji:'🏋️' },
      { key:'Calisthenics',   icon:'🤸', bg:'linear-gradient(135deg,#0a1628,#112240)', emoji:'🤸' },
      { key:'Powerlifting',   icon:'⚡', bg:'linear-gradient(135deg,#1a0a0a,#2d1515)', emoji:'🦾' },
    ];

    return /* html */`
    <div class="page">
      <div class="training-hero">
        <div data-anim>
          <div class="display-lg">WORKOUT <span class="lime">ENGINE</span></div>
          <p class="muted mt-8" style="font-size:14px">Configure your kinetic environment for peak performance.</p>
        </div>
      </div>

      <!-- Location -->
      <div data-anim>
        <div class="step-label">
          <span class="step-num">01.</span>
          <span class="step-text">Select Location</span>
        </div>
        <div class="location-selector">
          ${locs.map(([icon, name, key]) => `
            <div class="loc-card ${s.location===key?'selected':''}" onclick="Store.state.location='${key}'; document.querySelectorAll('.loc-card').forEach(c=>c.classList.remove('selected')); this.classList.add('selected')">
              <div class="loc-card-dot"></div>
              <div class="loc-icon">${icon}</div>
              <div class="loc-name">${name}</div>
            </div>
          `).join('')}
        </div>
      </div>

      <!-- Training Mode -->
      <div data-anim>
        <div class="step-label">
          <span class="step-num">02.</span>
          <span class="step-text">Training Mode</span>
        </div>
        <div class="training-grid">
          ${cats.map(c => `
            <div class="training-mode-card ${s.category===c.key?'selected':''}" onclick="Store.state.category='${c.key}'; document.querySelectorAll('.training-mode-card').forEach(m=>m.classList.remove('selected')); this.classList.add('selected')">
              ${s.category===c.key?`<div class="training-active-badge">ACTIVE</div>`:''}
              <div class="training-mode-bg" style="background:${c.bg}"></div>
              <div class="training-mode-content">
                <span class="training-mode-icon">${c.emoji}</span>
                <div class="training-mode-name">${c.key.toUpperCase()}</div>
              </div>
            </div>
          `).join('')}
        </div>
      </div>

      <!-- CTA -->
      <div data-anim>
        <button class="btn-lime-full btn" id="start-warmup-btn" onclick="Pages._startWarmup()">
          START WARM-UP →
        </button>
      </div>
      <div style="height:16px"></div>
    </div>
    `;
  },

  _startWarmup() {
    const loc = Store.state.location;
    const cat = Store.state.category;
    if (!loc) { UI.toast('Please select a location first', 'error'); return; }
    if (!cat) { UI.toast('Please select a training mode', 'error'); return; }
    Router.navigate('warmup');
  },

  /* ---- WARMUP ---- */
  warmup() {
    const s = Store.state;
    const loc = s.location;
    const cat = s.category;
    const data = EXERCISES[loc][cat];
    const warmups = data.warmups;
    const totalCal = data.exercises.reduce((sum, e) => sum + (parseInt(e.calories)||0), 0);

    return /* html */`
    <div class="page warmup-page">
      <div class="page-hdr" data-anim>
        <button class="back-btn-v2" onclick="Router.navigate('training')">←</button>
        <div>
          <div class="page-hdr-title">Warm Up</div>
          <div class="page-hdr-sub">${cat} · ${loc.charAt(0).toUpperCase()+loc.slice(1)}</div>
        </div>
      </div>

      <!-- Alert -->
      <div class="pivot-card" style="margin-bottom:20px" data-anim>
        <div class="pivot-header">
          <span class="pivot-icon">🔥</span>
          <span class="pivot-title-label">Pre-Workout Protocol</span>
        </div>
        <p style="font-size:13px;color:var(--text-2)">Complete all warm-up steps before your session. Skipping increases injury risk by <strong style="color:var(--red)">3×</strong>.</p>
      </div>

      <!-- Meta strip -->
      <div class="warmup-meta-strip" data-anim>
        <div class="warmup-meta-item">
          <div class="warmup-meta-val">${data.exercises.length}</div>
          <div class="warmup-meta-label">Exercises</div>
        </div>
        <div class="warmup-meta-item">
          <div class="warmup-meta-val">~${data.exercises.length * 8}</div>
          <div class="warmup-meta-label">Minutes</div>
        </div>
        <div class="warmup-meta-item">
          <div class="warmup-meta-val">${totalCal}</div>
          <div class="warmup-meta-label">Est. Kcal</div>
        </div>
      </div>

      <!-- Warmup steps -->
      <div id="warmup-steps">
        ${warmups.map((w, i) => `
          <div class="warmup-step" style="animation-delay:${i*60}ms">
            <span class="warmup-step-num">${String(i+1).padStart(2,'0')}</span>
            <span class="warmup-step-text">${w}</span>
            <div class="warmup-check" onclick="this.classList.toggle('done');this.textContent=this.classList.contains('done')?'✓':''; UI.checkAllWarmupsDone()"></div>
          </div>
        `).join('')}
      </div>

      <div style="height:20px"></div>

      <!-- Soreness warning if applicable -->
      ${s.soreness.length > 0 ? `
      <div class="protein-gap-alert" data-anim>
        <span style="font-size:18px">⚠️</span>
        <div>
          <div style="font-size:13px;font-weight:700;color:var(--amber)">Soreness Detected</div>
          <div style="font-size:12px;color:var(--text-2);margin-top:3px">Sore muscles: ${s.soreness.join(', ')}. Modified recommendations active.</div>
        </div>
      </div>` : ''}

      <button id="warmup-proceed-btn" class="btn btn-ghost btn-lg w-full mt-20" onclick="Router.navigate('exercise',{currentExerciseIdx:0,reps:12,weight:80})" style="border-radius:var(--r-xl)">
        I'm Warmed Up — Begin Session
      </button>
      <div style="height:24px"></div>
    </div>
    `;
  },

  /* ---- EXERCISE (Active Workout) ---- */
  exercise() {
    const s = Store.state;
    const data = EXERCISES[s.location][s.category];
    const exercises = data.exercises;
    const idx = s.currentExerciseIdx;
    const ex = exercises[idx];
    const next = exercises[idx + 1];
    const setNum = 2; const totalSets = parseInt(ex.sets) || 4;
    const soreFlag = Store.isSore(ex.muscle);

    return /* html */`
    <div class="page">
      <div class="exercise-header" data-anim>
        <div class="flex items-center justify-between mb-8">
          <div class="flex items-center gap-8">
            <button class="back-btn-v2" onclick="Router.navigate('warmup')">←</button>
            <div class="set-info-row">
              <span class="set-badge">SET ${setNum}/${totalSets}</span>
              <span class="rest-timer">REST: 01:45</span>
            </div>
          </div>
          <button class="smart-swap-btn" onclick="UI.toast('Smart Swap: ${ex.name.includes('Squat')?'Goblet Squat':'Alternative exercise'} suggested ✓','info')">
            🔄 SMART SWAP
            ${soreFlag?'<span style="font-size:9px;background:var(--red);color:white;padding:1px 5px;border-radius:4px;margin-left:3px">SORE</span>':''}
          </button>
        </div>
        <div class="flex items-center justify-between">
          <div class="ex-main-name">${ex.name.split(' ').slice(0,2).join('<br>')}</div>
        </div>
        ${soreFlag ? `<div class="label-caps" style="color:var(--amber);margin-top:6px">⚠️ Sore muscle — reduce weight 20% · ALT: ${ex.equipment}</div>` :
          `<div class="label-caps" style="color:var(--text-3);margin-top:6px">ALT: ${ex.equipment === 'None' ? 'Bodyweight variation' : 'Machine variation'}</div>`}
      </div>

      <!-- Exercise Visual -->
      <div class="ex-visual-card" data-anim>
        <div class="ex-visual-placeholder">
          <div class="ex-emoji">🏋️</div>
          <div style="font-size:13px;color:var(--text-3)">${ex.name}</div>
        </div>
        <div class="ai-form-bar">
          <div class="ai-form-status">
            <div class="dot" style="width:6px;height:6px;border-radius:50%;background:var(--lime);animation:pulse-dot 1.5s infinite"></div>
            AI FORM ACTIVE
          </div>
          <div class="ai-form-tip">Keep chest upright</div>
        </div>
        <div class="form-score">
          <span class="form-score-val">92</span>
          <span class="form-score-label">FORMSCORE</span>
        </div>
      </div>

      <!-- Reps Control -->
      <div class="metric-control" data-anim>
        <div class="metric-label">Target Reps</div>
        <div class="counter-ctrl" data-min="1" data-step="1" data-key="reps">
          <button class="counter-btn counter-minus">−</button>
          <span class="counter-val">${s.reps}</span>
          <button class="counter-btn counter-plus">+</button>
        </div>
      </div>

      <!-- Weight Control -->
      <div class="metric-control" data-anim>
        <div class="metric-label">Resistance (KG)</div>
        <div class="counter-ctrl" data-min="0" data-step="2.5" data-key="weight">
          <button class="counter-btn counter-minus">−</button>
          <span class="counter-val">${s.weight}</span>
          <button class="counter-btn counter-plus">+</button>
        </div>
      </div>

      <!-- Finish Set -->
      <button class="btn-lime-full btn mt-12" onclick="Pages._finishSet(${idx}, ${exercises.length})">
        ✓ FINISH SET
      </button>

      <!-- Previous / Next -->
      <div class="prev-next-card mt-16" data-anim>
        <div class="prev-next-icon">🕐</div>
        <div class="prev-next-info">
          <div class="prev-next-label">Previous Set</div>
          <div class="prev-next-val">${s.weight}kg × ${s.reps} reps</div>
        </div>
        <div class="prev-next-delta">+5kg vs last week</div>
      </div>

      ${next ? `
      <div class="prev-next-card" data-anim>
        <div class="prev-next-icon">⏭</div>
        <div class="prev-next-info">
          <div class="prev-next-label">Up Next</div>
          <div class="prev-next-val">${next.name}</div>
        </div>
      </div>` : `
      <div class="prev-next-card" style="border-color:rgba(200,244,0,0.2)" data-anim>
        <div class="prev-next-icon">🏆</div>
        <div class="prev-next-info">
          <div class="prev-next-label">Final Exercise</div>
          <div class="prev-next-val">Log Workout to finish</div>
        </div>
        <button class="btn btn-lime btn-sm" onclick="Store.logWorkout(); Router.navigate('journal')">LOG IT</button>
      </div>`}

      <div style="height:24px"></div>
    </div>
    `;
  },

  _finishSet(idx, total) {
    if (idx + 1 >= total) {
      UI.toast('Last exercise! Log your workout 💪', 'info');
    } else {
      Store.state.currentExerciseIdx = idx + 1;
      Router.navigate('exercise');
      UI.toast(`Set done! Next: ${EXERCISES[Store.state.location][Store.state.category].exercises[idx+1].name}`, 'success');
    }
  },

  /* ---- NUTRITION ---- */
  nutrition() {
    const s = Store.state;
    const mode = s.dietMode;
    const pPct  = Math.min(100, (s.proteinEaten / s.proteinGoal) * 100);
    const cPct  = Math.min(100, (s.caloriesEaten / s.caloriesGoal) * 100);
    const carbsEaten = 210; const carbsGoal = 250;
    const fatsEaten  = 48;  const fatsGoal  = 65;
    const gap = Math.max(0, s.proteinGoal - s.proteinEaten);

    const modeSupp = {
      veg:    { icon: '🌱', name: 'Plant Protein Shake', desc: "Contains 28g of pea and brown rice protein to bridge your current gap without digestive bloat.", emoji: '🌱' },
      nonveg: { icon: '🥛', name: 'Whey Isolate Shake',  desc: "25g per scoop, fast-absorbing post-workout whey to hit your daily protein target.", emoji: '🥛' },
      hybrid: { icon: '🌱', name: 'Plant Protein Shake', desc: "Optimized for your 'Hybrid' diet path. Contains 28g of pea and brown rice protein.", emoji: '🌱' },
    }[mode];

    const vegFoods = [
      {icon:'🧀',meal:'DINNER',name:'Paneer Tikka Bowl',protein:'32g'},
      {icon:'🫘',meal:'LUNCH',name:'Spicy Tofu Buddha',protein:'24g'},
      {icon:'🥚',meal:'BREAKFAST',name:'Keto Power Plate',protein:'28g'},
      {icon:'🥞',meal:'SNACK',name:'Oat Protein Stacks',protein:'18g'},
    ];
    const nvFoods = [
      {icon:'🐟',meal:'DINNER',name:'Grilled Salmon Bowl',protein:'38g'},
      {icon:'🍗',meal:'LUNCH',name:'Chicken Rice Plate',protein:'42g'},
      {icon:'🥚',meal:'BREAKFAST',name:'Eggs & Avocado Toast',protein:'24g'},
      {icon:'🥩',meal:'SNACK',name:'Lean Beef Strips',protein:'28g'},
    ];
    const foods = mode === 'veg' ? vegFoods : mode === 'nonveg' ? nvFoods : [...vegFoods, ...nvFoods];

    return /* html */`
    <div class="page nutrition-page">
      <div class="flex items-center justify-between mb-20" data-anim>
        <div class="display-md">Diet <span class="lime">Strategy</span></div>
        <div class="chip chip-lime"><span class="dot"></span> ACTIVE: ${mode.toUpperCase()}</div>
      </div>

      <!-- Diet toggle -->
      <div class="diet-toggle" data-anim>
        ${[['veg','🥦 Veg'],['nonveg','🍗 Non-Veg'],['hybrid','⚡ Hybrid']].map(([m,l]) =>
          `<button class="diet-btn ${mode===m?'active':''}" data-mode="${m}">${l}</button>`
        ).join('')}
      </div>

      <!-- Macro Ring -->
      <div class="macro-ring-card" data-anim>
        <div class="macro-ring-wrap">
          <svg class="macro-ring-svg" viewBox="0 0 160 160">
            <circle class="macro-ring-bg" cx="80" cy="80" r="70"/>
            <circle class="macro-ring-fill" id="macro-ring" cx="80" cy="80" r="70"/>
          </svg>
          <div class="macro-ring-center">
            <span class="macro-ring-val">${gap}g</span>
            <span class="macro-ring-sub">Remaining</span>
          </div>
        </div>
        <div class="chip chip-amber mb-12" style="margin:0 auto 12px">⚠️ PROTEIN GAP DETECTED</div>
        <p style="font-size:13px;color:var(--text-2)">You are ${Math.round(pPct)}% towards your muscle synthesis goal for today.</p>
      </div>

      <!-- Energy Intake -->
      <div class="energy-card" data-anim>
        <div>
          <div class="label-caps mb-4">Energy Intake</div>
          <div class="energy-val lime">${s.caloriesEaten.toLocaleString()} <span style="font-size:14px;color:var(--text-3)">KCAL</span></div>
        </div>
        <div class="text-right">
          <div class="label-caps mb-4">Goal</div>
          <div class="energy-goal">${s.caloriesGoal.toLocaleString()}</div>
        </div>
      </div>

      <!-- Macro Bars -->
      <div class="card" style="padding:20px;margin-bottom:16px" data-anim>
        ${[
          ['Carbohydrates', carbsEaten, carbsGoal, 'progress-fill-lime'],
          ['Protein',       s.proteinEaten, s.proteinGoal,   'progress-fill-cyan'],
          ['Fats',          fatsEaten,  fatsGoal,    'progress-fill-amber'],
        ].map(([name,val,goal,cls]) => `
          <div class="macro-bar-item">
            <span class="macro-bar-name">${name}</span>
            <div class="macro-bar-track-wrap">
              <div class="progress-track">
                <div class="progress-fill ${cls}" style="width:${Math.min(100,(val/goal)*100)}%"></div>
              </div>
            </div>
            <span class="macro-bar-vals">${val}G / ${goal}G</span>
          </div>
        `).join('')}
      </div>

      <!-- Supplement Recommend -->
      <div class="supp-recommend" data-anim>
        <div class="supp-rec-img">${modeSupp.emoji}</div>
        <div class="supp-rec-body">
          <div class="chip chip-lime mb-8">⊙ Recommended Supplement</div>
          <div class="display-sm mb-8">${modeSupp.name.toUpperCase()}</div>
          <p style="font-size:13px;color:var(--text-2);margin-bottom:16px">${modeSupp.desc}</p>
          <div class="flex gap-8">
            <button class="btn btn-lime flex-1" onclick="Router.navigate('store-supplements')">🛒 ORDER NOW</button>
            <button class="btn btn-ghost" onclick="UI.toast('Recipe coming soon!','info')">VIEW RECIPE</button>
          </div>
        </div>
      </div>

      <!-- Meals -->
      <div data-anim>
        <div class="section-label mb-16"><span class="section-label-text">Smart Meal Suggestions</span></div>
        <div class="food-grid-2">
          ${foods.slice(0,4).map(f => `
            <div class="food-tile" onclick="Store.state.proteinEaten+=parseInt('${f.protein}'); Store.persistAll(); Router.navigate('nutrition'); UI.toast('+${f.protein} protein logged 💪','success')">
              <div class="food-tile-img">${f.icon}</div>
              <div class="food-tile-meal">${f.meal}</div>
              <div class="food-tile-name">${f.name}</div>
              <div class="food-tile-protein">${f.protein} Protein</div>
              <div class="food-tile-add">+</div>
            </div>
          `).join('')}
        </div>
      </div>

      <div style="height:24px"></div>
    </div>
    `;
  },

  /* ---- STORE ---- */
  store(tab) {
    tab = tab || Store.state.storeTab;
    Store.state.storeTab = tab;
    const mode = Store.state.dietMode;

    let products = PRODUCTS[tab === 'supplements' ? 'supplements' : tab === 'accessories' ? 'accessories' : 'equipment'];
    if (tab === 'supplements') {
      products = products.filter(p => !p.dietMode || p.dietMode.includes(mode));
    }

    const badgeCls = b => {
      if (!b) return '';
      b = b.toLowerCase();
      if (b.includes('veg') || b.includes('plant')) return 'badge-veg';
      if (b.includes('best')) return 'badge-best';
      if (b.includes('elite') || b.includes('top')) return 'badge-elite';
      if (b.includes('kinetic')) return 'badge-kinetic';
      if (b.includes('hot') || b.includes('deal')) return 'badge-hot';
      return 'badge-best';
    };

    return /* html */`
    <div class="page store-page">

      <!-- Hero banner -->
      <div class="store-hero-banner" data-anim>
        <div class="chip chip-lime mb-12">
          <span class="dot"></span>
          ${tab === 'supplements' ? '💊 SUPPLEMENTS STORE' : tab === 'accessories' ? '🎽 ACCESSORIES STORE' : '🏋️ HOME WORKOUT MODE ACTIVE'}
        </div>
        <div class="display-md mb-8">PRECISION<br>GEAR</div>
        <p style="font-size:13px;color:var(--text-2)">Engineered for your sanctuary. Professional-grade equipment tuned for home intensity.</p>
        ${tab === 'supplements' ? `<div class="chip chip-cyan mt-12"><span class="dot"></span> FILTERED FOR ${mode.toUpperCase()} DIET</div>` : ''}
      </div>

      <!-- Tabs -->
      <div class="store-tabs" data-anim>
        <button class="store-tab ${tab==='equipment'?'active':''}" onclick="Pages.store('equipment'); Renderer.render('store')">⚙️ Equipment</button>
        <button class="store-tab ${tab==='accessories'?'active':''}" onclick="Pages.store('accessories'); Renderer.render('store')">🎽 Accessories</button>
        <button class="store-tab ${tab==='supplements'?'active':''}" onclick="Pages.store('supplements'); Renderer.render('store')">💊 Supplements</button>
      </div>

      <!-- Section label -->
      <div class="section-label mb-16" data-anim>
        <span class="section-label-text">
          ${tab === 'supplements' ? 'Performance Boosters' : tab === 'accessories' ? 'Elite Performance' : 'Premium Gear'}
        </span>
        ${tab === 'supplements' ? `<span style="margin-left:auto;font-size:11px;color:var(--text-3)">SORT BY: POWER ▾</span>` : ''}
      </div>

      <!-- Products -->
      <div class="grid-auto" style="gap:14px">
        ${products.map(p => `
          <div class="product-card-v2" data-anim>
            <div class="product-img-v2">
              <div class="product-img-v2-bg">${p.image}</div>
              <span style="font-size:56px;position:relative;z-index:1">${p.image}</span>
              ${p.badge ? `<div class="product-badge-v2 ${badgeCls(p.badge)}">${p.badge}</div>` : ''}
            </div>
            <div class="product-body-v2">
              <div class="product-tag-v2">${p.tag}</div>
              <div class="product-name-v2">${p.name}</div>
              <div class="product-desc-v2">${p.description}</div>
              <div class="product-rating-v2">
                <span class="stars-v2">${UI.stars(p.rating)}</span>
                <span>${p.rating} (${p.reviews.toLocaleString()})</span>
              </div>
              <div class="product-footer-v2">
                <div class="product-price-v2">
                  <span class="price-main">${UI.fmt(p.price)}</span>
                  <span class="price-orig">${UI.fmt(p.originalPrice)}</span>
                </div>
                <button class="add-cart-v2" onclick='Store.addToCart(${JSON.stringify(p).replace(/'/g,"&#39;")})'>+</button>
              </div>
            </div>
          </div>
        `).join('')}
      </div>

      <div style="height:24px"></div>
    </div>
    `;
  },

  /* ---- CART ---- */
  cart() {
    const cart = Store.state.cart;
    const subtotal = Store.cartTotal();
    const shipping = subtotal > 5000 ? 0 : 99;
    const total = subtotal + shipping;

    return /* html */`
    <div class="page cart-page">
      <div class="page-hdr" data-anim>
        <button class="back-btn-v2" onclick="history.back()">←</button>
        <div>
          <div class="page-hdr-title">Your Cart</div>
          <div class="page-hdr-sub">${cart.length} item${cart.length !== 1 ? 's' : ''}</div>
        </div>
      </div>

      ${cart.length === 0 ? `
        <div class="empty-state">
          <div class="empty-icon">🛒</div>
          <div class="empty-title">Cart is Empty</div>
          <div class="empty-sub">Add gear or supplements to get started.</div>
          <button class="btn btn-lime" onclick="Router.navigate('store')">Browse Store</button>
        </div>
      ` : `
        ${cart.map(item => `
          <div class="cart-item-v2" data-anim>
            <div class="cart-item-img">${item.image}</div>
            <div class="cart-item-info">
              <div class="cart-item-name">${item.name}</div>
              <div class="cart-item-price">${UI.fmt(item.price)} each</div>
            </div>
            <div class="qty-ctrl">
              <button class="qty-btn" onclick="Store.updateQty('${item.id}',-1); Renderer.render('cart')">−</button>
              <span class="qty-val">${item.qty}</span>
              <button class="qty-btn" onclick="Store.updateQty('${item.id}',1); Renderer.render('cart')">+</button>
            </div>
            <div class="text-right" style="min-width:70px">
              <div style="font-family:var(--font-display);font-size:18px">${UI.fmt(item.price * item.qty)}</div>
              <button onclick="Store.removeFromCart('${item.id}'); Renderer.render('cart')" style="background:none;border:none;color:var(--red);font-size:11px;cursor:pointer;font-family:var(--font-body);margin-top:3px">Remove</button>
            </div>
          </div>
        `).join('')}

        <div class="cart-summary-v2" data-anim>
          <div class="cart-sum-row"><span>Subtotal</span><span>${UI.fmt(subtotal)}</span></div>
          <div class="cart-sum-row"><span>Shipping</span><span>${shipping===0?'<span style="color:var(--green)">FREE</span>':'₹'+shipping}</span></div>
          ${shipping>0?`<div style="font-size:12px;color:var(--text-3);margin-bottom:8px">Add ${UI.fmt(5000-subtotal)} more for free shipping</div>`:''}
          <div class="cart-sum-row total">
            <span>Total</span>
            <span class="cart-total-amount">${UI.fmt(total)}</span>
          </div>
          <button class="btn-lime-full btn mt-20" onclick="UI.toast('Order placed! Your gear is on its way 📦','success'); Store.set('cart',[])">
            ✓ CHECKOUT — ${UI.fmt(total)}
          </button>
        </div>
      `}

      <div style="height:24px"></div>
    </div>
    `;
  },

  /* ---- RECOVERY / ANALYSIS ---- */
  recovery() {
    const s = Store.state;
    const muscles = ['Chest','Back','Shoulders','Biceps','Triceps','Quads','Hamstrings','Glutes','Core','Calves'];
    const timeline = [
      { icon:'🏋️', name:'HEAVY LEG DAY', sub:`Yesterday · 14:30`, delta:'+82% Load', deltaColor:'var(--red)', muscle:'Quads / Glutes' },
      { icon:'🧘', name:'FOAM ROLLING SESSION', sub:`Today · 07:00`, delta:'-15% Soreness', deltaColor:'var(--green)', muscle:'Lower Back' },
    ];

    return /* html */`
    <div class="page recovery-analysis">
      <div data-anim style="margin-bottom:16px">
        <div class="chip chip-lime mb-12"><span class="dot"></span> Body Intelligence V2.0</div>
        <div class="display-lg">Recovery <span class="lime">Analysis</span></div>
        <p class="muted mt-8" style="font-size:13px">Map your muscle fatigue to optimize today's training intensity and prevent overtraining.</p>
      </div>

      <!-- Soreness Map Interactive -->
      <div class="card" style="padding:20px;margin-bottom:16px" data-anim>
        <button class="btn btn-ghost btn-sm mb-16 w-full">👆 TAP TO REPORT SORENESS</button>
        <div class="grid-3" style="gap:8px;margin-bottom:16px">
          ${muscles.map(m => {
            const isSore = s.soreness.includes(m);
            const clr = isSore ? 'var(--red)' : 'var(--text-3)';
            return `<div class="soreness-map-btn" data-muscle="${m}" style="
              background:var(--bg-surface);border:1px solid ${isSore?'rgba(255,59,92,0.3)':'var(--border)'};
              border-radius:var(--r-sm);padding:8px 6px;text-align:center;cursor:pointer;transition:all 0.2s;
              font-size:12px;font-weight:600;color:${clr}
            ">${m}</div>`;
          }).join('')}
        </div>
        <div class="flex gap-12" style="flex-wrap:wrap">
          <div style="display:flex;align-items:center;gap:6px"><span style="width:8px;height:8px;background:var(--red);border-radius:50%;display:inline-block"></span><span style="font-size:11px;color:var(--text-3)">Critical Fatigue</span></div>
          <div style="display:flex;align-items:center;gap:6px"><span style="width:8px;height:8px;background:var(--amber);border-radius:50%;display:inline-block"></span><span style="font-size:11px;color:var(--text-3)">Mild Strain</span></div>
          <div style="display:flex;align-items:center;gap:6px"><span style="width:8px;height:8px;background:var(--text-3);border-radius:50%;display:inline-block"></span><span style="font-size:11px;color:var(--text-3)">Optimal Recovery</span></div>
        </div>
      </div>

      <!-- Readiness Ring -->
      <div class="readiness-ring-card" data-anim>
        <div class="readiness-ring-wrap">
          <svg class="readiness-ring-svg" viewBox="0 0 180 180">
            <circle class="readiness-ring-bg" cx="90" cy="90" r="80"/>
            <circle class="readiness-ring-fill" id="readiness-ring" cx="90" cy="90" r="80"/>
          </svg>
          <div class="readiness-center">
            <div class="readiness-pct">${s.readiness}%</div>
            <div class="readiness-label">Readiness</div>
          </div>
        </div>
        <div class="display-sm mb-8">BODY INTEGRITY</div>
        <p class="muted" style="font-size:13px">Central nervous system stable. Muscular fatigue localized to posterior chain.</p>
        <div class="grid-2 mt-16" style="gap:10px">
          <div class="card-surface" style="padding:14px">
            <div class="label-caps mb-4">HRV</div>
            <div style="font-family:var(--font-display);font-size:24px;font-weight:800">${s.hrv} <span style="font-size:13px;color:var(--text-3)">ms</span></div>
          </div>
          <div class="card-surface" style="padding:14px">
            <div class="label-caps mb-4">Sleep</div>
            <div style="font-family:var(--font-display);font-size:24px;font-weight:800">${s.sleepHrs} <span style="font-size:13px;color:var(--text-3)">hrs</span></div>
          </div>
        </div>
      </div>

      <!-- Training Pivot -->
      <div class="pivot-card" data-anim>
        <div class="pivot-header">
          <span class="pivot-icon">✦</span>
          <span class="pivot-title-label">Training Pivot</span>
        </div>
        <div class="pivot-heading">Switch to Upper Body<br>Calisthenics today</div>
        <p class="pivot-body">High soreness detected in lower posterior chain. Avoid heavy deadlifts. Technical high-rep upper body work is recommended to maintain metabolic flow.</p>
        <button class="btn-lime-full btn" onclick="Store.state.category='Calisthenics'; Router.navigate('training')">ADJUST PLAN</button>
      </div>

      <!-- Strain Timeline -->
      <div class="card" style="padding:20px" data-anim>
        <div class="section-label mb-16"><span class="section-label-text">Strain Timeline</span></div>
        ${timeline.map(t => `
          <div class="strain-entry">
            <div class="strain-icon">${t.icon}</div>
            <div class="strain-info">
              <div class="strain-name">${t.name}</div>
              <div class="strain-sub">${t.sub}</div>
            </div>
            <div class="text-right">
              <div class="strain-delta" style="color:${t.deltaColor}">${t.delta}</div>
              <div class="strain-muscle">${t.muscle}</div>
            </div>
          </div>
        `).join('')}
      </div>

      <div style="height:24px"></div>
    </div>
    `;
  },

  /* ---- JOURNAL / PROGRESS ---- */
  journal() {
    const s = Store.state;
    const totalCal = s.log.reduce((sum,e) => sum+e.calories, 0);
    const bars = [40,55,70,35,85,60,100].map((h, i) => ({ h, active: i === 6 }));

    return /* html */`
    <div class="page journal-page">
      <div data-anim style="margin-bottom:20px">
        <div class="display-lg">TRANSFORMATION<br><span class="lime">JOURNAL</span></div>
        <p class="muted mt-8" style="font-size:13px">Capture your evolution. Review biometrics, manage your visual history, and generate shareable performance cards.</p>
      </div>

      <!-- Performance Snapshot -->
      <div class="perf-snapshot" data-anim>
        <div class="perf-snapshot-header">
          <span class="perf-snap-label">▶ PERFORMANCE SNAPSHOT</span>
          <span class="phase-label">PHASE 04: OBSIDIAN PROTOCOL</span>
        </div>
        <div class="snapshot-compare">
          <div class="snap-day">
            <div class="snap-day-label">Day 01</div>
            <div class="snap-avatar">👤</div>
            <div class="snap-stats">
              <div class="snap-stat-row"><span class="snap-stat-label">Weight</span><span class="snap-stat-val">88.0kg</span></div>
              <div class="snap-stat-row"><span class="snap-stat-label">Max Bench</span><span class="snap-stat-val">100kg</span></div>
              <div class="snap-stat-row"><span class="snap-stat-label">Body Fat</span><span class="snap-stat-val">16.2%</span></div>
            </div>
          </div>
          <div class="snap-day">
            <div class="snap-day-label">Day 90</div>
            <div class="snap-avatar" style="border-color:rgba(200,244,0,0.3);background:rgba(200,244,0,0.05)">💪</div>
            <div class="snap-stats">
              <div class="snap-stat-row"><span class="snap-stat-label">Weight</span><span class="snap-stat-val lime">82.4kg</span></div>
              <div class="snap-stat-row"><span class="snap-stat-label">Max Bench</span><span class="snap-stat-val lime">145kg</span></div>
              <div class="snap-stat-row"><span class="snap-stat-label">Body Fat</span><span class="snap-stat-val lime">9.2%</span></div>
            </div>
          </div>
        </div>
        <div style="padding:0 16px 16px;display:flex;gap:10px">
          <button class="btn btn-lime flex-1" onclick="UI.toast('Stat card saved! 📸','success')">↗ SHARE TO INSTAGRAM</button>
          <button class="btn btn-ghost" onclick="UI.toast('Downloading HD card...','info')">⬇ HD CARD</button>
        </div>
      </div>

      <!-- Stats row -->
      <div class="grid-2 mb-16" data-anim>
        <div class="stat-pill">
          <div class="stat-pill-label">Streak</div>
          <div class="stat-pill-value lime">${s.streak} 🔥</div>
          <div class="stat-pill-sub">Day streak</div>
        </div>
        <div class="stat-pill">
          <div class="stat-pill-label">Total Burned</div>
          <div class="stat-pill-value" style="color:var(--amber)">${totalCal + s.caloriesBurned}</div>
          <div class="stat-pill-sub">kcal all time</div>
        </div>
        <div class="stat-pill">
          <div class="stat-pill-label">Sessions</div>
          <div class="stat-pill-value" style="color:var(--cyan)">${s.log.length}</div>
          <div class="stat-pill-sub">Logged</div>
        </div>
        <div class="stat-pill">
          <div class="stat-pill-label">Resting HR</div>
          <div class="stat-pill-value" style="color:var(--red)">54</div>
          <div class="stat-pill-sub">BPM</div>
        </div>
      </div>

      <!-- Kinetic Flow Chart -->
      <div class="kinetic-chart" data-anim>
        <div class="flex items-center justify-between">
          <div class="section-label" style="margin-bottom:0"><span class="section-label-text">Kinetic Flow Rate</span></div>
          <span class="lime" style="font-size:13px;font-weight:700">↗ 12.4% v. last month</span>
        </div>
        <div class="chart-bars" id="flow-chart">
          ${bars.map((b,i) => `<div class="chart-bar ${b.active?'active':''}" style="height:${b.h}%"></div>`).join('')}
        </div>
        <div class="flex items-center justify-between">
          <span style="font-family:var(--font-display);font-size:28px;font-weight:900;">12.4%</span>
          <span class="chip chip-lime">ELITE BRACKET</span>
        </div>
      </div>

      <!-- Entry History -->
      <div data-anim>
        <div class="flex items-center justify-between mb-16">
          <div class="section-label" style="margin-bottom:0"><span class="section-label-text">Entry History</span></div>
          <button class="btn btn-ghost btn-sm">VIEW ALL</button>
        </div>

        ${s.log.length === 0 ? `
          <div class="empty-state" style="padding:40px 20px">
            <div class="empty-icon">📋</div>
            <div class="empty-title">No Sessions Yet</div>
            <div class="empty-sub">Start a workout to begin tracking.</div>
            <button class="btn btn-lime" onclick="Router.navigate('training')">Start First Workout</button>
          </div>
        ` : s.log.map(e => `
          <div class="log-entry-v2">
            <div class="log-entry-avatar">
              ${{ gym:'🏋️', home:'🏠', park:'🌳' }[e.location] || '💪'}
            </div>
            <div class="log-entry-info">
              <div class="log-entry-title">${e.category}</div>
              <div class="log-entry-sub">${UI.fmtDate(e.date)} · ${e.location} · ${e.duration} min</div>
            </div>
            <div class="log-entry-stat">
              <div class="log-entry-cal">${e.calories}</div>
              <div class="log-entry-date">kcal</div>
            </div>
          </div>
        `).join('')}
      </div>

      <div style="height:24px"></div>
    </div>
    `;
  },
};

window.Pages = Pages;
