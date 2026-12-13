(() => {
  'use strict';

  const STORAGE_KEY = 'meu-cantinho-bernardo-v1';
  const DAY_NAMES = ['Domingo', 'Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta', 'Sábado'];
  const DAY_SHORT = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];
  const QUOTES = [
    'Um passo de cada vez já é progresso.',
    'Você não precisa dar conta de tudo hoje.',
    'Cuidar de você também é produtividade.',
    'O básico bem feito já é muita coisa.',
    'Seja gentil com você no caminho.',
    'Pequenas rotinas constroem dias leves.',
    'Descansar também faz parte do plano.'
  ];

  const DEFAULT_CARE = [
    { id: uid(), icon: '💧', text: 'Beber água', done: false },
    { id: uid(), icon: '🧴', text: 'Skincare', done: false },
    { id: uid(), icon: '💊', text: 'Vitaminas / remédios', done: false },
    { id: uid(), icon: '🥗', text: 'Comer bem', done: false },
    { id: uid(), icon: '🏃', text: 'Mexer o corpo', done: false },
    { id: uid(), icon: '🌙', text: 'Dormir bem', done: false },
    { id: uid(), icon: '🧘', text: 'Um momento pra mim', done: false }
  ];

  const TRAIN_GOAL = 3;
  const TRAIN_LEVEL_XP = 100;
  const TRAIN_BADGES = [
    { id: 'first', title: 'Primeiro treino', desc: '1 sessão registrada' },
    { id: 'ten', title: 'Dez treinos', desc: '10 sessões no total' },
    { id: 'streak3', title: 'Três dias seguidos', desc: 'Sequência de 3 dias' },
    { id: 'week3', title: 'Semana em dia', desc: '3 treinos na semana' },
    { id: 'level5', title: 'Nível 5', desc: 'Alcance o nível 5' },
    { id: 'variety', title: 'Variedade', desc: '3 modalidades diferentes' }
  ];
  const DEFAULT_AREAS = [
    { id: 'estudos', name: 'Estudos', parts: [
      { id: 'est-revisar', text: 'Revisar conteúdo', type: 'check' },
      { id: 'est-flashcards', text: 'Fazer flashcards', type: 'check' },
      { id: 'est-ler', text: 'Ler material', type: 'check' },
      { id: 'est-aula', text: 'Assistir aula', type: 'check' }
    ]},
    { id: 'trabalho', name: 'Trabalho', parts: [
      { id: 'tra-demandas', text: 'Fechar demandas do escritório', type: 'check' },
      { id: 'tra-futsal', text: 'Preparar treino do futsal', type: 'check' },
      { id: 'tra-registro', text: 'Registrar relatório/presença', type: 'check' }
    ]},
    { id: 'corpo', name: 'Corpo', parts: [
      { id: 'cor-treino', text: 'Treinar 3x', type: 'training', target: 3 },
      { id: 'cor-alimentacao', text: 'Alimentação saudável', type: 'nutrition', target: 5 },
      { id: 'cor-sono', text: 'Dormir 7h+', type: 'check' },
      { id: 'cor-mobilidade', text: 'Alongar / mobilidade', type: 'check' }
    ]},
    { id: 'financas', name: 'Finanças', parts: [
      { id: 'fin-gastos', text: 'Registrar gastos', type: 'check' },
      { id: 'fin-orcamento', text: 'Revisar orçamento', type: 'check' },
      { id: 'fin-impulso', text: 'Evitar gasto por impulso', type: 'check' }
    ]},
    { id: 'familia', name: 'Família', parts: [
      { id: 'fam-mavie', text: 'Tempo com Mavie', type: 'check' },
      { id: 'fam-conversa', text: 'Conversa com família', type: 'check' },
      { id: 'fam-casa', text: 'Ajudar em casa', type: 'check' }
    ]},
    { id: 'mente', name: 'Mente', parts: [
      { id: 'men-tela', text: 'Pausa sem tela', type: 'check' },
      { id: 'men-escrita', text: 'Escrita / journaling', type: 'check' },
      { id: 'men-leitura', text: 'Leitura prazerosa', type: 'check' },
      { id: 'men-respirar', text: 'Respirar / meditar', type: 'check' }
    ]}
  ];
  const DEFAULT_MEALS = ['Café', 'Almoço', 'Janta'];

  function uid() { return Date.now().toString(36) + Math.random().toString(36).slice(2, 7); }
  function todayKey() {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
  }
  function weekStartKey() {
    const d = new Date();
    const day = d.getDay();
    const diff = (day === 0 ? -6 : 1) - day; // Monday start
    d.setDate(d.getDate() + diff);
    return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
  }
  function dateForWeekIndex(idx) { // 0=Seg ... 6=Dom
    const [y,m,dd] = weekStartKey().split('-').map(Number);
    const d = new Date(y, m-1, dd + idx);
    return d;
  }
  function esc(s) { return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;'); }

  function load() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return null;
      return JSON.parse(raw);
    } catch { return null; }
  }
  function save() { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); }

  function cloneDefaultAreas() {
    return DEFAULT_AREAS.map(a => ({ id: a.id, name: a.name, parts: a.parts.map(p => ({...p})) }));
  }
  function normalizePart(part, fallback) {
    const source = part || {};
    const def = fallback || {};
    const type = ['check','training','nutrition'].includes(source.type) ? source.type : (def.type || 'check');
    const out = {
      id: source.id || def.id || uid(),
      text: String(source.text || def.text || 'Parte'),
      type
    };
    if (type === 'check') out.done = !!source.done;
    if (type === 'training') out.target = Math.max(1, Number(source.target) || Number(def.target) || 3);
    if (type === 'nutrition') out.target = Math.max(1, Number(source.target) || Number(def.target) || 5);
    return out;
  }
  function normalizeAreas(raw) {
    const list = Array.isArray(raw) ? raw : [];
    return DEFAULT_AREAS.map((def, i) => {
      const old = list.find(a => a && a.id === def.id) || list[i] || {};
      const parts = Array.isArray(old.parts) && old.parts.length
        ? old.parts.map((p, j) => normalizePart(p, def.parts[j]))
        : def.parts.map(p => ({...p}));
      def.parts.filter(p => p.type !== 'check').forEach(auto => {
        if (!parts.some(p => p.type === auto.type)) parts.push({...auto});
      });
      return {
        id: def.id,
        name: old.name || def.name,
        parts,
        legacyValue: Number.isFinite(Number(old.value)) ? Number(old.value) : undefined
      };
    });
  }
  function ensureAreaWeek(doReset) {
    const ws = weekStartKey();
    if (state.life.week === ws) return false;
    state.life.week = ws;
    if (doReset !== false) {
      state.life.areas.forEach(area => area.parts.forEach(part => {
        if (part.type === 'check') part.done = false;
      }));
    }
    return true;
  }
  function todayMeals() {
    const meals = state.nutrition.byDate[todayKey()];
    return Array.isArray(meals) && meals.length === 3 ? meals : [false, false, false];
  }
  function toggleMeal(index) {
    const key = todayKey();
    const meals = todayMeals().slice();
    meals[index] = !meals[index];
    state.nutrition.byDate[key] = meals;
    save();
  }
  function nutritionWeekDays() {
    const start = weekStartKey();
    const today = todayKey();
    let count = 0;
    Object.keys(state.nutrition.byDate || {}).forEach(date => {
      if (date < start || date > today) return;
      const meals = state.nutrition.byDate[date];
      if (Array.isArray(meals) && meals.filter(Boolean).length >= 2) count++;
    });
    return count;
  }
  function areaPartProgress(part) {
    if (!part) return 0;
    if (part.type === 'training') return Math.min(trainWeekCount() / (Number(part.target) || 3), 1);
    if (part.type === 'nutrition') return Math.min(nutritionWeekDays() / (Number(part.target) || 5), 1);
    return part.done ? 1 : 0;
  }
  function areaScore(area) {
    if (!area || !Array.isArray(area.parts) || !area.parts.length) return 0;
    const sum = area.parts.reduce((total, part) => total + areaPartProgress(part), 0);
    return Math.round((sum / area.parts.length) * 100) / 10;
  }
  function overallAreaScore() {
    const areas = state.life.areas || [];
    if (!areas.length) return 0;
    return Math.round((areas.reduce((sum, area) => sum + areaScore(area), 0) / areas.length) * 10) / 10;
  }

  function freshState() {
    return {
      version: 4,
      today: { date: todayKey(), items: [
        { id: uid(), text: 'Definir minhas 3 prioridades', done: false },
        { id: uid(), text: 'Beber água ao longo do dia', done: false }
      ]},
      water: { date: todayKey(), cups: 0 },
      week: { start: weekStartKey(), selected: (new Date().getDay() === 0 ? 6 : new Date().getDay() - 1), days: Array.from({length:7}, () => []) },
      care: { date: todayKey(), items: DEFAULT_CARE.map(x => ({...x, id: uid()})), cycles: 0, lastCycleDate: null },
      training: { sessions: [], badges: [] },
      life: { week: weekStartKey(), selected: 'estudos', areas: cloneDefaultAreas(), updated: null },
      nutrition: { byDate: {} },
      notes: '',
      energy: { date: todayKey(), level: 'media' },
      calendar: { month: todayKey().slice(0,7), selected: todayKey(), byDate: {} },
      suggestions: [],
      ui: { showAllTasks: false, lastVisit: todayKey() }
    };
  }

  let state = load() || freshState();
  migrate();

  function migrate() {
    if (state.version !== 4) state.version = 4;
    // reset daily items if day changed
    if (state.today.date !== todayKey()) {
      state.today = { date: todayKey(), items: state.today.items.map(i => ({...i, done: false})) };
    }
    if (state.water.date !== todayKey()) {
      state.water = { date: todayKey(), cups: 0 };
    }
    if (state.care.date !== todayKey()) {
      state.care.date = todayKey();
      state.care.items = state.care.items.map(i => ({...i, done: false}));
    }
    // reset week if new week
    const ws = weekStartKey();
    if (state.week.start !== ws) {
      state.week.start = ws;
      state.week.days = Array.from({length:7}, () => []);
      state.week.selected = (new Date().getDay() === 0 ? 6 : new Date().getDay() - 1);
    }
    // ensure structure
    if (!Array.isArray(state.today.items)) state.today.items = [];
    if (!Array.isArray(state.week.days) || state.week.days.length !== 7) state.week.days = Array.from({length:7},()=>[]);
    if (!Array.isArray(state.care.items)) state.care.items = DEFAULT_CARE.map(x => ({...x, id: uid()}));
    if (typeof state.care.cycles !== 'number') state.care.cycles = 0;
    if (typeof state.notes !== 'string') state.notes = '';
    if (!state.energy || state.energy.date !== todayKey()) state.energy = { date: todayKey(), level: (state.energy && state.energy.level) || 'media' };
    if (!['baixa','media','alta'].includes(state.energy.level)) state.energy.level = 'media';
    if (!state.ui) state.ui = { showAllTasks: false, lastVisit: todayKey() };
    if (typeof state.ui.showAllTasks !== 'boolean') state.ui.showAllTasks = false;
    if (!state.calendar || typeof state.calendar !== 'object') state.calendar = { month: todayKey().slice(0,7), selected: todayKey(), byDate: {} };
    if (!state.calendar.byDate || typeof state.calendar.byDate !== 'object') state.calendar.byDate = {};
    if (typeof state.calendar.month !== 'string' || !/^\d{4}-\d{2}$/.test(state.calendar.month)) state.calendar.month = todayKey().slice(0,7);
    if (typeof state.calendar.selected !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(state.calendar.selected)) state.calendar.selected = todayKey();
    if (!Array.isArray(state.suggestions)) state.suggestions = [];
    if (!state.training || typeof state.training !== 'object') state.training = { sessions: [], badges: [] };
    if (!Array.isArray(state.training.sessions)) state.training.sessions = [];
    if (!Array.isArray(state.training.badges)) state.training.badges = [];
    if (!state.life || typeof state.life !== 'object') {
      state.life = { week: weekStartKey(), selected: 'estudos', areas: cloneDefaultAreas(), updated: null };
    }
    if (typeof state.life.week !== 'string') state.life.week = weekStartKey();
    state.life.areas = normalizeAreas(state.life.areas);
    if (!DEFAULT_AREAS.some(a => a.id === state.life.selected)) state.life.selected = 'estudos';
    if (typeof state.life.updated !== 'string') state.life.updated = null;
    if (!state.nutrition || typeof state.nutrition !== 'object') state.nutrition = { byDate: {} };
    if (!state.nutrition.byDate || typeof state.nutrition.byDate !== 'object') state.nutrition.byDate = {};
    ensureAreaWeek(true);
    ensureRotationState();
    save();
  }

  function ensureRotationState() {
    if (!state.rotation) {
      state.rotation = { date: null, currentPath: '', log: [], read: [] };
    }
    if (!Array.isArray(state.rotation.log)) state.rotation.log = [];
    if (!Array.isArray(state.rotation.read)) state.rotation.read = [];
  }

  // --- Tabs ---
  const tabs = Array.from(document.querySelectorAll('.tab'));
  const panels = Array.from(document.querySelectorAll('.panel'));
  const sidebarEl = document.getElementById('sidebar');
  const drawerOverlay = document.getElementById('drawerOverlay');
  const menuBtn = document.getElementById('menuBtn');

  function mobileNav() {
    try { return window.matchMedia('(max-width: 900px)').matches; } catch { return false; }
  }
  function syncDrawerA11y(open) {
    if (!sidebarEl) return;
    sidebarEl.setAttribute('aria-hidden', mobileNav() && !open ? 'true' : 'false');
    if (menuBtn) menuBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
  }
  function openDrawer() {
    document.body.classList.add('drawer-open');
    syncDrawerA11y(true);
  }
  function closeDrawer() {
    document.body.classList.remove('drawer-open');
    syncDrawerA11y(false);
  }
  function toggleDrawer() {
    if (document.body.classList.contains('drawer-open')) closeDrawer(); else openDrawer();
  }
  function syncMobileSection(label) {
    const el = document.getElementById('mobileSection');
    if (el && label) el.textContent = label.trim();
  }
  if (menuBtn) menuBtn.addEventListener('click', toggleDrawer);
  if (drawerOverlay) drawerOverlay.addEventListener('click', closeDrawer);
  const mobileSettingsBtn = document.getElementById('mobileSettingsBtn');
  if (mobileSettingsBtn) mobileSettingsBtn.addEventListener('click', () => { closeDrawer(); openSettings(); });
  window.addEventListener('resize', () => {
    if (!mobileNav()) closeDrawer();
    else syncDrawerA11y(document.body.classList.contains('drawer-open'));
  });
  syncDrawerA11y(false);

  const sideNav = document.querySelector('.side-nav');
  if (sideNav) sideNav.setAttribute('role', 'tablist');
  function selectTab(target, options = {}) {
    const nextTab = tabs.find(t => t.dataset.tab === target);
    tabs.forEach(t => {
      const on = t.dataset.tab === target;
      t.classList.toggle('active', on);
      t.setAttribute('aria-selected', on ? 'true' : 'false');
      t.tabIndex = on ? 0 : -1;
      if (on) t.setAttribute('aria-current', 'page'); else t.removeAttribute('aria-current');
    });
    const outgoing = panels.find(p => p.classList.contains('active') && !p.hidden);
    panels.forEach(p => {
      const on = p.id === 'panel-' + target;
      p.classList.toggle('active', on);
    });
    const incoming = document.getElementById('panel-' + target);
    if (outgoing) {
      outgoing.classList.add('panel-exit');
      outgoing.addEventListener('transitionend', function hideOutgoing() {
        outgoing.hidden = true;
        outgoing.classList.remove('panel-exit');
        outgoing.removeEventListener('transitionend', hideOutgoing);
      }, { once: true });
    }
    if (incoming) {
      incoming.hidden = false;
      incoming.classList.add('panel-enter');
      requestAnimationFrame(() => {
        incoming.classList.add('panel-enter-done');
        incoming.addEventListener('animationend', function endEnter() {
          incoming.classList.remove('panel-enter', 'panel-enter-done');
          incoming.removeEventListener('animationend', endEnter);
        }, { once: true });
      });
    }
    syncMobileSection(nextTab?.querySelector('.tab-label')?.textContent || target);
    if (options.closeDrawer !== false) closeDrawer();
    if (options.focus && nextTab) nextTab.focus();
    if (target === 'dashboard') renderDashboard();
    if (target === 'areas') renderAreas();
    if (target === 'spotify') renderSpotify();
    if (target === 'rotacao') renderRotation();
  }
  tabs.forEach(tab => {
    tab.setAttribute('role', 'tab');
    tab.id = 'tab-' + tab.dataset.tab;
    tab.setAttribute('aria-controls', 'panel-' + tab.dataset.tab);
    tab.tabIndex = tab.classList.contains('active') ? 0 : -1;
    if (tab.classList.contains('active')) tab.setAttribute('aria-current', 'page');
    tab.addEventListener('click', () => selectTab(tab.dataset.tab));
    tab.addEventListener('keydown', (event) => {
      const keys = ['ArrowDown', 'ArrowUp', 'ArrowRight', 'ArrowLeft', 'Home', 'End'];
      if (!keys.includes(event.key)) return;
      event.preventDefault();
      const visible = tabs.filter(t => t.style.display !== 'none');
      const list = visible.length ? visible : tabs;
      const index = list.indexOf(tab);
      let next = index;
      if (event.key === 'ArrowDown' || event.key === 'ArrowRight') next = (index + 1) % list.length;
      if (event.key === 'ArrowUp' || event.key === 'ArrowLeft') next = (index - 1 + list.length) % list.length;
      if (event.key === 'Home') next = 0;
      if (event.key === 'End') next = list.length - 1;
      selectTab(list[next].dataset.tab, { focus: true });
    });
  });
  panels.forEach(p => {
    p.setAttribute('role', 'tabpanel');
    p.setAttribute('aria-labelledby', 'tab-' + p.id.replace('panel-', ''));
    p.tabIndex = 0;
    p.hidden = !p.classList.contains('active');
  });
  syncMobileSection(tabs.find(t => t.classList.contains('active'))?.querySelector('.tab-label')?.textContent || 'Dashboard');

  document.querySelectorAll('[data-goto]').forEach(btn => {
    btn.addEventListener('click', () => {
      const t = tabs.find(x => x.dataset.tab === btn.dataset.goto);
      if (t) t.click();
    });
  });

  // --- Greeting ---
  function renderGreeting() {
    const now = new Date();
    const h = now.getHours();
    const label = h < 12 ? 'Bom dia' : h < 18 ? 'Boa tarde' : 'Boa noite';
    document.getElementById('greetingLabel').textContent = label;
    const fmt = now.toLocaleDateString('pt-BR', { weekday: 'long', day: 'numeric', month: 'long' });
    document.getElementById('greetingDate').textContent = fmt.charAt(0).toUpperCase() + fmt.slice(1);
    const dayOfYear = Math.floor((now - new Date(now.getFullYear(),0,0)) / 86400000);
    document.getElementById('greetingQuote').textContent = '“' + QUOTES[dayOfYear % QUOTES.length] + '”';
  }

  function energyLimit() {
    return state.energy.level === 'baixa' ? 2 : state.energy.level === 'alta' ? 5 : 3;
  }
  function energyName() {
    return state.energy.level === 'baixa' ? 'baixa' : state.energy.level === 'alta' ? 'alta' : 'média';
  }

  // --- Progress ring (today) ---
  function renderRing() {
    const total = state.today.items.length;
    const done = state.today.items.filter(i => i.done).length;
    const pct = total === 0 ? 0 : Math.round((done/total)*100);
    const circ = 113.1;
    document.getElementById('ringFill').style.strokeDashoffset = circ - (pct/100)*circ;
    document.getElementById('ringText').textContent = pct + '%';
    document.getElementById('todoCount').textContent = `${done}/${total}`;
  }

  function renderEnergy() {
    const level = state.energy.level;
    document.querySelectorAll('.energy-btn').forEach(btn => {
      btn.classList.toggle('active', btn.dataset.energy === level);
    });
    document.getElementById('energyLabel').textContent = energyName();
    const hint = document.getElementById('energyHint');
    const total = state.today.items.length;
    const limit = energyLimit();
    if (total > limit && !state.ui.showAllTasks) {
      hint.textContent = `Mostrando ${limit} de ${total} prioridades — no ritmo de energia ${energyName()}.`;
    } else if (level === 'baixa') {
      hint.textContent = 'Energia baixa: foque só no que importa agora. O resto pode esperar.';
    } else {
      hint.textContent = '';
    }
  }

  function renderFocus() {
    const next = state.today.items.find(i => !i.done);
    const el = document.getElementById('focusTask');
    const status = document.getElementById('focusStatus');
    if (!next) {
      el.textContent = state.today.items.length ? 'Você já cuidou do que importava hoje.' : 'Escolha uma prioridade abaixo ou capture o que está na cabeça.';
      status.textContent = state.today.items.length ? 'feito por hoje' : 'sem pressa';
    } else {
      el.textContent = next.text;
      status.textContent = 'uma coisa de cada vez';
    }
  }

  // --- Today todos ---
  const todoList = document.getElementById('todoList');
  function renderTodos() {
    const items = state.today.items;
    const limit = energyLimit();
    const visible = (!state.ui.showAllTasks && items.length > limit) ? items.slice(0, limit) : items;
    if (items.length === 0) {
      todoList.innerHTML = '<li class="empty-state">Nenhuma prioridade por aqui. Comece pela mais simples.</li>';
    } else {
      todoList.innerHTML = visible.map(item => `
        <li class="todo-item ${item.done ? 'done' : ''}" data-id="${item.id}">
          <button class="check-btn" data-action="toggle" aria-label="${item.done ? 'Desmarcar' : 'Concluir'}">${item.done ? '✓' : ''}</button>
          <span class="todo-text">${esc(item.text)}</span>
          <button class="del-btn" data-action="delete" aria-label="Remover">×</button>
        </li>`).join('');
    }
    const moreWrap = document.getElementById('moreTasksWrap');
    const moreBtn = document.getElementById('moreTasksBtn');
    if (items.length > limit) {
      moreWrap.hidden = false;
      moreBtn.textContent = state.ui.showAllTasks ? 'Mostrar menos' : `Ver mais ${items.length - limit} prioridade${(items.length - limit) === 1 ? '' : 's'}`;
    } else {
      moreWrap.hidden = true;
    }
    renderRing();
    renderEnergy();
    renderFocus();
  }
  todoList.addEventListener('click', (e) => {
    const btn = e.target.closest('button[data-action]');
    if (!btn) return;
    const li = btn.closest('.todo-item');
    const id = li.dataset.id;
    const item = state.today.items.find(i => i.id === id);
    if (!item) return;
    if (btn.dataset.action === 'toggle') item.done = !item.done;
    if (btn.dataset.action === 'delete') state.today.items = state.today.items.filter(i => i.id !== id);
    save(); renderTodos();
  });
  document.getElementById('todoForm').addEventListener('submit', (e) => {
    e.preventDefault();
    const input = document.getElementById('todoInput');
    const text = input.value.trim();
    if (!text) return;
    state.today.items.push({ id: uid(), text, done: false });
    input.value = ''; save(); renderTodos();
  });

  document.getElementById('moreTasksBtn').addEventListener('click', () => {
    state.ui.showAllTasks = !state.ui.showAllTasks;
    save(); renderTodos();
  });

  // --- Energy ---
  document.getElementById('energyRow').addEventListener('click', (e) => {
    const btn = e.target.closest('.energy-btn');
    if (!btn) return;
    state.energy.level = btn.dataset.energy;
    state.energy.date = todayKey();
    state.ui.showAllTasks = false;
    save(); renderTodos();
  });

  // --- Brain dump ---
  document.getElementById('dumpBtn').addEventListener('click', () => {
    const area = document.getElementById('dumpArea');
    const lines = area.value.split(/\n+/).map(l => l.replace(/^[\s\-\*•\d.\)]+/, '').trim()).filter(Boolean);
    if (!lines.length) return;
    lines.forEach(text => { state.today.items.push({ id: uid(), text: text.slice(0, 80), done: false }); });
    area.value = '';
    state.ui.showAllTasks = false;
    save(); renderTodos();
    document.getElementById('focusCard').scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  });
  document.getElementById('dumpClearBtn').addEventListener('click', () => {
    document.getElementById('dumpArea').value = '';
  });

  // --- Gentle timer ---
  const TIMER_CIRC = 113.1;
  let timerTotal = 10 * 60;
  let timerRemaining = timerTotal;
  let timerRunning = false;
  let timerEndAt = null;
  let timerInterval = null;

  function fmtTime(s) {
    s = Math.max(0, Math.round(s));
    const m = Math.floor(s / 60);
    const sec = s % 60;
    return String(m).padStart(2,'0') + ':' + String(sec).padStart(2,'0');
  }
  function renderTimer() {
    const pct = timerTotal > 0 ? (timerRemaining / timerTotal) : 0;
    document.getElementById('timerFill').style.strokeDashoffset = TIMER_CIRC - (pct * TIMER_CIRC);
    document.getElementById('timerText').textContent = fmtTime(timerRemaining);
    const btn = document.getElementById('timerToggle');
    btn.textContent = timerRunning ? 'Pausar' : (timerRemaining < timerTotal ? 'Continuar' : 'Começar');
    document.getElementById('focusStatus').textContent = timerRunning ? 'no seu ritmo' : (timerRemaining === 0 ? 'pausa merecida' : 'sem pressa');
  }
  function stopTimerTick() { if (timerInterval) { clearInterval(timerInterval); timerInterval = null; } }
  function tickTimer() {
    if (!timerRunning || !timerEndAt) return;
    timerRemaining = Math.max(0, (timerEndAt - Date.now()) / 1000);
    if (timerRemaining <= 0) {
      timerRemaining = 0;
      timerRunning = false;
      timerEndAt = null;
      stopTimerTick();
      const st = document.getElementById('focusStatus');
      st.textContent = 'tempo concluído';
      try { if (navigator.vibrate) navigator.vibrate([80,60,80]); } catch(e) {}
    }
    renderTimer();
  }
  function startTimer() {
    if (timerRemaining <= 0) timerRemaining = timerTotal;
    timerEndAt = Date.now() + timerRemaining * 1000;
    timerRunning = true;
    stopTimerTick();
    timerInterval = setInterval(tickTimer, 250);
    renderTimer();
  }
  function pauseTimer() {
    if (!timerRunning) return;
    tickTimer();
    timerRunning = false;
    timerEndAt = null;
    stopTimerTick();
    renderTimer();
  }
  function resetTimer() {
    timerRunning = false;
    timerEndAt = null;
    stopTimerTick();
    timerRemaining = timerTotal;
    renderTimer();
  }
  document.getElementById('timerToggle').addEventListener('click', () => {
    if (timerRunning) pauseTimer(); else startTimer();
  });
  document.getElementById('timerReset').addEventListener('click', resetTimer);
  document.getElementById('timerPresets').addEventListener('click', (e) => {
    const btn = e.target.closest('.chip-btn[data-min]');
    if (!btn) return;
    const min = Number(btn.dataset.min);
    timerTotal = min * 60;
    timerRemaining = timerTotal;
    timerRunning = false;
    timerEndAt = null;
    stopTimerTick();
    document.querySelectorAll('#timerPresets .chip-btn').forEach(b => b.classList.toggle('active', b === btn));
    renderTimer();
  });
  document.addEventListener('visibilitychange', () => { if (!document.hidden && timerRunning) tickTimer(); });

  // --- Water ---
  const WATER_GOAL = 8;
  function renderWater() {
    const cups = Math.max(0, Math.min(12, state.water.cups || 0));
    const wrap = document.getElementById('waterCups');
    wrap.innerHTML = Array.from({length: WATER_GOAL}, (_, i) => {
      const filled = i < cups;
      return `<button type="button" class="cup ${filled ? 'filled' : ''}" data-cup="${i}" aria-label="Copo ${i+1} ${filled ? 'cheio' : 'vazio'}" aria-pressed="${filled}"><span>💧</span></button>`;
    }).join('');
    document.getElementById('waterCount').textContent = `${cups} copo${cups === 1 ? '' : 's'}`;
  }
  document.getElementById('waterCups').addEventListener('click', (e) => {
    const cup = e.target.closest('.cup');
    if (!cup) return;
    const idx = Number(cup.dataset.cup);
    // toggle: if clicking the last filled, unfill it; else fill up to idx
    if (idx === state.water.cups - 1) state.water.cups = idx;
    else state.water.cups = idx + 1;
    save(); renderWater();
  });

  // --- Week ---
  const weekGrid = document.getElementById('weekGrid');
  const dayList = document.getElementById('dayList');
  function renderWeek() {
    const todayIdx = (new Date().getDay() === 0 ? 6 : new Date().getDay() - 1);
    weekGrid.innerHTML = Array.from({length:7}, (_, i) => {
      const d = dateForWeekIndex(i);
      const items = state.week.days[i] || [];
      const total = items.length;
      const done = items.filter(x=>x.done).length;
      const allDone = total > 0 && done === total;
      const has = total > 0;
      const selected = state.week.selected === i;
      const isToday = i === todayIdx && state.week.start === weekStartKey();
      return `<button type="button" class="day-chip ${selected?'selected':''} ${isToday?'today':''} ${has?'has-items':''} ${allDone?'all-done':''}" data-day="${i}" aria-pressed="${selected}" aria-label="${DAY_NAMES[(i+1)%7]}">
        <span class="day-name">${DAY_SHORT[(i+1)%7]}</span>
        <span class="day-num">${d.getDate()}</span>
        <span class="day-dot"></span>
      </button>`;
    }).join('');
    renderDayEditor();
  }
  function renderDayEditor() {
    const i = state.week.selected;
    const d = dateForWeekIndex(i);
    const name = DAY_NAMES[(i+1)%7];
    document.getElementById('dayEditorTitle').textContent = `${name}, ${d.getDate()}/${String(d.getMonth()+1).padStart(2,'0')}`;
    const items = state.week.days[i] || [];
    const done = items.filter(x=>x.done).length;
    document.getElementById('dayCount').textContent = `${done}/${items.length}`;
    if (items.length === 0) {
      dayList.innerHTML = '<li class="empty-state">Nada planejado para este dia.</li>';
    } else {
      dayList.innerHTML = items.map(item => `
        <li class="todo-item ${item.done ? 'done' : ''}" data-id="${item.id}">
          <button class="check-btn" data-action="toggle" aria-label="${item.done ? 'Desmarcar' : 'Concluir'}">${item.done ? '✓' : ''}</button>
          <span class="todo-text">${esc(item.text)}</span>
          <button class="del-btn" data-action="delete" aria-label="Remover">×</button>
        </li>`).join('');
    }
  }
  weekGrid.addEventListener('click', (e) => {
    const chip = e.target.closest('.day-chip');
    if (!chip) return;
    state.week.selected = Number(chip.dataset.day);
    save(); renderWeek();
  });
  dayList.addEventListener('click', (e) => {
    const btn = e.target.closest('button[data-action]');
    if (!btn) return;
    const li = btn.closest('.todo-item');
    const id = li.dataset.id;
    const items = state.week.days[state.week.selected];
    const item = items.find(i => i.id === id);
    if (!item) return;
    if (btn.dataset.action === 'toggle') item.done = !item.done;
    if (btn.dataset.action === 'delete') state.week.days[state.week.selected] = items.filter(i => i.id !== id);
    save(); renderWeek();
  });
  document.getElementById('dayForm').addEventListener('submit', (e) => {
    e.preventDefault();
    const input = document.getElementById('dayInput');
    const text = input.value.trim();
    if (!text) return;
    state.week.days[state.week.selected].push({ id: uid(), text, done: false });
    input.value = ''; save(); renderWeek();
  });
  document.getElementById('clearWeekBtn').addEventListener('click', () => {
    if (!confirm('Limpar o planejamento desta semana?')) return;
    state.week.days = Array.from({length:7}, () => []);
    save(); renderWeek();
  });

  // --- Calendar (datas pontuais) ---
  const calendarGrid = document.getElementById('calendarGrid');
  const calDayList = document.getElementById('calDayList');
  function pad2(n){ return String(n).padStart(2,'0'); }
  function keyFromParts(y,m,d){ return `${y}-${pad2(m)}-${pad2(d)}`; }
  function monthLabel(ym){
    const [y,m] = ym.split('-').map(Number);
    const d = new Date(y, m-1, 1);
    const out = d.toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' });
    return out.charAt(0).toUpperCase() + out.slice(1);
  }
  function dayLabel(key){
    const [y,m,d] = key.split('-').map(Number);
    return new Date(y, m-1, d).toLocaleDateString('pt-BR', { day: 'numeric', month: 'long' });
  }
  function renderCalendar(){
    const cal = state.calendar;
    const [y,m] = cal.month.split('-').map(Number);
    document.getElementById('calendarTitle').textContent = monthLabel(cal.month);
    const first = new Date(y, m-1, 1);
    const startOffset = first.getDay();
    const daysInMonth = new Date(y, m, 0).getDate();
    const prevDays = new Date(y, m-1, 0).getDate();
    const cells = [];
    for (let i = startOffset - 1; i >= 0; i--) {
      const d = prevDays - i;
      const prev = new Date(y, m-2, d);
      cells.push({ key: keyFromParts(prev.getFullYear(), prev.getMonth()+1, d), day: d, other: true });
    }
    for (let d = 1; d <= daysInMonth; d++) cells.push({ key: keyFromParts(y, m, d), day: d, other: false });
    let nextDay = 1;
    while (cells.length % 7 !== 0) {
      const next = new Date(y, m, nextDay);
      cells.push({ key: keyFromParts(next.getFullYear(), next.getMonth()+1, nextDay), day: nextDay, other: true });
      nextDay++;
    }
    const today = todayKey();
    calendarGrid.innerHTML = cells.map(({key, day, other}) => {
      const items = state.calendar.byDate[key] || [];
      const total = items.length;
      const done = items.filter(i => i.done).length;
      const cls = ['cal-day'];
      if (other) cls.push('other');
      if (key === today) cls.push('today');
      if (key === cal.selected) cls.push('selected');
      if (total > 0) cls.push('has-items');
      if (total > 0 && done === total) cls.push('all-done');
      return `<button type="button" class="${cls.join(' ')}" data-date="${key}" aria-label="${dayLabel(key)}">${day}</button>`;
    }).join('');
    renderCalDayEditor();
  }
  function renderCalDayEditor(){
    const key = state.calendar.selected;
    document.getElementById('calDayTitle').textContent = dayLabel(key);
    const items = state.calendar.byDate[key] || [];
    const done = items.filter(i => i.done).length;
    document.getElementById('calDayCount').textContent = `${done}/${items.length}`;
    if (items.length === 0) {
      calDayList.innerHTML = '<li class="empty-state">Nada para este dia. Se quiser, adicione uma data importante.</li>';
    } else {
      calDayList.innerHTML = items.map(item => `
        <li class="todo-item ${item.done ? 'done' : ''}" data-id="${item.id}">
          <button class="check-btn" data-action="toggle" aria-label="${item.done ? 'Desmarcar' : 'Concluir'}">${item.done ? '✓' : ''}</button>
          <span class="todo-text">${esc(item.text)}</span>
          <button class="del-btn" data-action="delete" aria-label="Remover">×</button>
        </li>`).join('');
    }
  }
  calendarGrid.addEventListener('click', (e) => {
    const btn = e.target.closest('.cal-day[data-date]');
    if (!btn) return;
    const key = btn.dataset.date;
    state.calendar.selected = key;
    state.calendar.month = key.slice(0,7);
    save(); renderCalendar();
  });
  document.getElementById('calPrev').addEventListener('click', () => {
    const [y,m] = state.calendar.month.split('-').map(Number);
    const d = new Date(y, m-2, 1);
    state.calendar.month = `${d.getFullYear()}-${pad2(d.getMonth()+1)}`;
    if (!state.calendar.selected.startsWith(state.calendar.month)) state.calendar.selected = `${state.calendar.month}-01`;
    save(); renderCalendar();
  });
  document.getElementById('calNext').addEventListener('click', () => {
    const [y,m] = state.calendar.month.split('-').map(Number);
    const d = new Date(y, m, 1);
    state.calendar.month = `${d.getFullYear()}-${pad2(d.getMonth()+1)}`;
    if (!state.calendar.selected.startsWith(state.calendar.month)) state.calendar.selected = `${state.calendar.month}-01`;
    save(); renderCalendar();
  });
  document.getElementById('calToday').addEventListener('click', () => {
    state.calendar.month = todayKey().slice(0,7);
    state.calendar.selected = todayKey();
    save(); renderCalendar();
  });
  calDayList.addEventListener('click', (e) => {
    const btn = e.target.closest('button[data-action]');
    if (!btn) return;
    const li = btn.closest('.todo-item');
    const key = state.calendar.selected;
    const items = state.calendar.byDate[key] || [];
    const item = items.find(i => i.id === li.dataset.id);
    if (!item) return;
    if (btn.dataset.action === 'toggle') item.done = !item.done;
    if (btn.dataset.action === 'delete') state.calendar.byDate[key] = items.filter(i => i.id !== item.id);
    save(); renderCalendar();
  });
  document.getElementById('calForm').addEventListener('submit', (e) => {
    e.preventDefault();
    const input = document.getElementById('calInput');
    const text = input.value.trim();
    if (!text) return;
    const key = state.calendar.selected;
    if (!Array.isArray(state.calendar.byDate[key])) state.calendar.byDate[key] = [];
    state.calendar.byDate[key].push({ id: uid(), text, done: false });
    input.value = ''; save(); renderCalendar();
  });

  // --- Care ---
  const careList = document.getElementById('careList');
  function renderCare() {
    const items = state.care.items;
    const total = items.length;
    const done = items.filter(i=>i.done).length;
    const pct = total === 0 ? 0 : Math.round((done/total)*100);
    document.getElementById('careCount').textContent = `${done}/${total}`;
    document.getElementById('careFill').style.width = pct + '%';
    document.getElementById('carePercent').textContent = pct + '%';
    document.getElementById('cycleBadge').textContent = `${state.care.cycles} ciclo${state.care.cycles === 1 ? '' : 's'}`;

    if (items.length === 0) {
      careList.innerHTML = '<li class="empty-state">Adicione um cuidado que faz bem pra você.</li>';
    } else {
      careList.innerHTML = items.map(item => `
        <li class="care-item ${item.done ? 'done' : ''}" data-id="${item.id}">
          <button class="check-btn" data-action="toggle" aria-label="${item.done ? 'Desmarcar' : 'Concluir'}">${item.done ? '✓' : ''}</button>
          <span class="care-icon" aria-hidden="true">${esc(item.icon || '🌸')}</span>
          <span class="todo-text">${esc(item.text)}</span>
          <button class="del-btn" data-action="delete" aria-label="Remover">×</button>
        </li>`).join('');
    }
    renderCycles();
  }
  function renderCycles() {
    const wrap = document.getElementById('cycleHearts');
    const n = state.care.cycles || 0;
    if (n === 0) { wrap.innerHTML = '<span class="cycle-empty">Complete seus cuidados para fechar um ciclo.</span>'; return; }
    const show = Math.min(n, 30);
    let html = Array.from({length: show}, () => '<span class="cycle-heart">▮</span>').join('');
    if (n > show) html += `<span class="muted" style="font-size:13px;margin-left:4px;">+${n-show}</span>`;
    wrap.innerHTML = html;
  }
  function maybeAwardCycle() {
    const items = state.care.items;
    if (items.length === 0) return;
    const allDone = items.every(i => i.done);
    const today = todayKey();
    if (allDone && state.care.lastCycleDate !== today) {
      state.care.cycles = (state.care.cycles || 0) + 1;
      state.care.lastCycleDate = today;
    }
    if (!allDone && state.care.lastCycleDate === today) {
      // if they unchecked today, keep cycle (don't punish)
    }
  }
  careList.addEventListener('click', (e) => {
    const btn = e.target.closest('button[data-action]');
    if (!btn) return;
    const li = btn.closest('[data-id]');
    const id = li.dataset.id;
    const item = state.care.items.find(i => i.id === id);
    if (!item) return;
    if (btn.dataset.action === 'toggle') { item.done = !item.done; maybeAwardCycle(); }
    if (btn.dataset.action === 'delete') state.care.items = state.care.items.filter(i => i.id !== id);
    save(); renderCare();
  });
  document.getElementById('careForm').addEventListener('submit', (e) => {
    e.preventDefault();
    const input = document.getElementById('careInput');
    const text = input.value.trim();
    if (!text) return;
    state.care.items.push({ id: uid(), icon: '🌸', text, done: false });
    input.value = ''; save(); renderCare();
  });
  document.getElementById('resetCareBtn').addEventListener('click', () => {
    state.care.items.forEach(i => i.done = false);
    state.care.lastCycleDate = null;
    save(); renderCare();
  });

  // --- Notes ---
  const notesArea = document.getElementById('notesArea');
  const noteSaved = document.getElementById('noteSaved');
  notesArea.value = state.notes || '';
  let noteTimer = null;
  notesArea.addEventListener('input', () => {
    noteSaved.textContent = 'salvando...';
    clearTimeout(noteTimer);
    noteTimer = setTimeout(() => {
      state.notes = notesArea.value;
      save();
      noteSaved.textContent = 'salvo';
    }, 400);
  });

  // --- Training ---
  function trainXp(minutes, intensity) {
    const bonus = intensity === 'forte' ? 15 : intensity === 'leve' ? 5 : 10;
    return 10 + Math.round(minutes / 2) + bonus;
  }
  function trainTotalXp() {
    return state.training.sessions.reduce((sum, s) => sum + (Number(s.xp) || 0), 0);
  }
  function trainLevel(total) { return Math.floor(total / TRAIN_LEVEL_XP) + 1; }
  function trainWeekCount() {
    const start = weekStartKey();
    const today = todayKey();
    return state.training.sessions.filter(s => s.date >= start && s.date <= today).length;
  }
  function trainStreak() {
    const days = new Set(state.training.sessions.map(s => s.date));
    const d = new Date();
    const key = (x) => `${x.getFullYear()}-${String(x.getMonth()+1).padStart(2,'0')}-${String(x.getDate()).padStart(2,'0')}`;
    if (!days.has(key(d))) d.setDate(d.getDate() - 1);
    let count = 0;
    while (days.has(key(d))) { count++; d.setDate(d.getDate() - 1); }
    return count;
  }
  function unlockBadges(total, level, streak, weekCount) {
    const unlocked = new Set(state.training.badges);
    const types = new Set(state.training.sessions.map(s => s.type));
    if (state.training.sessions.length >= 1) unlocked.add('first');
    if (state.training.sessions.length >= 10) unlocked.add('ten');
    if (streak >= 3) unlocked.add('streak3');
    if (weekCount >= 3) unlocked.add('week3');
    if (level >= 5) unlocked.add('level5');
    if (types.size >= 3) unlocked.add('variety');
    state.training.badges = Array.from(unlocked);
    return unlocked;
  }
  function renderTraining() {
    const history = document.getElementById('trainHistory');
    if (!history) return;
    const total = trainTotalXp();
    const level = trainLevel(total);
    const progress = total % TRAIN_LEVEL_XP;
    const streak = trainStreak();
    const week = trainWeekCount();
    const unlocked = unlockBadges(total, level, streak, week);

    document.getElementById('trainLevel').textContent = `Nível ${level}`;
    document.getElementById('trainXp').textContent = total;
    document.getElementById('trainStreak').textContent = streak;
    document.getElementById('trainWeek').innerHTML = `${week}<span>/${TRAIN_GOAL}</span>`;
    document.getElementById('trainXpBar').style.width = progress + '%';
    document.getElementById('trainWeekBar').style.width = Math.min(100, week / TRAIN_GOAL * 100) + '%';
    document.getElementById('trainNext').textContent = `${TRAIN_LEVEL_XP - progress} XP para o nível ${level + 1}`;
    document.getElementById('trainBadgeCount').textContent = `${unlocked.size}/${TRAIN_BADGES.length}`;
    document.getElementById('trainBadges').innerHTML = TRAIN_BADGES.map(b => `
      <div class="badge ${unlocked.has(b.id) ? 'on' : ''}">
        <b>${b.title}</b><small>${b.desc}</small>
      </div>`).join('');

    const sessions = [...state.training.sessions]
      .sort((a, b) => (b.date + String(b.created || '')).localeCompare(a.date + String(a.created || '')))
      .slice(0, 6);
    history.innerHTML = sessions.length ? sessions.map(s => `
      <li data-id="${s.id}">
        <span class="train-history-date">${shortDate(s.date)}</span>
        <span class="train-history-main"><b>${esc(s.type)}</b><small>${s.minutes} min · ${s.intensity}</small></span>
        <span class="train-history-xp">+${s.xp} XP</span>
        <button class="del-btn" data-action="del-train" aria-label="Remover treino">×</button>
      </li>`).join('') : '<li class="empty-state">Nenhum treino registrado ainda. Comece pelo de hoje.</li>';
    save();
  }
  const trainForm = document.getElementById('trainForm');
  if (trainForm) {
    const trainDate = document.getElementById('trainDate');
    trainDate.value = todayKey();
    trainDate.max = todayKey();
    trainForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const type = document.getElementById('trainType').value;
      const minutes = Number(document.getElementById('trainMinutes').value);
      const intensity = document.getElementById('trainIntensity').value;
      const date = trainDate.value || todayKey();
      const msg = document.getElementById('trainMsg');
      if (!minutes || minutes < 5 || minutes > 300) { msg.textContent = 'Informe uma duração entre 5 e 300 minutos.'; return; }
      if (date > todayKey()) { msg.textContent = 'A data não pode ser no futuro.'; return; }
      const xp = trainXp(minutes, intensity);
      state.training.sessions.push({ id: uid(), date, type, minutes, intensity, xp, created: Date.now() });
      save();
      renderTraining();
      renderAreas(); renderLife();
      document.getElementById('trainMinutes').value = '';
      msg.textContent = `+${xp} XP registrado. ${trainStreak()} dia${trainStreak() === 1 ? '' : 's'} seguido${trainStreak() === 1 ? '' : 's'}.`;
    });
    document.getElementById('trainHistory').addEventListener('click', (e) => {
      const btn = e.target.closest('[data-action="del-train"]');
      if (!btn) return;
      const li = btn.closest('[data-id]');
      if (!li || !confirm('Remover este treino?')) return;
      state.training.sessions = state.training.sessions.filter(s => s.id !== li.dataset.id);
      save(); renderTraining(); renderAreas(); renderLife();
    });
  }

  // --- Life areas ---
  function lifePoint(r, i, cx, cy) {
    const angle = -Math.PI / 2 + i * Math.PI / 3;
    return { x: cx + r * Math.cos(angle), y: cy + r * Math.sin(angle) };
  }
  function hexPoints(values, R, cx, cy) {
    return values.map((v, i) => { const p = lifePoint(R * v / 10, i, cx, cy); return `${p.x.toFixed(1)},${p.y.toFixed(1)}`; }).join(' ');
  }
  function renderLife() {
    const svg = document.getElementById('lifeHex');
    if (!svg) return;
    const areas = state.life.areas;
    const scores = areas.map(a => areaScore(a));
    const cx = 160, cy = 150, R = 98;
    const rings = [0.2, 0.4, 0.6, 0.8, 1].map(f => `<polygon class="life-grid-line" points="${hexPoints(areas.map(() => 10 * f), R, cx, cy)}" />`).join('');
    const axes = areas.map((_, i) => { const p = lifePoint(R, i, cx, cy); return `<line class="life-axis" x1="${cx}" y1="${cy}" x2="${p.x.toFixed(1)}" y2="${p.y.toFixed(1)}" />`; }).join('');
    const shape = `<polygon class="life-shape" points="${hexPoints(scores, R, cx, cy)}" />`;
    const dots = areas.map((a, i) => { const p = lifePoint(R * scores[i] / 10, i, cx, cy); return `<circle class="life-dot" cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}" r="3" />`; }).join('');
    const labels = areas.map((a, i) => {
      const p = lifePoint(R + 24, i, cx, cy);
      const anchor = p.x > cx + 10 ? 'start' : p.x < cx - 10 ? 'end' : 'middle';
      const dy = p.y < cy ? -4 : 12;
      return `<text class="life-label" x="${p.x.toFixed(1)}" y="${(p.y + dy).toFixed(1)}" text-anchor="${anchor}">${esc(a.name)}</text>`;
    }).join('');
    svg.innerHTML = rings + axes + shape + dots + labels;
    document.getElementById('lifeLegend').innerHTML = areas.map((a, i) => `<li><span>${esc(a.name)}</span><b>${scores[i].toFixed(1)}</b></li>`).join('');
    const avg = overallAreaScore();
    document.getElementById('lifeUpdated').textContent = `Semana de ${shortDate(state.life.week)} · média ${avg.toFixed(1)}`;
  }

  function renderAreas() {
    const rail = document.getElementById('areasRail');
    const detail = document.getElementById('areaDetail');
    if (!rail || !detail) return;
    ensureAreaWeek(true);
    const avg = overallAreaScore();
    document.getElementById('areasAverage').innerHTML = `${avg.toFixed(1)}<span>/10</span>`;
    document.getElementById('areasWeek').textContent = `Semana de ${shortDate(state.life.week)}`;
    const areas = state.life.areas;
    if (!areas.some(a => a.id === state.life.selected)) state.life.selected = areas[0]?.id || 'estudos';
    rail.innerHTML = areas.map(area => {
      const score = areaScore(area);
      return `<button class="areas-rail-item ${area.id === state.life.selected ? 'active' : ''}" data-area-id="${area.id}" type="button">
        <span>${esc(area.name)}</span><b>${score.toFixed(1)}</b>
      </button>`;
    }).join('');
    renderAreaDetail(areas.find(a => a.id === state.life.selected) || areas[0]);
  }

  function renderAreaDetail(area) {
    const el = document.getElementById('areaDetail');
    if (!el) return;
    if (!area) {
      el.innerHTML = '<div class="area-empty">Nenhuma área configurada ainda.</div>';
      return;
    }
    const score = areaScore(area);
    const done = area.parts.filter(part => areaPartProgress(part) >= 1).length;
    const rows = area.parts.map(part => {
      if (part.type === 'training') {
        const week = trainWeekCount();
        const target = Number(part.target) || 3;
        const progress = Math.round(areaPartProgress(part) * 100);
        return `<li class="area-part area-part-auto">
          <div class="area-part-main"><b>${esc(part.text)}</b><small>${week} de ${target} treinos nesta semana</small></div>
          <span class="area-auto-badge">${progress}%</span>
        </li>`;
      }
      if (part.type === 'nutrition') {
        const days = nutritionWeekDays();
        const target = Number(part.target) || 5;
        const meals = todayMeals();
        const progress = Math.round(areaPartProgress(part) * 100);
        return `<li class="area-part area-part-auto">
          <div class="area-part-main"><b>${esc(part.text)}</b><small>${days} de ${target} dias saudáveis nesta semana</small>
            <div class="meal-row">${DEFAULT_MEALS.map((label, i) => `<button class="meal-btn ${meals[i] ? 'active' : ''}" type="button" data-action="meal" data-index="${i}">${label}</button>`).join('')}</div>
          </div>
          <span class="area-auto-badge">${progress}%</span>
        </li>`;
      }
      return `<li class="area-part ${part.done ? 'done' : ''}">
        <button class="check-btn" type="button" data-action="toggle-part" data-id="${part.id}" aria-label="${part.done ? 'Desmarcar' : 'Concluir'}">${part.done ? '✓' : ''}</button>
        <div class="area-part-main"><b>${esc(part.text)}</b><small>Parte manual · ${part.done ? 'concluída' : 'pendente'}</small></div>
        <button class="del-btn" type="button" data-action="del-part" data-id="${part.id}" aria-label="Remover parte">×</button>
      </li>`;
    }).join('');
    el.innerHTML = `
      <div class="area-detail-head">
        <div>
          <p class="card-eyebrow">Área</p>
          <h2 class="area-detail-title">${esc(area.name)}</h2>
          <p class="area-detail-sub">${done} de ${area.parts.length} partes concluídas</p>
        </div>
        <div class="area-score" style="--score:${score * 10}">
          <div class="area-score-inner"><b>${score.toFixed(1)}</b><small>de 10</small></div>
        </div>
      </div>
      <div class="area-progress"><span style="--val:${(score / 10).toFixed(3)}"></span></div>
      <ul class="area-parts">${rows || '<li class="area-empty">Nenhuma parte ainda. Adicione uma abaixo.</li>'}</ul>
      <form class="area-add" id="areaAddForm" autocomplete="off">
        <input class="input" id="areaPartText" type="text" maxlength="80" placeholder="Nova parte desta área" />
        <button class="btn-primary-soft" type="submit">Adicionar</button>
      </form>
      <div class="area-foot">
        <span class="muted">Reset semanal só das partes manuais.</span>
        <button class="btn-ghost btn-tiny" data-action="reset-area" type="button">Resetar partes</button>
      </div>`;
  }

  const areasRail = document.getElementById('areasRail');
  if (areasRail) {
    areasRail.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-area-id]');
      if (!btn) return;
      state.life.selected = btn.dataset.areaId;
      save();
      renderAreas();
    });
  }
  const areaDetail = document.getElementById('areaDetail');
  if (areaDetail) {
    areaDetail.addEventListener('click', (e) => {
      const action = e.target.closest('[data-action]');
      if (!action) return;
      const area = state.life.areas.find(a => a.id === state.life.selected);
      if (!area) return;
      if (action.dataset.action === 'toggle-part') {
        const part = area.parts.find(p => p.id === action.dataset.id);
        if (!part || part.type !== 'check') return;
        part.done = !part.done;
        save(); renderAreas(); renderLife();
      }
      if (action.dataset.action === 'del-part') {
        const part = area.parts.find(p => p.id === action.dataset.id);
        if (!part || part.type !== 'check') return;
        if (!confirm('Remover esta parte?')) return;
        area.parts = area.parts.filter(p => p.id !== part.id);
        save(); renderAreas(); renderLife();
      }
      if (action.dataset.action === 'meal') {
        toggleMeal(Number(action.dataset.index));
        renderAreas(); renderLife();
      }
      if (action.dataset.action === 'reset-area') {
        if (!confirm('Resetar as partes manuais desta área nesta semana?')) return;
        area.parts.forEach(part => { if (part.type === 'check') part.done = false; });
        save(); renderAreas(); renderLife();
      }
    });
    areaDetail.addEventListener('submit', (e) => {
      if (e.target.id !== 'areaAddForm') return;
      e.preventDefault();
      const area = state.life.areas.find(a => a.id === state.life.selected);
      const input = document.getElementById('areaPartText');
      const text = (input?.value || '').trim();
      if (!area || !text) return;
      area.parts.push({ id: uid(), text: text.slice(0, 80), type: 'check', done: false });
      save(); renderAreas(); renderLife();
    });
  }

  // --- PWA install ---
  let deferredPrompt = null;
  const installBtn = document.getElementById('installBtn');
  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    deferredPrompt = e;
    installBtn.hidden = false;
  });
  installBtn.addEventListener('click', async () => {
    if (!deferredPrompt) return;
    deferredPrompt.prompt();
    await deferredPrompt.userChoice;
    deferredPrompt = null;
    installBtn.hidden = true;
  });
  window.addEventListener('appinstalled', () => { installBtn.hidden = true; });

  // --- Service worker ---
  if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
      navigator.serviceWorker.register('./service-worker.js').catch(() => {});
    });
  }

  function renderWelcomeBack() {
    const el = document.getElementById('welcomeBack');
    const last = state.ui.lastVisit;
    const now = todayKey();
    if (last && last !== now) {
      el.hidden = false;
      el.textContent = 'Que bom te ver por aqui. Comece por uma prioridade só.';
    } else {
      el.hidden = true;
    }
    state.ui.lastVisit = now;
    save();
  }

  // --- Settings / personalization ---
  const SETTINGS_KEY = 'meu-cantinho-bernardo-settings-v1';
  const DEFAULT_SETTINGS = {
    v: 3,
    name: '',
    theme: 'obsidiana',
    font: 'normal',
    reading: false,
    reduceMotion: null, // null = follow system
    contrast: false,
    tabs: { dashboard: true, hoje: true, semana: true, areas: true, autocuidado: true, notas: true, treino: true, sugestoes: true, spotify: true },
    spotifyUrl: ''
  };
  function loadSettings() {
    try {
      const raw = localStorage.getItem(SETTINGS_KEY);
      if (!raw) return { ...DEFAULT_SETTINGS, tabs: { ...DEFAULT_SETTINGS.tabs } };
      const parsed = JSON.parse(raw);
      if (!parsed || typeof parsed !== 'object') throw new Error('bad');
      const merged = { ...DEFAULT_SETTINGS, ...parsed, tabs: { ...DEFAULT_SETTINGS.tabs, ...(parsed.tabs || {}) } };
      if (!parsed.v || parsed.v < 3) {
        if (['verde', 'noite'].includes(merged.theme)) merged.theme = 'obsidiana';
        merged.v = 3;
        try { localStorage.setItem(SETTINGS_KEY, JSON.stringify(merged)); } catch(e) { /* ignore */ }
      }
      if (!['obsidiana','obsidiana-aco','obsidiana-cobre','obsidiana-vinho','areia','oceano','floresta','ameixa','brasa','ciano','lilas','dourado','grafite','vermelho'].includes(merged.theme)) merged.theme = 'obsidiana';
      if (typeof merged.spotifyUrl !== 'string') merged.spotifyUrl = '';
      if (!['normal','grande','maior'].includes(merged.font)) merged.font = 'normal';
      merged.tabs.hoje = true; // always visible
      return merged;
    } catch {
      return { ...DEFAULT_SETTINGS, tabs: { ...DEFAULT_SETTINGS.tabs } };
    }
  }
  let settings = loadSettings();
  function saveSettings() {
    try { localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings)); } catch(e) { /* ignore */ }
  }
  function systemPrefersReducedMotion() {
    try { return window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches; } catch { return false; }
  }
  let lastTheme = null;
  function applySettings() {
    const body = document.body;
    const nextTheme = settings.theme || 'obsidiana';
    if (lastTheme !== null && lastTheme !== nextTheme && !systemPrefersReducedMotion()) {
      body.classList.add('theme-fading');
      body.style.opacity = 0;
      requestAnimationFrame(() => {
        body.dataset.theme = nextTheme;
        body.style.opacity = '';
        body.classList.remove('theme-fading');
        lastTheme = nextTheme;
      });
    } else {
      body.dataset.theme = nextTheme;
      lastTheme = nextTheme;
    }
    if (settings.font && settings.font !== 'normal') body.dataset.font = settings.font; else delete body.dataset.font;
    if (settings.reading) body.dataset.reading = 'comfort'; else delete body.dataset.reading;
    const reduce = settings.reduceMotion === null ? systemPrefersReducedMotion() : !!settings.reduceMotion;
    if (reduce) body.dataset.motion = 'reduced'; else delete body.dataset.motion;
    if (settings.contrast) body.dataset.contrast = 'high'; else delete body.dataset.contrast;

    // name
    const name = (settings.name || '').trim() || 'Bernardo';
    const heroName = document.getElementById('heroName');
    if (heroName) heroName.textContent = name;
    const sideName = document.getElementById('sideName');
    if (sideName) sideName.textContent = name;
    const footer = document.getElementById('footerText');
    if (footer) footer.textContent = `Life OS · ${name}`;

    // tabs visibility
    const tabKeys = ['dashboard','semana','areas','autocuidado','notas','treino','sugestoes','spotify','rotacao'];
    let visibleCount = 1; // hoje
    tabKeys.forEach(k => { if (settings.tabs[k]) visibleCount++; });
    if (visibleCount === 0) settings.tabs.hoje = true;
    tabs.forEach(tab => {
      const key = tab.dataset.tab;
      const show = key === 'hoje' ? true : !!settings.tabs[key];
      tab.style.display = show ? '' : 'none';
    });
    // if current active tab hidden, go to hoje
    const activeTab = tabs.find(t => t.classList.contains('active'));
    if (activeTab && activeTab.style.display === 'none') selectTab('hoje', { closeDrawer: false });
  }

  function syncSettingsUI() {
    const nameInput = document.getElementById('setName');
    if (nameInput) nameInput.value = settings.name || '';
    document.querySelectorAll('#themeChoices .choice-btn').forEach(btn => btn.classList.toggle('active', btn.dataset.theme === settings.theme));
    document.querySelectorAll('#fontChoices .choice-btn').forEach(btn => btn.classList.toggle('active', btn.dataset.font === settings.font));
    const dys = document.getElementById('setDyslexia'); if (dys) dys.checked = !!settings.reading;
    const motion = document.getElementById('setMotion'); if (motion) motion.checked = (settings.reduceMotion === null ? systemPrefersReducedMotion() : !!settings.reduceMotion);
    const contrast = document.getElementById('setContrast'); if (contrast) contrast.checked = !!settings.contrast;
    document.querySelectorAll('.tab-toggle').forEach(cb => {
      const key = cb.dataset.tabtoggle;
      cb.checked = key === 'hoje' ? true : !!settings.tabs[key];
    });
  }

  function openSettings() {
    syncSettingsUI();
    const ov = document.getElementById('settingsOverlay');
    ov.classList.add('open');
    ov.setAttribute('aria-hidden', 'false');
  }
  function closeSettings() {
    const ov = document.getElementById('settingsOverlay');
    ov.classList.remove('open');
    ov.setAttribute('aria-hidden', 'true');
  }
  document.getElementById('openSettingsBtn').addEventListener('click', openSettings);
  document.getElementById('closeSettingsBtn').addEventListener('click', closeSettings);
  document.getElementById('settingsOverlay').addEventListener('click', (e) => {
    if (e.target.id === 'settingsOverlay') closeSettings();
  });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeSettings(); });

  document.getElementById('setName').addEventListener('input', (e) => {
    settings.name = e.target.value.slice(0,24);
    saveSettings(); applySettings();
  });
  document.getElementById('themeChoices').addEventListener('click', (e) => {
    const btn = e.target.closest('.choice-btn[data-theme]'); if (!btn) return;
    settings.theme = btn.dataset.theme; saveSettings(); applySettings(); syncSettingsUI();
  });
  document.getElementById('fontChoices').addEventListener('click', (e) => {
    const btn = e.target.closest('.choice-btn[data-font]'); if (!btn) return;
    settings.font = btn.dataset.font; saveSettings(); applySettings(); syncSettingsUI();
  });
  document.getElementById('setDyslexia').addEventListener('change', (e) => { settings.reading = !!e.target.checked; saveSettings(); applySettings(); });
  document.getElementById('setMotion').addEventListener('change', (e) => { settings.reduceMotion = !!e.target.checked; saveSettings(); applySettings(); });
  document.getElementById('setContrast').addEventListener('change', (e) => { settings.contrast = !!e.target.checked; saveSettings(); applySettings(); });

  document.querySelectorAll('.tab-toggle').forEach(cb => {
    cb.addEventListener('change', () => {
      const key = cb.dataset.tabtoggle;
      if (key === 'hoje') { cb.checked = true; return; }
      settings.tabs[key] = !!cb.checked;
      // ensure at least one tab visible besides hoje is not required, but hoje always on
      const any = ['semana','areas','autocuidado','notas','treino'].some(k => settings.tabs[k]);
      // if none selected, keep hoje (already forced) — that's fine
      saveSettings(); applySettings();
    });
  });

  function setSettingsMsg(msg) {
    const el = document.getElementById('settingsMsg');
    if (el) el.textContent = msg || '';
  }

  function downloadBlob(filename, content, type) {
    const blob = new Blob([content], { type });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = filename;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 500);
  }

  document.getElementById('exportBtn').addEventListener('click', () => {
    try {
      const payload = {
        app: 'meu-cantinho',
        version: 1,
        exportedAt: new Date().toISOString(),
        settings: settings,
        state: state
      };
      const name = (settings.name || 'meu-cantinho').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'') || 'meu-cantinho';
      downloadBlob(`${name}-copia-${todayKey()}.json`, JSON.stringify(payload, null, 2), 'application/json');
      setSettingsMsg('Cópia guardada. Guarde esse arquivo num lugar seguro.');
    } catch (err) {
      setSettingsMsg('Não consegui criar a cópia agora.');
    }
  });

  document.getElementById('exportTrainBtn').addEventListener('click', () => {
    try {
      const sessions = Array.isArray(state.training.sessions) ? state.training.sessions : [];
      if (sessions.length === 0) {
        setSettingsMsg('Não há treinos registrados para exportar ainda.');
        return;
      }
      const payload = {
        app: 'meu-cantinho',
        version: 1,
        exportedAt: new Date().toISOString(),
        sessions: sessions,
        badges: state.training.badges || []
      };
      const name = (settings.name || 'meu-cantinho').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'') || 'meu-cantinho';
      const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${name}-treino-para-thailane-${todayKey()}.json`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 500);
      setSettingsMsg(`Treino exportado: ${sessions.length} sessão${sessions.length === 1 ? '' : 'ões'}. Me envie esse arquivo.`);
    } catch (err) {
      setSettingsMsg('Não consegui exportar o treino agora.');
    }
  });

  document.getElementById('importInput').addEventListener('change', async (e) => {
    const file = e.target.files && e.target.files[0];
    e.target.value = '';
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) { setSettingsMsg('Esse arquivo é grande demais.'); return; }
    if (!confirm('Trazer essa cópia vai substituir o que está neste aparelho. Quer continuar?')) return;
    try {
      const text = await file.text();
      const data = JSON.parse(text);
      if (!data || typeof data !== 'object') throw new Error('formato');
      // accept either {state, settings} or raw state
      const incomingState = data.state && typeof data.state === 'object' ? data.state : (data.today ? data : null);
      const incomingSettings = data.settings && typeof data.settings === 'object' ? data.settings : null;
      if (!incomingState) throw new Error('sem dados');
      // basic validation
      if (!incomingState.today || !incomingState.care || !incomingState.week) throw new Error('incompleto');
      // backup current before overwrite
      try {
        const backup = { app:'meu-cantinho', version:1, exportedAt:new Date().toISOString(), settings, state };
        localStorage.setItem('meu-cantinho-bernardo-backup-before-import', JSON.stringify(backup));
      } catch(err) { /* best effort */ }
      localStorage.setItem(STORAGE_KEY, JSON.stringify(incomingState));
      if (incomingSettings) {
        const merged = { ...DEFAULT_SETTINGS, ...incomingSettings, tabs: { ...DEFAULT_SETTINGS.tabs, ...(incomingSettings.tabs||{}) } };
        merged.tabs.hoje = true;
        localStorage.setItem(SETTINGS_KEY, JSON.stringify(merged));
      }
      setSettingsMsg('Cópia importada. Atualizando...');
      setTimeout(() => window.location.reload(), 500);
    } catch (err) {
      setSettingsMsg('Não consegui ler essa cópia. Confira se é um arquivo do Life OS.');
    }
  });

  document.getElementById('resetAllBtn').addEventListener('click', () => {
    if (!confirm('Isso vai apagar suas tarefas, notas, fotos e ajustes deste aparelho. Quer continuar?')) return;
    if (!confirm('Última confirmação: apagar tudo mesmo?')) return;
    try {
      localStorage.removeItem(STORAGE_KEY);
      localStorage.removeItem(SETTINGS_KEY);
      localStorage.removeItem('meu-cantinho-bernardo-backup-before-import');
    } catch(e) {}
    window.location.reload();
  });

  // --- Suggestions ---
  const suggestionText = document.getElementById('suggestionText');
  const suggestionList = document.getElementById('suggestionList');
  const suggestionMsg = document.getElementById('suggestionMsg');
  function suggestionMessage(text){
    const name = (settings.name || 'Bernardo').trim() || 'Bernardo';
    return `Sugestão para o Life OS (de ${name}):\n\n${text}`;
  }
  function renderSuggestions(){
    const list = state.suggestions || [];
    document.getElementById('suggestionCount').textContent = list.length;
    if (list.length === 0) {
      suggestionList.innerHTML = '<li class="suggestion-empty">Nenhuma ideia guardada ainda. A primeira pode ser sua.</li>';
      return;
    }
    suggestionList.innerHTML = list.map(s => `
      <li class="suggestion-item" data-id="${s.id}">
        <span class="suggestion-text">${esc(s.text)}</span>
        <span class="suggestion-date">${esc(s.date || '')}</span>
        <button class="del-btn" data-action="del-suggestion" aria-label="Remover ideia">×</button>
      </li>`).join('');
  }
  function saveSuggestion(){
    const text = suggestionText.value.trim();
    if (!text) { suggestionMsg.textContent = 'Escreva sua ideia primeiro. 💡'; return null; }
    state.suggestions = state.suggestions || [];
    let entry = state.suggestions.find(s => s.text === text && s.date === todayKey());
    if (!entry) {
      entry = { id: uid(), text, date: todayKey(), name: settings.name || '' };
      state.suggestions.unshift(entry);
      save(); renderSuggestions();
    }
    return entry;
  }
  function copyText(text){
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) return navigator.clipboard.writeText(text);
    } catch(e) {}
    return new Promise((resolve, reject) => {
      try {
        const ta = document.createElement('textarea');
        ta.value = text; ta.style.position = 'fixed'; ta.style.opacity = '0';
        document.body.appendChild(ta); ta.select();
        document.execCommand('copy'); ta.remove(); resolve();
      } catch(err) { reject(err); }
    });
  }
  document.getElementById('suggestionEmail').addEventListener('click', () => {
    const entry = saveSuggestion(); if (!entry) return;
    const subject = encodeURIComponent('Sugestão para o Life OS');
    const body = encodeURIComponent(suggestionMessage(entry.text));
    window.location.href = `mailto:besuzartsantos@gmail.com?subject=${subject}&body=${body}`;
    suggestionMsg.textContent = 'Abrindo seu e-mail. Confirme o envio por lá. 💌';
  });
  document.getElementById('suggestionWhatsapp').addEventListener('click', () => {
    const entry = saveSuggestion(); if (!entry) return;
    const url = `https://wa.me/?text=${encodeURIComponent(suggestionMessage(entry.text))}`;
    window.open(url, '_blank');
    suggestionMsg.textContent = 'Abrindo o WhatsApp. Escolha o Bernardo e confirme o envio.';
  });
  document.getElementById('suggestionCopy').addEventListener('click', async () => {
    const entry = saveSuggestion(); if (!entry) return;
    try { await copyText(suggestionMessage(entry.text)); suggestionMsg.textContent = 'Copiado! Cole no WhatsApp ou onde quiser.'; }
    catch(e) { suggestionMsg.textContent = 'Não consegui copiar. Selecione o texto e copie manualmente.'; }
  });
  suggestionList.addEventListener('click', (e) => {
    const btn = e.target.closest('button[data-action="del-suggestion"]');
    if (!btn) return;
    const li = btn.closest('[data-id]');
    if (!li) return;
    if (!confirm('Remover esta ideia guardada?')) return;
    state.suggestions = (state.suggestions || []).filter(s => s.id !== li.dataset.id);
    save(); renderSuggestions();
  });

  // follow system reduced motion when user hasn't chosen explicitly
  try {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onChange = () => { if (settings.reduceMotion === null) applySettings(); };
    if (mq.addEventListener) mq.addEventListener('change', onChange); else if (mq.addListener) mq.addListener(onChange);
  } catch(e) {}

  // --- Dashboard ---
  function dashDateLabel(){
    const d = new Date();
    const out = d.toLocaleDateString('pt-BR', { weekday: 'short', day: 'numeric', month: 'short' });
    return out.replace(/\./g,'').replace(/^\w/, c => c.toUpperCase());
  }
  function shortDate(key){
    const [y,m,d] = key.split('-').map(Number);
    return new Date(y, m-1, d).toLocaleDateString('pt-BR', { day: 'numeric', month: 'short' }).replace(/\./g,'');
  }
  function renderDashboard(){
    const total = state.today.items.length;
    const done = state.today.items.filter(i => i.done).length;
    const first = state.today.items.find(i => !i.done);
    const water = Math.min(state.water.cups || 0, 8);
    const careTotal = state.care.items.length;
    const careDone = state.care.items.filter(i => i.done).length;
    const weekTotal = state.week.days.reduce((a, d) => a + d.length, 0);

    document.getElementById('dashDate').textContent = dashDateLabel();
    document.getElementById('dashNow').textContent = first ? first.text : (total ? 'Tudo concluído. Respire.' : 'Nenhuma prioridade pendente.');
    document.getElementById('dashDone').innerHTML = `${done}<span>/${total}</span>`;
    document.getElementById('dashWater').innerHTML = `${water}<span>/8</span>`;
    document.getElementById('dashEnergy').textContent = energyName();
    document.getElementById('dashEnergyHint').textContent = state.energy.level === 'baixa' ? 'foco no essencial' : state.energy.level === 'alta' ? 'dia de avançar' : 'ritmo do dia';
    document.getElementById('dashCare').innerHTML = `${careDone}<span>/${careTotal}</span>`;
    document.getElementById('dashBar').style.width = (total ? Math.round(done/total*100) : 0) + '%';
    document.getElementById('dashWaterBar').style.width = (water/8*100) + '%';
    document.getElementById('dashCareBar').style.width = (careTotal ? Math.round(careDone/careTotal*100) : 0) + '%';
    document.getElementById('dashWeekCount').textContent = `${weekTotal} item${weekTotal === 1 ? '' : 's'}`;

    const today = todayKey();
    const upcoming = [];
    Object.keys(state.calendar.byDate || {}).forEach(date => {
      if (date < today) return;
      (state.calendar.byDate[date] || []).forEach(item => { if (!item.done) upcoming.push({ date, text: item.text }); });
    });
    upcoming.sort((a,b) => a.date.localeCompare(b.date));
    const up = upcoming.slice(0, 3);
    const upEl = document.getElementById('dashUpcoming');
    upEl.innerHTML = up.length ? up.map(u => `
      <li class="dash-upcoming-item">
        <span class="dash-upcoming-date">${esc(shortDate(u.date))}</span>
        <span class="dash-upcoming-text">${esc(u.text)}</span>
      </li>`).join('') : '<li class="dash-empty">Nenhuma data pontual próxima.</li>';

    const todayIdx = (new Date().getDay() === 0 ? 6 : new Date().getDay() - 1);
    document.getElementById('dashWeek').innerHTML = Array.from({length:7}, (_, i) => {
      const items = state.week.days[i] || [];
      const has = items.length > 0;
      const allDone = has && items.every(x => x.done);
      return `<div class="dash-day ${i === todayIdx ? 'today' : ''} ${has ? 'has' : ''} ${allDone ? 'done' : ''}">
        <span>${DAY_SHORT[(i+1)%7]}</span><b>${dateForWeekIndex(i).getDate()}</b><i></i>
      </div>`;
    }).join('');
    renderLife();
  }

  // --- Spotify ---
  function parseSpotify(input){
    const v = String(input || '').trim();
    if (!v) return null;
    const m = v.match(/(?:open\.spotify\.com\/(?:intl-[a-z-]+\/)?(track|album|playlist|artist|episode|show)\/|spotify:(track|album|playlist|artist|episode|show):)([A-Za-z0-9]+)/i);
    if (!m) return null;
    const type = (m[1] || m[2]).toLowerCase();
    const id = m[3];
    return { type, id, url: `https://open.spotify.com/${type}/${id}` };
  }
  function spotifyEmbed(parsed){
    if (!parsed) return '';
    return `https://open.spotify.com/embed/${parsed.type}/${parsed.id}?utm_source=generator&theme=0`;
  }
  function renderSpotify(loadNow){
    const input = document.getElementById('spotifyUrl');
    const msg = document.getElementById('spotifyMsg');
    const player = document.getElementById('spotifyPlayer');
    const actions = document.getElementById('spotifyActions');
    const open = document.getElementById('spotifyOpen');
    const title = document.getElementById('spotifyTitle');
    const parsed = parseSpotify(settings.spotifyUrl);
    if (input) input.value = settings.spotifyUrl || '';
    if (!parsed) {
      if (actions) actions.hidden = true;
      if (title) title.textContent = 'Nada carregado';
      if (player) player.innerHTML = '<div class="spotify-placeholder"><p>Cole um link acima para começar.</p><p class="muted small-note">Precisa de internet para tocar. Offline, o player não carrega.</p></div>';
      return;
    }
    if (actions) actions.hidden = false;
    if (open) open.href = parsed.url;
    if (title) title.textContent = parsed.type === 'playlist' ? 'Playlist' : parsed.type === 'album' ? 'Álbum' : parsed.type === 'track' ? 'Faixa' : parsed.type === 'artist' ? 'Artista' : 'Player';
    if (loadNow && navigator.onLine !== false) {
      const h = (parsed.type === 'track' || parsed.type === 'episode') ? 152 : 352;
      player.innerHTML = `<iframe title="Spotify" style="border-radius:14px" src="${spotifyEmbed(parsed)}" width="100%" height="${h}" frameborder="0" allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture" loading="lazy"></iframe>`;
      if (msg) msg.textContent = 'Player carregado.';
    } else {
      player.innerHTML = `<div class="spotify-placeholder"><p>Player salvo.</p><p class="muted small-note">${navigator.onLine === false ? 'Você está offline. O player precisa de internet.' : 'Toque para carregar quando quiser.'}</p><button type="button" class="btn-primary-soft" id="spotifyPlay">Carregar player</button></div>`;
      const play = document.getElementById('spotifyPlay');
      if (play) play.addEventListener('click', () => renderSpotify(true));
    }
  }
  document.getElementById('spotifyForm').addEventListener('submit', (e) => {
    e.preventDefault();
    const input = document.getElementById('spotifyUrl');
    const parsed = parseSpotify(input.value);
    if (!parsed) {
      document.getElementById('spotifyMsg').textContent = 'Link inválido. Cole um link do Spotify (playlist, álbum, faixa ou artista).';
      return;
    }
    settings.spotifyUrl = input.value.trim();
    saveSettings();
    renderSpotify(true);
  });
  document.getElementById('spotifyClear').addEventListener('click', () => {
    settings.spotifyUrl = '';
    saveSettings();
    document.getElementById('spotifyMsg').textContent = '';
    renderSpotify(false);
  });


  // --- Rotação de notas atômicas ---
  const ROTATION_URL = 'rotation-notes.json';
  const OBSIDIAN_VAULT = 'SecondBrain';
  let rotationCatalog = [];

  function hashString(str) {
    let h = 0;
    for (const ch of str) { h = ((h << 5) - h + ch.charCodeAt(0)) | 0; }
    return h;
  }

  function ensureRotation(force = false) {
    const rot = state.rotation;
    const today = todayKey();
    if (!force && rot.date === today && rot.currentPath) return rot.currentPath;
    const cutoff = new Date(); cutoff.setDate(cutoff.getDate() - 30);
    const cutoffKey = cutoff.toISOString().slice(0, 10);
    const recent = new Set(rot.log.filter(e => e.date >= cutoffKey).map(e => e.path));
    const candidates = rotationCatalog.filter(i => !recent.has(i.path));
    if (candidates.length === 0) {
      // relax: every note was used recently; use whole catalog
      candidates.push(...rotationCatalog);
    }
    if (candidates.length === 0) {
      rot.date = today; rot.currentPath = ''; save(); return '';
    }
    const idx = Math.abs(hashString(today + '|' + rotationCatalog.length)) % candidates.length;
    const picked = candidates[idx];
    rot.date = today; rot.currentPath = picked.path;
    rot.log.push({ date: today, path: picked.path });
    rot.log = rot.log.filter(e => e.date >= cutoffKey);
    save();
    return picked.path;
  }

  function rotationEntry() {
    return rotationCatalog.find(i => i.path === state.rotation.currentPath) || null;
  }

  function obsidianUrl(path) {
    const file = path.replace(/\.md$/, '');
    const encoded = file.split('/').map(encodeURIComponent).join('/');
    return `obsidian://open?vault=${encodeURIComponent(OBSIDIAN_VAULT)}&file=${encoded}`;
  }

  async function loadRotation() {
    try {
      const res = await fetch(ROTATION_URL);
      if (!res.ok) throw new Error('catalog');
      rotationCatalog = await res.json();
    } catch (e) {
      rotationCatalog = [];
    }
    ensureRotation();
    renderRotation();
  }

  function renderRotation() {
    const panel = document.getElementById('panel-rotacao');
    if (!panel) return;
    const entry = rotationEntry();
    const card = document.getElementById('rotationCard');
    const empty = document.getElementById('rotationEmpty');
    const dash = document.getElementById('dashRotation');
    const msg = document.getElementById('rotationMsg');

    if (!entry || rotationCatalog.length === 0) {
      if (card) { card.hidden = true; card.innerHTML = ''; }
      if (empty) { empty.hidden = false; }
      if (dash) { dash.textContent = 'Sem nota de rotação hoje.'; dash.hidden = false; }
      if (msg) msg.textContent = '';
      renderRotationHistory();
      return;
    }
    if (card) {
      card.hidden = false;
      card.innerHTML = `
        <p class="card-eyebrow">Rotação de hoje</p>
        <h2 class="card-title">${esc(entry.title)}</h2>
        <p class="rotation-tags">${esc(entry.area)} · ${(entry.tags || []).join(' · ') || 'sem tags'}</p>
        <p class="rotation-excerpt">${esc(entry.excerpt || '')}</p>
        <div class="rotation-actions">
          <button type="button" id="rotationOpen" class="btn-primary-soft" data-url="${obsidianUrl(entry.path)}">Abrir no Obsidian</button>
          <button type="button" id="rotationCopy" class="btn-ghost">Copiar [[link]]</button>
          <button type="button" id="rotationRead" class="btn-ghost">Marcar como lida</button>
        </div>
      `;
    }
    if (empty) empty.hidden = true;
    if (dash) { dash.textContent = entry.title; dash.hidden = false; }
    if (msg) msg.textContent = '';
    renderRotationHistory();
    wireRotation();
  }

  function renderRotationHistory() {
    const hist = document.getElementById('rotationHistory');
    if (!hist) return;
    const entries = (state.rotation.log || []).slice().reverse().slice(0, 10);
    hist.innerHTML = entries.map(e => {
      const i = rotationCatalog.find(x => x.path === e.path) || {};
      const read = (state.rotation.read || []).includes(`${e.date}|${e.path}`);
      return `<li class="rotation-history-item"><span class="rotation-history-date">${esc(e.date)}</span> <span class="rotation-history-title">${esc(i.title || e.path)}</span> <span class="rotation-history-read">${read ? 'lida' : '—'}</span></li>`;
    }).join('');
  }

  function wireRotation() {
    const open = document.getElementById('rotationOpen');
    if (open) open.addEventListener('click', () => {
      const entry = rotationEntry();
      if (!entry) return;
      const url = obsidianUrl(entry.path);
      try { window.open(url, '_blank'); } catch (e) {}
      copyText(url);
      const msg = document.getElementById('rotationMsg');
      if (msg) msg.textContent = 'Link do Obsidian copiado.';
    });
    const copy = document.getElementById('rotationCopy');
    if (copy) copy.addEventListener('click', async () => {
      const entry = rotationEntry();
      if (!entry) return;
      await copyText(`[[${entry.title}]]`);
      const msg = document.getElementById('rotationMsg');
      if (msg) msg.textContent = 'Wiki-link copiado.';
    });
    const read = document.getElementById('rotationRead');
    if (read) read.addEventListener('click', () => {
      const entry = rotationEntry();
      if (!entry) return;
      const key = `${todayKey()}|${entry.path}`;
      if (!(state.rotation.read || []).includes(key)) {
        if (!state.rotation.read) state.rotation.read = [];
        state.rotation.read.push(key);
      }
      save();
      renderRotation();
    });
  }

  // --- Init ---
  renderGreeting();
  renderWelcomeBack();
  renderTodos();
  renderWater();
  renderWeek();
  renderCalendar();
  renderCare();
  renderTraining();
  renderAreas();
  renderSuggestions();
  loadRotation();
  wireRotation();
  renderDashboard();
  renderSpotify();
  renderTimer();
})();
