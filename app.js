/* Focus XP v13 — Distinct category colors & popup color picker */
(() => {
  'use strict';

  const STORAGE_KEY = 'focus_xp_v3';
  const LEGACY_KEYS = ['focus_xp_v2', 'focus_clean_v1', 'focusquest_clean_v1'];

  const PALETTE = [
    '#ef4444', // Red
    '#f97316', // Orange
    '#eab308', // Gold
    '#22c55e', // Green
    '#14b8a6', // Teal
    '#0ea5e9', // Sky Blue
    '#2563eb', // Royal Blue
    '#6366f1', // Indigo
    '#a855f7', // Purple
    '#ec4899', // Pink
    '#a16207', // Bronze
    '#64748b'  // Slate
  ];

  const NUDGE_QUOTES = [
    'Five honest minutes now beats another hour of waiting to feel ready.',
    'Clear one small step first and let momentum carry the rest.',
    'You planned these tasks for a reason—start the clock and finish one.',
    'Unfinished days pile up fast. Reset your pace with a short sprint.',
    'Done beats perfect. Lock in for five minutes right now.'
  ];

  const WIN_QUOTES = [
    'Clean finish! Momentum climbing.',
    'Locked in — keep it rolling.',
    'One more off your plate.',
    'Sharp execution. Nice pace!',
    'Checked off. Stay hot!'
  ];

  // ==================== DATE & FORMAT HELPERS ====================
  function toDateKey(d) {
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  }

  function getTodayKey(offsetDays = 0) {
    const d = new Date();
    d.setHours(12, 0, 0, 0);
    d.setDate(d.getDate() + offsetDays);
    return toDateKey(d);
  }

  function parseDateKey(key) {
    const [y, m, d] = String(key || getTodayKey(0)).split('-').map(Number);
    return new Date(y, (m || 1) - 1, d || 1, 12, 0, 0, 0);
  }

  function formatShortDate(key) {
    if (key === getTodayKey(0)) return 'Today';
    if (key === getTodayKey(1)) return 'Tomorrow';
    if (key === getTodayKey(-1)) return 'Yesterday';
    return parseDateKey(key).toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' });
  }

  function getWeekKeys(anchorKey = getTodayKey(0)) {
    const d = parseDateKey(anchorKey);
    const diff = d.getDay() === 0 ? -6 : 1 - d.getDay();
    const mon = new Date(d);
    mon.setDate(d.getDate() + diff);
    return Array.from({ length: 7 }, (_, i) => {
      const cur = new Date(mon);
      cur.setDate(mon.getDate() + i);
      return toDateKey(cur);
    });
  }

  function fmtMin(m) {
    const n = Math.max(0, Math.round(m || 0));
    if (n < 60) return `${n}m`;
    const h = Math.floor(n / 60);
    const r = n % 60;
    return r ? `${h}h ${r}m` : `${h}h`;
  }

  function fmtHr(m) {
    const h = (m || 0) / 60;
    return Number.isInteger(h) ? `${h}h` : `${h.toFixed(1)}h`;
  }

  function uid(prefix = 'id') {
    return `${prefix}_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
  }

  function esc(str) {
    return String(str ?? '')
      .replaceAll('&', '&amp;')
      .replaceAll('<', '&lt;')
      .replaceAll('>', '&gt;')
      .replaceAll('"', '&quot;')
      .replaceAll("'", '&#39;');
  }

  function slugCatId(name) {
    return name.toLowerCase().trim().replace(/[^a-z0-9]+/g, '_').replace(/^_|_$/g, '') || uid('cat');
  }

  // ==================== DEFAULT STATE & MIGRATION ====================
  function defaultCategories() {
    return [
      { id: 'study',    name: 'Study',    color: '#6366f1', type: 'focus', targetH: 12, lowerH: 8, upperH: 20 },
      { id: 'work',     name: 'Work',     color: '#f59e0b', type: 'focus', targetH: 15, lowerH: 0, upperH: 30 },
      { id: 'research', name: 'Research', color: '#10b981', type: 'focus', targetH: 10, lowerH: 6, upperH: 18 }
    ];
  }

  function createDefaultState() {
    const today = getTodayKey(0);
    const tomorrow = getTodayKey(1);
    return {
      darkTheme: true,
      soundEnabled: true,
      pomoMinutes: 25,
      showTimer: false,
      activeTab: 'day',
      agendaFilter: 'all',
      planDate: today,
      statsGran: 'daily',
      statsIncludeBalance: false,
      heatmapFilter: 'focus',
      rewardFilter: 'available',
      streak: 0,
      lastActiveDate: null,
      lastFlushDate: today,
      lastFlushBatch: null,
      lastLogId: null,
      slackingSnoozeUntil: 0,
      milestonesClaimed: {},
      limitAlertState: {},
      categories: defaultCategories(),
      recentCategoryIds: ['study', 'work', 'research'],
      buckets: [],
      breakPresets: [
        { id: 'bp1', name: 'Coffee Break', minutes: 15 },
        { id: 'bp2', name: 'Walk & Music', minutes: 20 },
        { id: 'bp3', name: 'Watch Episode', minutes: 40 }
      ],
      tasks: [
        {
          id: 't1',
          title: 'Core Concept Notes',
          categoryId: 'study',
          date: today,
          estimatedMinutes: 50,
          loggedMinutes: 0,
          bucketId: '',
          completed: false,
          completedAt: null,
          steps: [
            { id: 's1', text: 'Summarize chapter 3', done: false },
            { id: 's2', text: 'Solve practice set', done: false }
          ]
        },
        {
          id: 't2',
          title: 'Literature Review Draft',
          categoryId: 'research',
          date: today,
          estimatedMinutes: 45,
          loggedMinutes: 0,
          bucketId: '',
          completed: false,
          completedAt: null,
          steps: []
        },
        {
          id: 't3',
          title: 'Sprint Task Planning',
          categoryId: 'work',
          date: today,
          estimatedMinutes: 60,
          loggedMinutes: 0,
          bucketId: '',
          completed: false,
          completedAt: null,
          steps: []
        },
        {
          id: 't4',
          title: 'Outline Research Methods',
          categoryId: 'research',
          date: tomorrow,
          estimatedMinutes: 50,
          loggedMinutes: 0,
          bucketId: '',
          completed: false,
          completedAt: null,
          steps: []
        }
      ],
      archivedTasks: [],
      logs: [],
      timer: {
        mode: 'pomodoro', // 'pomodoro' | 'ignition' | 'stopwatch' | 'break'
        running: false,
        paused: false,
        startedAt: null,
        accumulatedSec: 0,
        targetSec: 25 * 60,
        ignitionNotified: false,
        categoryId: 'study',
        taskId: '',
        breakLabel: ''
      }
    };
  }

  function migrateOld(raw) {
    const old = JSON.parse(raw);
    const fresh = createDefaultState();
    const today = getTodayKey(0);

    fresh.darkTheme = typeof old.darkTheme === 'boolean' ? old.darkTheme : true;
    fresh.soundEnabled = typeof old.soundEnabled === 'boolean' ? old.soundEnabled : true;
    fresh.pomoMinutes = Number(old.pomodoroMinutes || 25);
    fresh.streak = Number(old.streak || 0);
    fresh.lastActiveDate = old.lastActiveDate || null;

    if (old.weeklyLimits) {
      fresh.categories.forEach((c) => {
        if (old.weeklyLimits[c.id]) {
          c.targetH = Number(old.weeklyLimits[c.id].targetH ?? c.targetH);
          c.lowerH = Number(old.weeklyLimits[c.id].lowerH ?? c.lowerH);
          c.upperH = Number(old.weeklyLimits[c.id].upperH ?? c.upperH);
        }
      });
    }

    if (Array.isArray(old.tasks) && old.tasks.length > 0) {
      fresh.tasks = old.tasks.map((t) => ({
        id: t.id || uid('t'),
        title: String(t.title || 'Task'),
        categoryId: fresh.categories.some((c) => c.id === (t.categoryId || t.category)) ? (t.categoryId || t.category) : 'study',
        date: t.date || today,
        estimatedMinutes: Number(t.estimatedMinutes || 25),
        loggedMinutes: Number(t.loggedMinutes || 0),
        bucketId: t.bucketId || '',
        completed: Boolean(t.completed),
        completedAt: t.completedAt || null,
        steps: Array.isArray(t.subtasks || t.steps) ? (t.subtasks || t.steps) : []
      }));
    }

    if (Array.isArray(old.logs)) {
      fresh.logs = old.logs.map((l) => ({
        id: l.id || uid('log'),
        date: l.date || today,
        categoryId: fresh.categories.some((c) => c.id === (l.categoryId || l.category)) ? (l.categoryId || l.category) : 'study',
        minutes: Number(l.minutes || 0),
        taskId: l.taskId || '',
        createdAt: l.createdAt || Date.now()
      }));
    }

    return fresh;
  }

  function loadState() {
    try {
      const cur = localStorage.getItem(STORAGE_KEY);
      if (cur) {
        const parsed = JSON.parse(cur);
        const base = createDefaultState();
        const merged = { ...base, ...parsed, timer: { ...base.timer, ...(parsed.timer || {}) } };
        if (!Array.isArray(merged.categories) || merged.categories.length === 0) merged.categories = base.categories;
        if (!Array.isArray(merged.tasks)) merged.tasks = [];
        if (!Array.isArray(merged.archivedTasks)) merged.archivedTasks = [];
        if (!Array.isArray(merged.buckets)) merged.buckets = [];
        if (!Array.isArray(merged.breakPresets)) merged.breakPresets = base.breakPresets;
        if (!Array.isArray(merged.logs)) merged.logs = [];
        if (!Array.isArray(merged.recentCategoryIds)) merged.recentCategoryIds = merged.categories.map((c) => c.id).slice(0, 6);
        if (!merged.milestonesClaimed) merged.milestonesClaimed = {};
        if (!merged.limitAlertState) merged.limitAlertState = {};
        // Remove legacy auto-seeded "Deep Sprint" bucket cleanly
        if (merged.buckets.some((b) => b.id === 'b_morning' && b.name === 'Deep Sprint')) {
          merged.buckets = merged.buckets.filter((b) => !(b.id === 'b_morning' && b.name === 'Deep Sprint'));
          merged.tasks.forEach((t) => { if (t.bucketId === 'b_morning') t.bucketId = ''; });
        }
        if (typeof merged.showTimer !== 'boolean') merged.showTimer = false;
        if (merged.timer.running && !merged.timer.paused && merged.timer.startedAt) {
          merged.timer.accumulatedSec += Math.max(0, Math.floor((Date.now() - merged.timer.startedAt) / 1000));
          merged.timer.startedAt = Date.now();
        }
        return merged;
      }
      for (const k of LEGACY_KEYS) {
        const raw = localStorage.getItem(k);
        if (raw) {
          const m = migrateOld(raw);
          localStorage.setItem(STORAGE_KEY, JSON.stringify(m));
          return m;
        }
      }
      return createDefaultState();
    } catch (err) {
      console.error('State load error:', err);
      return createDefaultState();
    }
  }

  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (err) {
      console.error('State save error:', err);
    }
  }

  // ==================== RUNTIME STATE ====================
  let state = loadState();
  let timerInterval = null;
  let draftSteps = [];
  let expandedTasks = new Set();
  let planNewCatType = 'focus';
  let logModalCatId = 'study';
  let newCatColor = '#22c55e';
  let draggedTaskId = null;
  let toastTimer = null;
  let dopamineTimer = null;
  let toastUndoFn = null;

  // ==================== AUDIO & HAPTICS ====================
  const AudioFX = (() => {
    let ctx = null;
    const getCtx = () => {
      if (!state.soundEnabled) return null;
      if (!ctx) {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (AC) ctx = new AC();
      }
      if (ctx && ctx.state === 'suspended') ctx.resume().catch(() => {});
      return ctx;
    };
    const tone = (freq, off, dur, type = 'triangle', peak = 0.12) => {
      const c = getCtx();
      if (!c) return;
      const t = c.currentTime + off;
      const osc = c.createOscillator();
      const g = c.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, t);
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(peak, t + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      osc.connect(g);
      g.connect(c.destination);
      osc.start(t);
      osc.stop(t + dur + 0.03);
    };
    return {
      click: () => tone(520, 0, 0.06, 'sine', 0.06),
      drop: () => {
        tone(380, 0, 0.06, 'triangle', 0.09);
        tone(620, 0.04, 0.09, 'sine', 0.08);
      },
      check: () => {
        tone(587.33, 0, 0.09, 'triangle', 0.1);
        tone(880, 0.06, 0.14, 'triangle', 0.11);
      },
      complete: () => {
        tone(523.25, 0, 0.12, 'triangle', 0.13);
        tone(659.25, 0.08, 0.14, 'triangle', 0.13);
        tone(783.99, 0.16, 0.24, 'sine', 0.14);
      },
      dopamine: () => {
        tone(523.25, 0, 0.1, 'triangle', 0.11);
        tone(659.25, 0.06, 0.11, 'triangle', 0.12);
        tone(783.99, 0.12, 0.14, 'triangle', 0.13);
        tone(1046.5, 0.19, 0.34, 'sine', 0.14);
      },
      fanfare: () => {
        tone(196, 0, 0.2, 'triangle', 0.1);
        tone(523.25, 0, 0.16, 'triangle', 0.13);
        tone(659.25, 0.09, 0.18, 'triangle', 0.13);
        tone(783.99, 0.18, 0.24, 'triangle', 0.14);
        tone(1046.5, 0.28, 0.45, 'sine', 0.15);
        tone(1318.5, 0.36, 0.44, 'sine', 0.12);
      },
      ignition: () => {
        tone(440, 0, 0.11, 'triangle', 0.11);
        tone(659.25, 0.09, 0.14, 'triangle', 0.12);
        tone(880, 0.19, 0.26, 'sine', 0.13);
      },
      nudge: () => {
        tone(415, 0, 0.13, 'sawtooth', 0.05);
        tone(311, 0.11, 0.22, 'triangle', 0.1);
        tone(370, 0.26, 0.2, 'triangle', 0.09);
      },
      warn: () => {
        tone(392, 0, 0.14, 'triangle', 0.1);
        tone(293.66, 0.14, 0.22, 'triangle', 0.1);
      }
    };
  })();

  const Haptics = {
    tap: () => { try { navigator.vibrate?.(12); } catch {} },
    celebrate: () => { try { navigator.vibrate?.([26, 36, 40, 30, 95]); } catch {} },
    nudge: () => { try { navigator.vibrate?.([45, 50, 45]); } catch {} }
  };

  // ==================== PARTICLE BURST CANVAS ====================
  const BurstFX = (() => {
    const canvas = document.getElementById('fx-canvas');
    const ctx = canvas.getContext('2d');
    let parts = [];
    let raf = null;

    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    window.addEventListener('resize', resize);
    resize();

    function fire(count = 72, accent = '#6366f1') {
      if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;
      const shell = document.getElementById('app-shell');
      if (shell) {
        shell.classList.remove('impact-shake');
        void shell.offsetWidth;
        shell.classList.add('impact-shake');
        setTimeout(() => shell.classList.remove('impact-shake'), 380);
      }

      const cx = canvas.width / 2;
      const cy = canvas.height * 0.44;
      const colors = [accent, '#10b981', '#38bdf8', '#a78bfa', '#f59e0b', '#f43f5e'];
      for (let i = 0; i < count; i++) {
        const ang = Math.random() * Math.PI * 2;
        const spd = 3.2 + Math.random() * 9.5;
        parts.push({
          x: cx,
          y: cy,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd - 3.1,
          s: 4 + Math.random() * 5,
          r: Math.random() * Math.PI * 2,
          vr: (Math.random() - 0.5) * 0.25,
          c: colors[i % colors.length],
          a: 1,
          d: 0.011 + Math.random() * 0.013,
          kind: i % 4 === 0 ? 'diamond' : 'rect'
        });
      }
      if (!raf) step();
    }

    function step() {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      parts = parts.filter((p) => p.a > 0.02);
      for (const p of parts) {
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.21;
        p.vx *= 0.985;
        p.r += p.vr;
        p.a -= p.d;

        ctx.save();
        ctx.globalAlpha = Math.max(0, p.a);
        ctx.translate(p.x, p.y);
        ctx.rotate(p.r);
        ctx.fillStyle = p.c;
        if (p.kind === 'diamond') {
          ctx.beginPath();
          ctx.moveTo(0, -p.s);
          ctx.lineTo(p.s * 0.65, 0);
          ctx.lineTo(0, p.s);
          ctx.lineTo(-p.s * 0.65, 0);
          ctx.closePath();
          ctx.fill();
        } else {
          ctx.fillRect(-p.s * 0.6, -p.s * 0.35, p.s * 1.2, p.s * 0.7);
        }
        ctx.restore();
      }
      if (parts.length) raf = requestAnimationFrame(step);
      else {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        raf = null;
      }
    }

    return { fire };
  })();

  // ==================== DISTINCT ANIMATED SVG GRAPHICS (NO EMOJIS) ====================
  function celebrationGraphicSvg(color = '#10b981') {
    return victoryGraphicSvg(color);
  }

  function victoryGraphicSvg(color = '#10b981') {
    return `
      <div class="relative w-32 h-32 mx-auto flex items-center justify-center">
        <div class="shockwave-ring absolute inset-2 rounded-full border-2" style="border-color:${color};"></div>
        <div class="shockwave-ring-delay absolute inset-4 rounded-full border-2" style="border-color:#f59e0b;"></div>
        <svg class="spin-rays absolute inset-0 w-full h-full opacity-45" viewBox="0 0 120 120" aria-hidden="true">
          <g transform="translate(60 60)">
            ${Array.from({ length: 12 }, (_, i) =>
              `<line x1="0" y1="-34" x2="0" y2="-54" stroke="${i % 2 === 0 ? color : '#fbbf24'}" stroke-width="2.6" stroke-linecap="round" transform="rotate(${i * 30})" />`
            ).join('')}
          </g>
        </svg>
        <div class="relative z-10 w-20 h-20 rounded-3xl flex items-center justify-center shadow-xl float-y" style="background: linear-gradient(135deg, ${color}, #0ea5e9);">
          <svg width="38" height="38" viewBox="0 0 24 24" fill="none" stroke="#ffffff" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <path d="M12 3l2.4 5.2L20 9l-4.2 3.8L17 19l-5-3-5 3 1.2-6.2L4 9l5.6-.8z" />
          </svg>
        </div>
      </div>
    `;
  }

  function logRippleSvg(color = '#6366f1') {
    return `
      <div class="relative w-28 h-28 mx-auto flex items-center justify-center">
        <div class="radar-ring absolute inset-3 rounded-full border-2" style="border-color:${color};"></div>
        <div class="radar-ring-delay absolute inset-5 rounded-full border" style="border-color:#38bdf8;"></div>
        <div class="relative z-10 w-18 h-18 rounded-2xl flex items-center justify-center shadow-lg spark-bounce" style="width:4.5rem;height:4.5rem;background: linear-gradient(135deg, ${color}, #38bdf8);">
          <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="#ffffff" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <circle cx="12" cy="12" r="9" />
            <polyline points="8.5 12.5 11 15 16 9.5" />
          </svg>
        </div>
      </div>
    `;
  }

  function nudgeRadarSvg() {
    return `
      <div class="relative w-24 h-24 mx-auto flex items-center justify-center">
        <div class="radar-ring absolute inset-2 rounded-full border-2 border-rose-500/70"></div>
        <div class="radar-ring-delay absolute inset-4 rounded-full border border-amber-400/60"></div>
        <div class="relative z-10 w-16 h-16 rounded-2xl flex items-center justify-center shadow-lg icon-beat" style="background: linear-gradient(135deg, #f43f5e, #f59e0b);">
          <svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="#ffffff" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2" />
          </svg>
        </div>
      </div>
    `;
  }

  function limitShieldSvg(exceeded = false) {
    const col = exceeded ? '#f43f5e' : '#f59e0b';
    const col2 = exceeded ? '#fb7185' : '#fbbf24';
    return `
      <div class="relative w-20 h-20 mx-auto flex items-center justify-center">
        <div class="radar-ring absolute inset-1 rounded-2xl border-2" style="border-color:${col};"></div>
        <div class="relative z-10 w-14 h-14 rounded-2xl flex items-center justify-center shadow-lg spark-bounce" style="background: linear-gradient(135deg, ${col}, ${col2});">
          <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#ffffff" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
            <line x1="12" y1="8" x2="12" y2="12" />
            <line x1="12" y1="16" x2="12.01" y2="16" />
          </svg>
        </div>
      </div>
    `;
  }

  function emptyStateSvg() {
    return `
      <svg class="w-14 h-14 mx-auto opacity-35 text-muted mb-2" viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
        <rect x="12" y="14" width="40" height="38" rx="8" />
        <line x1="20" y1="26" x2="44" y2="26" />
        <line x1="20" y1="35" x2="36" y2="35" />
        <circle cx="48" cy="16" r="5" fill="var(--bg-surface)" />
      </svg>
    `;
  }

  // ==================== DOPAMINE POPUP, TOAST & MODAL ====================
  function showDopaminePop(taskTitle, doneCount, totalCount, catColor = '#10b981', extraNote = '') {
    const el = document.getElementById('dopamine-pop');
    const body = document.getElementById('dopamine-pop-body');
    if (!el || !body) return;
    const cheer = WIN_QUOTES[Math.floor(Math.random() * WIN_QUOTES.length)];
    const pct = totalCount > 0 ? Math.round((doneCount / totalCount) * 100) : 100;
    body.innerHTML = `
      <div class="relative w-11 h-11 rounded-xl flex items-center justify-center shrink-0 spark-bounce" style="background: linear-gradient(135deg, ${catColor}, #10b981);">
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#ffffff" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <polyline points="20 6 9 17 4 12" />
        </svg>
      </div>
      <div class="flex-1 min-w-0 space-y-1">
        <div class="flex items-center justify-between gap-2">
          <span class="text-xs font-extrabold text-emerald-500 truncate">${esc(cheer)}</span>
          <span class="text-[11px] font-mono font-bold tabular-nums text-primary shrink-0">${doneCount}/${totalCount}</span>
        </div>
        <div class="text-xs font-semibold text-primary truncate">${esc(taskTitle)}</div>
        <div class="w-full h-1.5 rounded-full app-subtle overflow-hidden">
          <div class="h-full rounded-full transition-all duration-500 momentum-fill" style="width:${pct}%; background: linear-gradient(90deg, ${catColor}, #10b981);"></div>
        </div>
        ${extraNote ? `<div class="text-[10px] font-mono text-muted truncate">${esc(extraNote)}</div>` : ''}
      </div>
    `;
    el.classList.remove('hidden', 'dopamine-hide', 'dopamine-show');
    void el.offsetWidth;
    el.classList.add('dopamine-show');
    clearTimeout(dopamineTimer);
    dopamineTimer = setTimeout(hideDopaminePop, 3400);
  }

  function hideDopaminePop() {
    const el = document.getElementById('dopamine-pop');
    if (!el || el.classList.contains('hidden')) return;
    clearTimeout(dopamineTimer);
    el.classList.remove('dopamine-show');
    el.classList.add('dopamine-hide');
    dopamineTimer = setTimeout(() => {
      el.classList.add('hidden');
      el.classList.remove('dopamine-hide');
    }, 240);
  }

  function showToast(text, undoLabel = '', onUndo = null, ms = 5000) {
    const el = document.getElementById('toast');
    document.getElementById('toast-text').textContent = text;
    const btn = document.getElementById('toast-undo');
    if (undoLabel && typeof onUndo === 'function') {
      btn.textContent = undoLabel;
      btn.classList.remove('hidden');
      toastUndoFn = onUndo;
      btn.onclick = () => {
        const fn = toastUndoFn;
        hideToast();
        fn?.();
      };
    } else {
      btn.classList.add('hidden');
      toastUndoFn = null;
    }
    el.classList.remove('hidden');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(hideToast, ms);
  }

  function hideToast() {
    document.getElementById('toast').classList.add('hidden');
    clearTimeout(toastTimer);
  }

  function openModal(html, variant = 'default') {
    const card = document.getElementById('modal-card');
    card.classList.remove('anim-pop-in', 'modal-celebrate', 'modal-log', 'modal-nudge', 'modal-warn');
    void card.offsetWidth;
    if (variant === 'celebrate') card.classList.add('modal-celebrate');
    else if (variant === 'log') card.classList.add('modal-log');
    else if (variant === 'nudge') card.classList.add('modal-nudge');
    else if (variant === 'warn') card.classList.add('modal-warn');
    else card.classList.add('anim-pop-in');

    document.getElementById('modal-body').innerHTML = html;
    document.getElementById('modal-backdrop').classList.remove('hidden');
    refreshIcons();
  }

  function closeModal() {
    document.getElementById('modal-backdrop').classList.add('hidden');
  }

  function handleModalBackdrop(e) {
    if (e.target.id === 'modal-backdrop') closeModal();
  }

  function refreshIcons() {
    if (window.lucide?.createIcons) window.lucide.createIcons();
  }

  // ==================== CATEGORY HELPERS ====================
  function getCat(id) {
    return state.categories.find((c) => c.id === id) || state.categories[0] || { id: 'study', name: 'Study', color: '#6366f1', type: 'focus', targetH: 0, lowerH: 0, upperH: 0 };
  }

  function getFocusCats() {
    return state.categories.filter((c) => c.type === 'focus');
  }

  function getBalanceCats() {
    return state.categories.filter((c) => c.type === 'balance');
  }

  function touchRecentCategory(catId) {
    state.recentCategoryIds = [catId, ...state.recentCategoryIds.filter((id) => id !== catId)].slice(0, 6);
  }

  function findOrCreateCategoryByName(rawName, preferredType = 'focus') {
    const name = String(rawName || '').trim().replace(/\s+/g, ' ');
    if (!name) return state.categories[0];
    const existing = state.categories.find((c) => c.name.toLowerCase() === name.toLowerCase());
    if (existing) {
      touchRecentCategory(existing.id);
      return existing;
    }
    const usedColors = new Set(state.categories.map((c) => c.color));
    const color = PALETTE.find((p) => !usedColors.has(p)) || PALETTE[state.categories.length % PALETTE.length];
    let id = slugCatId(name);
    if (state.categories.some((c) => c.id === id)) id = uid('cat');
    const type = preferredType === 'balance' ? 'balance' : 'focus';
    const created = { id, name, color, type, targetH: 5, lowerH: 0, upperH: 15 };
    state.categories.push(created);
    touchRecentCategory(id);
    return created;
  }

  function setPlanNewCatType(type) {
    planNewCatType = type === 'balance' ? 'balance' : 'focus';
    const f = document.getElementById('plan-new-type-focus');
    const b = document.getElementById('plan-new-type-balance');
    if (f) f.className = `px-2.5 py-1 rounded-md font-semibold ${planNewCatType === 'focus' ? 'seg-active' : 'seg-idle'}`;
    if (b) b.className = `px-2.5 py-1 rounded-md font-semibold ${planNewCatType === 'balance' ? 'seg-active' : 'seg-idle'}`;
    AudioFX.click();
  }

  function updatePlanNewCatHint() {
    const inp = document.getElementById('plan-cat-input');
    const row = document.getElementById('plan-new-cat-row');
    if (!inp || !row) return;
    const raw = inp.value.trim();
    const exists = raw && state.categories.some((c) => c.name.toLowerCase() === raw.toLowerCase());
    row.classList.toggle('hidden', !raw || Boolean(exists));
  }

  function touchStreak() {
    const today = getTodayKey(0);
    if (state.lastActiveDate === today) return;
    state.streak = state.lastActiveDate === getTodayKey(-1) ? (state.streak || 0) + 1 : 1;
    state.lastActiveDate = today;
  }

  function openCategoriesModal() {
    AudioFX.click();
    const rows = state.categories.map((c) => `
      <div class="py-2.5 flex items-center justify-between gap-2">
        <div class="flex items-center gap-2 min-w-0 flex-1">
          <button type="button" data-cat-id="${esc(c.id)}" onclick="openColorPickerModal(this.dataset.catId)" title="Pick color" aria-label="Pick color for ${esc(c.name)}" class="w-6 h-6 rounded-full shrink-0 ring-2 ring-white/20 hover:ring-white/70 hover:scale-110 transition-all shadow-sm" style="background:${c.color}"></button>
          <input type="text" value="${esc(c.name)}" maxlength="24" data-cat-id="${esc(c.id)}" onchange="renameCategory(this.dataset.catId, this.value)" aria-label="Rename ${esc(c.name)}" class="app-input flex-1 min-w-0 min-h-[34px] px-2.5 rounded-lg text-sm font-semibold" />
        </div>
        <div class="flex items-center gap-1.5 shrink-0">
          <button type="button" onclick="toggleCategoryType('${c.id}')" class="min-h-[32px] px-2.5 rounded-lg app-subtle text-[11px] font-semibold ${c.type === 'focus' ? 'text-accent' : 'text-secondary'} whitespace-nowrap">
            ${c.type === 'focus' ? 'Focus' : 'Balance'}
          </button>
          ${state.categories.length > 1 ? `
            <button type="button" onclick="deleteCategory('${c.id}')" aria-label="Delete" class="min-h-[32px] min-w-[32px] rounded-lg text-muted hover:text-rose-500 flex items-center justify-center">
              <i data-lucide="trash-2" class="w-4 h-4"></i>
            </button>
          ` : ''}
        </div>
      </div>
    `).join('');

    openModal(`
      <div class="space-y-4">
        <h3 class="text-lg font-bold pr-8">Categories</h3>
        <form onsubmit="handleAddCategory(event)" class="space-y-3">
          <div class="flex gap-2">
            <button type="button" onclick="openColorPickerModal('__new__')" title="Pick color" aria-label="Pick new category color" class="w-10 h-10 rounded-xl shrink-0 ring-2 ring-white/20 hover:scale-105 transition-transform shadow-sm flex items-center justify-center" style="background:${newCatColor}">
              <i data-lucide="palette" class="w-4 h-4 text-white drop-shadow"></i>
            </button>
            <input id="new-cat-name" type="text" required maxlength="24" placeholder="Name" class="app-input flex-1 min-w-0 min-h-[40px] px-3 rounded-xl text-sm" />
            <select id="new-cat-type" class="clean-select app-input min-h-[40px] px-3 rounded-xl text-xs font-semibold shrink-0">
              <option value="focus">Focus</option>
              <option value="balance">Balance</option>
            </select>
          </div>
          <div class="flex items-center justify-between gap-2">
            <button type="button" onclick="openColorPickerModal('__new__')" class="inline-flex items-center gap-2 text-xs font-medium text-secondary hover:text-primary">
              <span class="w-3 h-3 rounded-full" style="background:${newCatColor}"></span>
              <span class="font-mono uppercase text-[11px]">${esc(newCatColor)}</span>
              <span class="text-accent font-semibold">Pick color</span>
            </button>
            <button type="submit" class="min-h-[38px] px-4 rounded-xl text-xs font-bold text-white" style="background: linear-gradient(135deg, var(--accent), var(--accent-2));">Add</button>
          </div>
        </form>
        <div class="divide-y app-divider max-h-60 overflow-y-auto">${rows}</div>
      </div>
    `);
  }

  function openColorPickerModal(catId) {
    AudioFX.click();
    const isNew = catId === '__new__';
    const cat = isNew ? null : state.categories.find((x) => x.id === catId);
    if (!isNew && !cat) return;
    const current = String(isNew ? newCatColor : cat.color).toLowerCase();
    const title = isNew ? 'New Category Color' : `Color · ${cat.name}`;

    const grid = PALETTE.map((col) => {
      const selected = current === col.toLowerCase();
      return `
        <button type="button" data-cat-id="${esc(catId)}" data-color="${col}" onclick="pickCategoryColor(this.dataset.catId, this.dataset.color)" aria-label="Color ${col}" class="h-11 rounded-xl flex items-center justify-center transition-transform hover:scale-105 ${selected ? 'shadow-lg' : 'shadow-sm'}" style="background:${col};${selected ? ' outline: 2.5px solid var(--text-primary); outline-offset: 2px;' : ''}">
          ${selected ? '<i data-lucide="check" class="w-5 h-5 text-white drop-shadow"></i>' : ''}
        </button>
      `;
    }).join('');

    openModal(`
      <div class="space-y-4">
        <div class="flex items-center gap-2 pr-8">
          <button type="button" onclick="openCategoriesModal()" aria-label="Back" class="min-h-[34px] min-w-[34px] rounded-xl app-subtle text-secondary hover:text-primary flex items-center justify-center shrink-0">
            <i data-lucide="arrow-left" class="w-4 h-4"></i>
          </button>
          <h3 class="text-base font-bold truncate">${esc(title)}</h3>
        </div>
        <div class="grid grid-cols-4 gap-2.5">${grid}</div>
        <div class="pt-3 border-t app-divider flex items-center justify-between gap-3">
          <label class="flex items-center gap-2.5 cursor-pointer flex-1 min-w-0">
            <input id="custom-color-input" type="color" value="${/^#[0-9a-f]{6}$/i.test(current) ? current : '#6366f1'}" oninput="document.getElementById('custom-color-hex').textContent = this.value.toUpperCase()" class="w-10 h-10 rounded-xl border-0 bg-transparent cursor-pointer shrink-0 p-0" />
            <div class="min-w-0">
              <div class="text-xs font-semibold text-primary">Custom Color</div>
              <div id="custom-color-hex" class="text-[11px] font-mono text-muted uppercase">${esc(current)}</div>
            </div>
          </label>
          <button type="button" data-cat-id="${esc(catId)}" onclick="pickCategoryColor(this.dataset.catId, document.getElementById('custom-color-input').value)" class="min-h-[38px] px-4 rounded-xl text-xs font-bold text-white shrink-0" style="background: linear-gradient(135deg, var(--accent), var(--accent-2));">Apply</button>
        </div>
      </div>
    `);
  }

  function pickCategoryColor(catId, color) {
    const clean = /^#[0-9a-f]{6}$/i.test(String(color || '')) ? String(color).toLowerCase() : PALETTE[0];
    if (catId === '__new__') {
      newCatColor = clean;
      AudioFX.click();
      openCategoriesModal();
      return;
    }
    const c = state.categories.find((x) => x.id === catId);
    if (!c) return;
    c.color = clean;
    saveState();
    AudioFX.click();
    openCategoriesModal();
    renderAll();
  }

  function handleAddCategory(e) {
    e.preventDefault();
    const name = document.getElementById('new-cat-name').value.trim();
    const type = document.getElementById('new-cat-type').value === 'balance' ? 'balance' : 'focus';
    const color = newCatColor || PALETTE[0];
    if (!name) return;
    const exists = state.categories.find((c) => c.name.toLowerCase() === name.toLowerCase());
    if (exists) {
      exists.type = type;
      exists.color = color;
    } else {
      let id = slugCatId(name);
      if (state.categories.some((c) => c.id === id)) id = uid('cat');
      state.categories.push({ id, name, color, type, targetH: 5, lowerH: 0, upperH: 15 });
      touchRecentCategory(id);
    }
    // Rotate next default color so consecutive new categories look distinct
    const nextIdx = (PALETTE.indexOf(color) + 1) % PALETTE.length;
    newCatColor = PALETTE[nextIdx];
    saveState();
    AudioFX.click();
    openCategoriesModal();
    renderAll();
  }

  function toggleCategoryType(id) {
    const c = state.categories.find((x) => x.id === id);
    if (!c) return;
    c.type = c.type === 'focus' ? 'balance' : 'focus';
    if (c.type === 'balance' && state.timer.categoryId === id) {
      const next = getFocusCats()[0];
      if (next) state.timer.categoryId = next.id;
    }
    saveState();
    AudioFX.click();
    openCategoriesModal();
    renderAll();
  }

  function renameCategory(id, rawName) {
    const c = state.categories.find((x) => x.id === id);
    const name = String(rawName || '').trim();
    if (!c || !name) {
      openCategoriesModal();
      return;
    }
    c.name = name;
    saveState();
    AudioFX.click();
    renderAll();
    showToast(`Renamed to ${name}`, '', null, 1800);
  }

  function cycleCategoryColor(id) {
    openColorPickerModal(id);
  }

  function deleteCategory(id) {
    if (state.categories.length <= 1) return;
    state.categories = state.categories.filter((c) => c.id !== id);
    state.recentCategoryIds = state.recentCategoryIds.filter((x) => x !== id);
    const fallback = state.categories[0].id;
    state.tasks.forEach((t) => { if (t.categoryId === id) t.categoryId = fallback; });
    if (state.timer.categoryId === id) state.timer.categoryId = (getFocusCats()[0] || state.categories[0]).id;
    saveState();
    AudioFX.click();
    openCategoriesModal();
    renderAll();
  }

  // ==================== FOCUS BUCKETS & EARNED BREAKS ====================
  function openNewBucketModal() {
    AudioFX.click();
    const presetOpts = state.breakPresets.map((p) =>
      `<button type="button" data-name="${esc(p.name)}" data-mins="${p.minutes}" onclick="fillBucketPreset(this.dataset.name, Number(this.dataset.mins))" class="px-2.5 py-1 rounded-lg app-subtle text-xs font-medium text-secondary hover:text-primary whitespace-nowrap">${esc(p.name)} · ${p.minutes}m</button>`
    ).join('');

    openModal(`
      <form onsubmit="handleAddBucket(event)" class="space-y-4">
        <h3 class="text-lg font-bold pr-8">New Focus Bucket</h3>
        <input id="bucket-name" type="text" required maxlength="32" placeholder="Bucket name" class="app-input w-full min-h-[42px] px-3.5 rounded-xl text-sm" />
        <div class="grid grid-cols-3 gap-2">
          <input id="bucket-break-name" type="text" required maxlength="36" placeholder="Break reward" class="col-span-2 app-input min-h-[42px] px-3.5 rounded-xl text-sm" />
          <input id="bucket-break-mins" type="number" min="5" max="120" step="5" value="15" class="app-input min-h-[42px] px-3 rounded-xl text-sm font-mono text-center" />
        </div>
        ${presetOpts ? `<div class="flex flex-wrap gap-1.5">${presetOpts}</div>` : ''}
        <button type="submit" class="w-full min-h-[44px] rounded-xl text-sm font-bold text-white" style="background: linear-gradient(135deg, var(--accent), var(--accent-2));">Create Bucket</button>
      </form>
    `);
  }

  function fillBucketPreset(name, mins) {
    document.getElementById('bucket-break-name').value = name;
    document.getElementById('bucket-break-mins').value = mins;
  }

  function handleAddBucket(e) {
    e.preventDefault();
    const name = document.getElementById('bucket-name').value.trim();
    const breakName = document.getElementById('bucket-break-name').value.trim();
    const breakMinutes = Math.max(5, Math.min(120, parseInt(document.getElementById('bucket-break-mins').value, 10) || 15));
    if (!name || !breakName) return;
    state.buckets.push({
      id: uid('b'),
      name,
      breakName,
      breakMinutes,
      date: getTodayKey(0),
      unlocked: false,
      claimed: false
    });
    saveState();
    AudioFX.click();
    closeModal();
    renderAll();
  }

  function deleteBucket(bucketId) {
    state.buckets = state.buckets.filter((b) => b.id !== bucketId);
    state.tasks.forEach((t) => { if (t.bucketId === bucketId) t.bucketId = ''; });
    saveState();
    AudioFX.click();
    renderAll();
  }

  function assignTaskToBucket(taskId, bucketId) {
    const task = state.tasks.find((t) => t.id === taskId);
    if (!task) return;
    task.bucketId = bucketId || '';
    saveState();
    AudioFX.drop();
    Haptics.tap();
    renderAll();
    if (bucketId) {
      const b = state.buckets.find((x) => x.id === bucketId);
      if (b) showToast(`Added to ${b.name}`, '', null, 2200);
    }
  }

  function checkBucketUnlock(bucketId) {
    if (!bucketId) return null;
    const b = state.buckets.find((x) => x.id === bucketId);
    if (!b || b.unlocked) return null;
    const members = state.tasks.filter((t) => t.bucketId === bucketId);
    if (members.length > 0 && members.every((t) => t.completed)) {
      b.unlocked = true;
      b.unlockedAt = Date.now();
      return b;
    }
    return null;
  }

  function showBreakCelebration(bucket) {
    AudioFX.fanfare();
    Haptics.celebrate();
    BurstFX.fire(110, '#10b981');
    openModal(`
      <div class="text-center space-y-4 py-2">
        ${celebrationGraphicSvg('#10b981')}
        <div>
          <div class="text-xs font-bold text-emerald-500">Break Earned</div>
          <h3 class="text-2xl font-bold text-primary mt-1">${esc(bucket.breakName)}</h3>
          <p class="text-sm font-mono tabular-nums text-secondary mt-1">${esc(bucket.name)} · ${bucket.breakMinutes}m</p>
        </div>
        <div class="flex gap-2">
          <button type="button" onclick="startBreakFromBucket('${bucket.id}')" class="flex-1 min-h-[46px] rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-sm font-bold">Start Break</button>
          <button type="button" onclick="closeModal()" class="min-h-[46px] px-4 rounded-xl app-subtle text-xs font-semibold text-secondary">Later</button>
        </div>
      </div>
    `, 'celebrate');
  }

  function startBreakFromBucket(bucketId) {
    const b = state.buckets.find((x) => x.id === bucketId);
    if (!b) return;
    b.claimed = true;
    state.timer = {
      mode: 'break',
      running: true,
      paused: false,
      startedAt: Date.now(),
      accumulatedSec: 0,
      targetSec: (b.breakMinutes || 15) * 60,
      ignitionNotified: false,
      categoryId: state.timer.categoryId,
      taskId: '',
      breakLabel: b.breakName
    };
    saveState();
    closeModal();
    ensureTimerLoop();
    AudioFX.click();
    if (state.activeTab !== 'day') switchTab('day');
    else renderAll();
  }

  function claimBreak(bucketId) {
    const b = state.buckets.find((x) => x.id === bucketId);
    if (!b) return;
    b.claimed = true;
    saveState();
    renderAll();
    showBreakCelebration(b);
  }

  function handleAddBreakPreset(e) {
    e.preventDefault();
    const nEl = document.getElementById('preset-name') || document.getElementById('reward-break-name');
    const mEl = document.getElementById('preset-mins') || document.getElementById('reward-break-mins');
    if (!nEl) return;
    const name = nEl.value.trim();
    const minutes = Math.max(5, Math.min(120, parseInt(mEl?.value, 10) || 15));
    if (!name) return;
    state.breakPresets.push({ id: uid('bp'), name, minutes });
    nEl.value = '';
    saveState();
    AudioFX.click();
    renderRewards();
  }

  function deleteBreakPreset(id) {
    state.breakPresets = state.breakPresets.filter((p) => p.id !== id);
    saveState();
    renderRewards();
  }

  // ==================== DRAG & DROP HANDLERS ====================
  function onTaskDragStart(e, taskId) {
    draggedTaskId = taskId;
    e.currentTarget.classList.add('dragging');
    e.dataTransfer?.setData('text/plain', taskId);
    if (e.dataTransfer) e.dataTransfer.effectAllowed = 'move';
  }

  function onTaskDragEnd(e) {
    e.currentTarget.classList.remove('dragging');
    document.querySelectorAll('.bucket-drop').forEach((el) => el.classList.remove('drag-over'));
    draggedTaskId = null;
  }

  function onBucketDragOver(e) {
    e.preventDefault();
    e.currentTarget.classList.add('drag-over');
  }

  function onBucketDragLeave(e) {
    e.currentTarget.classList.remove('drag-over');
  }

  function onBucketDrop(e, bucketId) {
    e.preventDefault();
    e.currentTarget.classList.remove('drag-over');
    const taskId = draggedTaskId || e.dataTransfer?.getData('text/plain');
    if (taskId) assignTaskToBucket(taskId, bucketId);
  }

  function openAssignBucketModal(taskId) {
    const task = state.tasks.find((t) => t.id === taskId);
    if (!task) return;
    const todayBuckets = state.buckets.filter((b) => !b.claimed);
    const items = todayBuckets.map((b) => `
      <button type="button" onclick="assignTaskToBucket('${taskId}', '${b.id}'); closeModal();" class="w-full py-2.5 px-3 rounded-xl flex items-center justify-between text-left hover:opacity-90 ${task.bucketId === b.id ? 'nav-btn-active' : 'app-subtle'}">
        <span class="text-sm font-semibold">${esc(b.name)}</span>
        <span class="text-xs font-mono text-muted">${esc(b.breakName)} · ${b.breakMinutes}m</span>
      </button>
    `).join('');
    openModal(`
      <div class="space-y-3">
        <h3 class="text-base font-bold pr-8 truncate">${esc(task.title)}</h3>
        <div class="space-y-2">
          ${items || '<p class="text-xs text-muted">No buckets yet.</p>'}
          ${task.bucketId ? `<button type="button" onclick="assignTaskToBucket('${taskId}', ''); closeModal();" class="w-full py-2 rounded-xl text-xs font-semibold text-rose-500 app-subtle">Remove from bucket</button>` : ''}
        </div>
        <button type="button" onclick="openNewBucketModal()" class="w-full min-h-[40px] rounded-xl text-xs font-bold text-white" style="background: linear-gradient(135deg, var(--accent), var(--accent-2));">+ New Bucket</button>
      </div>
    `);
  }

  // ==================== DAILY FLUSH WITH UNDO ====================
  function runAutoDailyFlush() {
    const today = getTodayKey(0);
    if (state.lastFlushDate && state.lastFlushDate < today) {
      const doneOld = state.tasks.filter((t) => t.completed && t.date < today);
      if (doneOld.length > 0) {
        const ids = new Set(doneOld.map((t) => t.id));
        state.tasks = state.tasks.filter((t) => !ids.has(t.id));
        doneOld.forEach((t) => {
          if (!state.archivedTasks.some((a) => a.id === t.id)) state.archivedTasks.push(t);
        });
        state.lastFlushBatch = doneOld;
        state.lastFlushDate = today;
        saveState();
        setTimeout(() => showToast(`Flushed ${doneOld.length} done`, 'Undo', undoFlush, 8000), 400);
      } else {
        state.lastFlushDate = today;
        saveState();
      }
    }
  }

  function flushCompleted() {
    const today = getTodayKey(0);
    const done = state.tasks.filter((t) => t.completed && t.date <= today);
    if (!done.length) return;
    const ids = new Set(done.map((t) => t.id));
    state.tasks = state.tasks.filter((t) => !ids.has(t.id));
    done.forEach((t) => {
      if (!state.archivedTasks.some((a) => a.id === t.id)) state.archivedTasks.push(t);
    });
    if (ids.has(state.timer.taskId)) state.timer.taskId = '';
    state.lastFlushBatch = done;
    saveState();
    AudioFX.click();
    renderAll();
    showToast(`Flushed ${done.length} done`, 'Undo', undoFlush, 8000);
  }

  function undoFlush() {
    if (!state.lastFlushBatch?.length) return;
    const ids = new Set(state.lastFlushBatch.map((t) => t.id));
    state.archivedTasks = state.archivedTasks.filter((t) => !ids.has(t.id));
    state.lastFlushBatch.forEach((t) => {
      if (!state.tasks.some((x) => x.id === t.id)) state.tasks.unshift(t);
    });
    state.lastFlushBatch = null;
    saveState();
    AudioFX.click();
    renderAll();
  }

  // ==================== WEEKLY LIMITS & SLACKING DETECTION ====================
  function weeklyMinutesByCat(anchorKey = getTodayKey(0)) {
    const wk = new Set(getWeekKeys(anchorKey));
    const map = {};
    state.categories.forEach((c) => { map[c.id] = 0; });
    state.logs.forEach((l) => {
      if (wk.has(l.date) && map[l.categoryId] !== undefined) map[l.categoryId] += l.minutes;
    });
    return map;
  }

  function evalLimits() {
    const totals = weeklyMinutesByCat();
    return state.categories.map((c) => {
      const actualMin = totals[c.id] || 0;
      const actualH = actualMin / 60;
      let status = 'ok';
      let msg = '';
      if (c.upperH > 0 && actualH > c.upperH) {
        status = 'exceeded';
        msg = `${c.name} over ${c.upperH}h limit (${fmtHr(actualMin)})`;
      } else if (c.upperH > 0 && actualH >= c.upperH * 0.85) {
        status = 'approaching';
        msg = `${c.name} near ${c.upperH}h limit (${fmtHr(actualMin)})`;
      } else if (c.lowerH > 0 && actualH < c.lowerH) {
        status = 'below';
        msg = `${c.name} below ${c.lowerH}h min (${fmtHr(actualMin)})`;
      }
      return { cat: c, actualMin, actualH, status, msg };
    });
  }

  function maybeLimitPopup(catId) {
    const wkStart = getWeekKeys()[0];
    const row = evalLimits().find((r) => r.cat.id === catId);
    if (!row || (row.status !== 'approaching' && row.status !== 'exceeded')) return;
    const key = `${wkStart}_${catId}`;
    if (state.limitAlertState[key] === row.status) return;
    state.limitAlertState[key] = row.status;
    saveState();

    AudioFX.warn();
    Haptics.nudge();
    openModal(`
      <div class="text-center space-y-4 py-1">
        ${limitShieldSvg(row.status === 'exceeded')}
        <div>
          <div class="text-xs font-extrabold uppercase tracking-wider ${row.status === 'exceeded' ? 'text-rose-500' : 'text-amber-500'}">${row.status === 'exceeded' ? 'Limit Exceeded' : 'Approaching Limit'}</div>
          <h3 class="text-xl font-bold mt-1">${esc(row.cat.name)}</h3>
          <p class="text-sm text-secondary mt-1.5 leading-relaxed">${esc(row.msg)}</p>
        </div>
        <button type="button" onclick="closeModal()" class="w-full min-h-[44px] rounded-xl text-sm font-bold text-white ${row.status === 'exceeded' ? 'bg-rose-500 hover:bg-rose-400' : 'bg-amber-500 hover:bg-amber-400'}">Got it</button>
      </div>
    `, 'warn');
  }

  function openLimitsModal() {
    AudioFX.click();
    const rows = evalLimits().map((r) => {
      const tone = r.status === 'exceeded' ? 'text-rose-500'
        : r.status === 'approaching' ? 'text-amber-500'
          : r.status === 'below' ? 'text-sky-500' : 'text-emerald-500';
      const lbl = r.status === 'exceeded' ? 'Over' : r.status === 'approaching' ? 'Near' : r.status === 'below' ? 'Low' : 'OK';
      return `
        <div class="py-2.5 flex items-center justify-between gap-2 text-xs">
          <div class="flex items-center gap-2 min-w-0">
            <span class="w-2.5 h-2.5 rounded-full shrink-0" style="background:${r.cat.color}"></span>
            <span class="font-semibold text-sm truncate">${esc(r.cat.name)}</span>
            <span class="font-semibold ${tone}">· ${lbl}</span>
          </div>
          <span class="font-mono tabular-nums text-secondary shrink-0">${fmtHr(r.actualMin)} / ${r.cat.targetH}h</span>
        </div>
      `;
    }).join('');
    openModal(`
      <div class="space-y-4">
        <h3 class="text-lg font-bold pr-8">Weekly Limits</h3>
        <div class="divide-y app-divider">${rows}</div>
        <button type="button" onclick="closeModal(); switchTab('plan');" class="w-full min-h-[42px] rounded-xl app-subtle text-xs font-bold text-primary">Edit Limits</button>
      </div>
    `);
  }

  function detectSlacking() {
    const today = getTodayKey(0);
    const now = new Date();
    const hour = now.getHours() + now.getMinutes() / 60;
    const reasons = [];

    const overdue = state.tasks.filter((t) => t.date < today && !t.completed);
    if (overdue.length) {
      reasons.push({ title: `${overdue.length} overdue`, detail: overdue[0].title });
    }

    const focusIds = new Set(getFocusCats().map((c) => c.id));
    const quotaMin = Math.round((getFocusCats().reduce((s, c) => s + (c.targetH || 0), 0) * 60) / 7);
    const loggedMin = state.logs.filter((l) => l.date === today && focusIds.has(l.categoryId)).reduce((s, l) => s + l.minutes, 0);
    const frac = Math.max(0, Math.min(1, (hour - 8) / 14));
    const expNow = Math.round(quotaMin * frac);
    if (hour >= 11 && expNow >= 45 && loggedMin < expNow * 0.55 && (expNow - loggedMin) >= 30) {
      reasons.push({ title: `${fmtMin(expNow - loggedMin)} behind`, detail: `${fmtMin(loggedMin)} / ${fmtMin(expNow)} pace` });
    }

    const allHist = getAllHistoricalTasks();
    const prevSet = new Set([getTodayKey(-1), getTodayKey(-2), getTodayKey(-3)]);
    const recent = allHist.filter((t) => prevSet.has(t.date));
    const recentDone = recent.filter((t) => t.completed).length;
    if (recent.length >= 2 && recentDone / recent.length < 0.5) {
      reasons.push({ title: `${Math.round((recentDone / recent.length) * 100)}% finish rate`, detail: `${recentDone}/${recent.length} last 3d` });
    }

    const pick = state.tasks.filter((t) => !t.completed && t.date <= today).sort((a, b) => a.date.localeCompare(b.date))[0] || null;
    return { isSlacking: reasons.length > 0, reasons, pick, loggedMin, quotaMin };
  }

  function showSlackingPopup(titleOverride = '', msgOverride = '') {
    const check = detectSlacking();
    AudioFX.nudge();
    Haptics.nudge();
    const title = titleOverride || (check.reasons.length >= 2 ? 'Falling Behind' : 'Refocus Now');
    const msg = msgOverride || NUDGE_QUOTES[Math.floor(Math.random() * NUDGE_QUOTES.length)];
    const reasonsHtml = check.reasons.map((r) => `
      <div class="app-subtle rounded-xl px-3.5 py-2.5 flex items-center justify-between gap-2 text-xs">
        <span class="font-bold text-rose-500">${esc(r.title)}</span>
        <span class="text-muted truncate">${esc(r.detail)}</span>
      </div>
    `).join('');

    openModal(`
      <div class="text-center space-y-4 py-1">
        ${nudgeRadarSvg()}
        <div>
          <div class="text-xs font-extrabold uppercase tracking-wider text-rose-500">Catch-Up Nudge</div>
          <h3 class="text-xl font-bold mt-1">${esc(title)}</h3>
          <p class="text-sm text-secondary mt-1.5 leading-relaxed">${esc(msg)}</p>
        </div>
        ${reasonsHtml ? `<div class="space-y-1.5 text-left">${reasonsHtml}</div>` : ''}
        <div class="flex flex-wrap gap-2">
          <button type="button" onclick="startRecovery5m('${check.pick ? check.pick.id : ''}')" class="flex-1 min-h-[44px] px-4 rounded-xl bg-rose-500 hover:bg-rose-400 text-white text-sm font-bold whitespace-nowrap">Start 5m</button>
          <button type="button" onclick="closeModal(); openLogTimeModal();" class="min-h-[44px] px-4 rounded-xl text-sm font-bold text-white whitespace-nowrap" style="background: linear-gradient(135deg, var(--accent), var(--accent-2));">Log Time</button>
          <button type="button" onclick="snoozeSlacking()" class="min-h-[44px] px-3.5 rounded-xl app-subtle text-xs font-semibold text-secondary">Snooze</button>
        </div>
      </div>
    `, 'nudge');
  }

  function startRecovery5m(taskId) {
    closeModal();
    state.timer.mode = 'ignition';
    state.timer.targetSec = 300;
    state.timer.accumulatedSec = 0;
    state.timer.paused = false;
    state.timer.ignitionNotified = false;
    if (taskId) {
      const t = state.tasks.find((x) => x.id === taskId);
      if (t) {
        state.timer.taskId = t.id;
        if (getCat(t.categoryId).type === 'focus') state.timer.categoryId = t.categoryId;
      }
    }
    state.timer.running = true;
    state.timer.startedAt = Date.now();
    saveState();
    ensureTimerLoop();
    AudioFX.ignition();
    if (state.activeTab !== 'day') switchTab('day');
    else renderAll();
  }

  function snoozeSlacking() {
    state.slackingSnoozeUntil = Date.now() + 3600000;
    saveState();
    closeModal();
  }

  function maybeAutoSlacking() {
    if (!document.getElementById('modal-backdrop').classList.contains('hidden')) return;
    if (state.timer.running || (state.slackingSnoozeUntil || 0) > Date.now()) return;
    if (detectSlacking().isSlacking) {
      state.slackingSnoozeUntil = Date.now() + 45 * 60000;
      saveState();
      showSlackingPopup();
    }
  }

  // ==================== TASK CREATION & STEPS ====================
  function setPlanEst(mins) {
    document.getElementById('plan-est').value = mins;
    AudioFX.click();
  }

  function addDraftStep() {
    const inp = document.getElementById('plan-step-draft');
    const txt = (inp.value || '').trim();
    if (!txt) return;
    draftSteps.push({ id: uid('s'), text: txt, done: false });
    inp.value = '';
    AudioFX.click();
    renderDraftSteps();
  }

  function removeDraftStep(id) {
    draftSteps = draftSteps.filter((s) => s.id !== id);
    renderDraftSteps();
  }

  function renderDraftSteps() {
    const wrap = document.getElementById('plan-draft-steps');
    if (!wrap) return;
    wrap.innerHTML = draftSteps.map((s) => `
      <div class="flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-lg app-subtle text-xs">
        <span class="truncate">${esc(s.text)}</span>
        <button type="button" onclick="removeDraftStep('${s.id}')" class="text-muted hover:text-rose-500"><i data-lucide="x" class="w-3.5 h-3.5"></i></button>
      </div>
    `).join('');
    refreshIcons();
  }

  function pickPlanCategory(name) {
    document.getElementById('plan-cat-input').value = name;
    updatePlanNewCatHint();
    AudioFX.click();
  }

  function handleAddTask(e) {
    e.preventDefault();
    const titleEl = document.getElementById('plan-title');
    const title = titleEl.value.trim();
    if (!title) return;
    const catName = document.getElementById('plan-cat-input').value.trim() || state.categories[0].name;
    const cat = findOrCreateCategoryByName(catName, planNewCatType);
    const est = Math.max(5, Math.min(480, parseInt(document.getElementById('plan-est').value, 10) || 25));
    const bucketId = document.getElementById('plan-bucket-select').value || '';

    state.tasks.unshift({
      id: uid('t'),
      title,
      categoryId: cat.id,
      date: state.planDate || getTodayKey(0),
      estimatedMinutes: est,
      loggedMinutes: 0,
      bucketId,
      completed: false,
      completedAt: null,
      steps: draftSteps.slice()
    });

    titleEl.value = '';
    draftSteps = [];
    planNewCatType = 'focus';
    updatePlanNewCatHint();
    saveState();
    AudioFX.click();
    renderAll();
    showToast(`Added to ${formatShortDate(state.planDate)}`, '', null, 2200);
  }

  function toggleTaskDone(taskId) {
    const task = state.tasks.find((t) => t.id === taskId);
    if (!task) return;
    task.completed = !task.completed;
    task.completedAt = task.completed ? Date.now() : null;
    saveState();

    if (task.completed) {
      touchStreak();
      const unlockedBucket = checkBucketUnlock(task.bucketId);
      const today = getTodayKey(0);
      const todayTasks = state.tasks.filter((t) => t.date === today);
      const clearKey = `${today}_clear`;
      const allCleared = task.date === today && todayTasks.length > 0 && todayTasks.every((t) => t.completed) && !state.milestonesClaimed[clearKey];

      if (unlockedBucket) {
        saveState();
        renderAll();
        showBreakCelebration(unlockedBucket);
        return;
      }

      if (allCleared) {
        state.milestonesClaimed[clearKey] = true;
        saveState();
        renderAll();
        AudioFX.fanfare();
        Haptics.celebrate();
        BurstFX.fire(140, '#10b981');
        openModal(`
          <div class="text-center space-y-4 py-2">
            ${victoryGraphicSvg('#10b981')}
            <div>
              <div class="text-xs font-extrabold uppercase tracking-wider text-emerald-500">100% Complete</div>
              <h3 class="text-2xl font-bold mt-1">Day Cleared</h3>
              <p class="text-sm text-secondary mt-1">Every task on today's agenda is finished.</p>
            </div>
            <button type="button" onclick="closeModal()" class="w-full min-h-[46px] rounded-xl text-sm font-bold text-white" style="background: linear-gradient(135deg, #10b981, #0ea5e9);">Awesome</button>
          </div>
        `, 'celebrate');
        return;
      }

      const catColor = getCat(task.categoryId).color;
      const doneToday = todayTasks.filter((t) => t.completed).length;
      AudioFX.dopamine();
      Haptics.celebrate();
      BurstFX.fire(78, catColor);
      let extraNote = '';
      if (task.bucketId) {
        const bk = state.buckets.find((x) => x.id === task.bucketId && !x.claimed);
        if (bk) {
          const members = state.tasks.filter((x) => x.bucketId === bk.id);
          const done = members.filter((x) => x.completed).length;
          const left = members.length - done;
          if (left > 0) extraNote = `${bk.name}: ${done}/${members.length} · ${left} left for ${bk.breakName}`;
        }
      }
      showDopaminePop(task.title, doneToday, Math.max(doneToday, todayTasks.length), catColor, extraNote);
    } else {
      AudioFX.click();
    }
    renderAll();
  }

  function toggleStep(taskId, stepId) {
    const task = state.tasks.find((t) => t.id === taskId);
    if (!task) return;
    const step = (task.steps || []).find((s) => s.id === stepId);
    if (!step) return;
    step.done = !step.done;
    AudioFX.check();
    saveState();
    renderAll();
  }

  function addInlineStep(e, taskId) {
    e.preventDefault();
    const inp = document.getElementById(`inline-step-${taskId}`);
    const txt = (inp?.value || '').trim();
    const task = state.tasks.find((t) => t.id === taskId);
    if (!txt || !task) return;
    if (!Array.isArray(task.steps)) task.steps = [];
    task.steps.push({ id: uid('s'), text: txt, done: false });
    inp.value = '';
    saveState();
    AudioFX.click();
    renderAll();
  }

  function toggleExpand(taskId) {
    if (expandedTasks.has(taskId)) expandedTasks.delete(taskId);
    else expandedTasks.add(taskId);
    renderDay();
    renderPlan();
  }

  function deleteTask(taskId) {
    const idx = state.tasks.findIndex((t) => t.id === taskId);
    if (idx === -1) return;
    const removed = state.tasks.splice(idx, 1)[0];
    if (state.timer.taskId === taskId) state.timer.taskId = '';
    saveState();
    AudioFX.click();
    renderAll();
    showToast(`Removed "${removed.title}"`, 'Undo', () => {
      state.tasks.splice(idx, 0, removed);
      saveState();
      renderAll();
    }, 4500);
  }

  function moveTaskToToday(taskId) {
    const t = state.tasks.find((x) => x.id === taskId);
    if (!t) return;
    t.date = getTodayKey(0);
    saveState();
    AudioFX.click();
    renderAll();
    showToast('Moved to My Day', '', null, 2000);
  }

  // ==================== TIMER & LOGGING ====================
  function setTimerMode(mode) {
    if (state.timer.running) return;
    state.timer.mode = mode;
    state.timer.accumulatedSec = 0;
    state.timer.paused = false;
    state.timer.breakLabel = '';
    state.timer.targetSec = mode === 'pomodoro' ? (state.pomoMinutes || 25) * 60 : mode === 'ignition' ? 300 : 0;
    AudioFX.click();
    saveState();
    renderTimer();
  }

  function selectFocusCat(catId) {
    if (state.timer.running && state.timer.mode !== 'break') return;
    state.timer.categoryId = catId;
    if (state.timer.taskId) {
      const linked = state.tasks.find((t) => t.id === state.timer.taskId);
      if (linked && linked.categoryId !== catId) state.timer.taskId = '';
    }
    AudioFX.click();
    saveState();
    renderTimer();
  }

  function selectFocusTask(taskId) {
    const t = state.tasks.find((x) => x.id === taskId);
    if (!t) return;
    if (state.timer.running && state.timer.mode === 'break') return;
    state.timer.taskId = state.timer.taskId === taskId ? '' : taskId;
    if (state.timer.taskId && getCat(t.categoryId).type === 'focus') {
      state.timer.categoryId = t.categoryId;
    }
    AudioFX.click();
    saveState();
    renderTimer();
  }

  function startTaskNow(taskId) {
    const t = state.tasks.find((x) => x.id === taskId);
    if (!t) return;
    state.showTimer = true;
    state.timer.taskId = t.id;
    if (getCat(t.categoryId).type === 'focus') state.timer.categoryId = t.categoryId;
    if (!state.timer.running) {
      state.timer.mode = 'pomodoro';
      state.timer.targetSec = (state.pomoMinutes || 25) * 60;
      state.timer.accumulatedSec = 0;
      state.timer.paused = false;
      state.timer.running = true;
      state.timer.startedAt = Date.now();
      ensureTimerLoop();
    }
    AudioFX.click();
    saveState();
    renderAll();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function toggleTimerPanel() {
    state.showTimer = !state.showTimer;
    saveState();
    AudioFX.click();
    renderDay();
  }

  function getElapsedSec() {
    let sec = state.timer.accumulatedSec || 0;
    if (state.timer.running && !state.timer.paused && state.timer.startedAt) {
      sec += Math.max(0, Math.floor((Date.now() - state.timer.startedAt) / 1000));
    }
    return sec;
  }

  function toggleTimer() {
    if (!state.timer.running) {
      if (!state.timer.taskId && state.timer.mode !== 'break') {
        const today = getTodayKey(0);
        const firstOpen = state.tasks.find((t) => t.categoryId === state.timer.categoryId && t.date <= today && !t.completed);
        if (firstOpen) state.timer.taskId = firstOpen.id;
      }
      state.timer.running = true;
      state.timer.paused = false;
      state.timer.startedAt = Date.now();
      if (state.timer.mode === 'pomodoro') state.timer.targetSec = (state.pomoMinutes || 25) * 60;
      if (state.timer.mode === 'ignition') state.timer.targetSec = 300;
      ensureTimerLoop();
      AudioFX.click();
    } else if (!state.timer.paused) {
      state.timer.accumulatedSec = getElapsedSec();
      state.timer.paused = true;
      state.timer.startedAt = null;
      stopTimerLoop();
      AudioFX.click();
    } else {
      state.timer.paused = false;
      state.timer.startedAt = Date.now();
      ensureTimerLoop();
      AudioFX.click();
    }
    saveState();
    renderTimer();
  }

  function finishTimer(natural = false) {
    const isBreak = state.timer.mode === 'break';
    const elapsed = getElapsedSec();
    const mins = Math.max(1, Math.round(elapsed / 60));
    const catId = state.timer.categoryId;
    const taskId = state.timer.taskId;
    const brkLabel = state.timer.breakLabel;

    state.timer.running = false;
    state.timer.paused = false;
    state.timer.startedAt = null;
    state.timer.accumulatedSec = 0;
    state.timer.ignitionNotified = false;
    state.timer.breakLabel = '';
    if (isBreak) {
      state.timer.mode = 'pomodoro';
      state.timer.targetSec = (state.pomoMinutes || 25) * 60;
    }
    stopTimerLoop();
    saveState();

    if (isBreak) {
      AudioFX.complete();
      Haptics.celebrate();
      renderTimer();
      showToast(`${brkLabel || 'Break'} complete`, '', null, 3500);
      return;
    }
    recordLog(catId, mins, taskId, natural);
  }

  function resetTimer() {
    const elapsed = getElapsedSec();
    const wasFocus = state.timer.mode !== 'break';
    state.timer.running = false;
    state.timer.paused = false;
    state.timer.startedAt = null;
    state.timer.accumulatedSec = 0;
    state.timer.ignitionNotified = false;
    if (state.timer.mode === 'break') state.timer.mode = 'pomodoro';
    stopTimerLoop();
    saveState();
    renderTimer();
    if (wasFocus && elapsed >= 15) {
      showSlackingPopup('Stopped Early', 'Restart with 5 quiet minutes—keep the streak alive.');
    }
  }

  function ensureTimerLoop() {
    stopTimerLoop();
    if (!state.timer.running || state.timer.paused) return;
    timerInterval = setInterval(() => {
      const elapsed = getElapsedSec();
      if (state.timer.mode === 'ignition' && !state.timer.ignitionNotified && elapsed >= 300) {
        state.timer.ignitionNotified = true;
        saveState();
        AudioFX.ignition();
        Haptics.celebrate();
        BurstFX.fire(40, '#f59e0b');
        showToast('5m ignition done', '', null, 3500);
      } else if ((state.timer.mode === 'pomodoro' || state.timer.mode === 'break') && state.timer.targetSec > 0 && elapsed >= state.timer.targetSec) {
        finishTimer(true);
        return;
      }
      renderTimerClock();
    }, 500);
  }

  function stopTimerLoop() {
    if (timerInterval) {
      clearInterval(timerInterval);
      timerInterval = null;
    }
  }

  function quickLogFocus(mins) {
    recordLog(state.timer.categoryId || getFocusCats()[0]?.id || state.categories[0].id, mins, state.timer.taskId);
  }

  function logBalance(catId, mins) {
    recordLog(catId, mins, '');
  }

  function openLogTimeModal(defaultMins = 30, preCatId = '') {
    AudioFX.click();
    const initialCat = (preCatId && state.categories.some((c) => c.id === preCatId))
      ? preCatId
      : (state.recentCategoryIds.find((id) => state.categories.some((c) => c.id === id)) || state.categories[0].id);
    logModalCatId = initialCat;
    const h = Math.floor(defaultMins / 60);
    const m = defaultMins % 60;
    const catBtns = state.categories.map((c) => `
      <button type="button" data-log-cat="${c.id}" onclick="pickLogCat('${c.id}')" class="log-cat-btn min-h-[36px] px-3 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-colors ${c.id === logModalCatId ? 'text-white' : 'app-subtle text-secondary hover:text-primary'}" style="${c.id === logModalCatId ? `background:${c.color};` : ''}">
        <span class="w-2 h-2 rounded-full shrink-0" style="background:${c.id === logModalCatId ? '#ffffff' : c.color}"></span>
        <span class="truncate">${esc(c.name)}</span>
      </button>
    `).join('');

    openModal(`
      <form onsubmit="handleLogTimeSubmit(event)" class="space-y-4">
        <h3 class="text-lg font-bold pr-8">Log Time</h3>
        <div class="space-y-1.5">
          <div class="text-xs font-medium text-muted">Category</div>
          <div class="flex flex-wrap gap-1.5" id="log-cat-picker">${catBtns}</div>
        </div>
        <div id="log-task-wrap" class="space-y-1.5">
          <label for="log-task-select" class="block text-xs font-medium text-muted">Task (optional)</label>
          <select id="log-task-select" class="clean-select app-input w-full min-h-[40px] px-3 rounded-xl text-xs font-semibold"></select>
        </div>
        <div class="grid grid-cols-2 gap-3">
          <div>
            <label for="log-hours" class="block text-xs text-muted mb-1">Hours</label>
            <input id="log-hours" type="number" min="0" max="24" step="1" value="${h}" class="app-input w-full min-h-[42px] px-3 rounded-xl text-sm font-mono text-center" />
          </div>
          <div>
            <label for="log-minutes" class="block text-xs text-muted mb-1">Minutes</label>
            <input id="log-minutes" type="number" min="0" max="59" step="5" value="${m}" class="app-input w-full min-h-[42px] px-3 rounded-xl text-sm font-mono text-center" />
          </div>
        </div>
        <button type="submit" class="w-full min-h-[44px] rounded-xl text-sm font-bold text-white" style="background: linear-gradient(135deg, var(--accent), var(--accent-2));">Save Log</button>
      </form>
    `);
    renderLogModalTaskSelect();
  }

  function pickLogCat(catId) {
    logModalCatId = catId;
    document.querySelectorAll('.log-cat-btn').forEach((btn) => {
      const id = btn.getAttribute('data-log-cat');
      const c = getCat(id);
      const on = id === logModalCatId;
      btn.className = `log-cat-btn min-h-[36px] px-3 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-colors ${on ? 'text-white' : 'app-subtle text-secondary hover:text-primary'}`;
      btn.style.background = on ? c.color : '';
      const dot = btn.querySelector('span');
      if (dot) dot.style.background = on ? '#ffffff' : c.color;
    });
    renderLogModalTaskSelect();
    AudioFX.click();
  }

  function renderLogModalTaskSelect() {
    const sel = document.getElementById('log-task-select');
    const wrap = document.getElementById('log-task-wrap');
    if (!sel || !wrap) return;
    const today = getTodayKey(0);
    const open = state.tasks.filter((t) => t.categoryId === logModalCatId && !t.completed && t.date <= today);
    if (!open.length) {
      wrap.classList.add('hidden');
      sel.innerHTML = `<option value="">None</option>`;
    } else {
      wrap.classList.remove('hidden');
      sel.innerHTML = `<option value="">No specific task</option>` + open.map((t) => `<option value="${t.id}">${esc(t.title)}</option>`).join('');
    }
  }

  function handleLogTimeSubmit(e) {
    e.preventDefault();
    const h = Math.max(0, Math.min(24, parseInt(document.getElementById('log-hours').value, 10) || 0));
    const m = Math.max(0, Math.min(59, parseInt(document.getElementById('log-minutes').value, 10) || 0));
    const total = h * 60 + m;
    if (total <= 0) return;
    const taskId = document.getElementById('log-task-select')?.value || '';
    touchRecentCategory(logModalCatId);
    closeModal();
    recordLog(logModalCatId, total, taskId);
  }

  function openCustomBalanceModal(catId) {
    openLogTimeModal(catId === 'sleep' ? 450 : 60, catId);
  }

  function handleCustomBalanceLog(e, catId) {
    e.preventDefault();
    handleLogTimeSubmit(e);
  }

  function recordLog(categoryId, minutes, taskId = '', natural = false) {
    const today = getTodayKey(0);
    const cat = getCat(categoryId);
    const task = taskId ? state.tasks.find((t) => t.id === taskId) : null;
    const entry = {
      id: uid('log'),
      date: today,
      categoryId: cat.id,
      minutes: Math.max(1, Math.round(minutes)),
      taskId: task ? task.id : '',
      createdAt: Date.now()
    };

    state.logs.unshift(entry);
    state.lastLogId = entry.id;
    if (task) task.loggedMinutes = (task.loggedMinutes || 0) + entry.minutes;

    if (cat.type === 'focus') touchStreak();

    saveState();
    renderAll();

    if (natural) {
      AudioFX.fanfare();
      Haptics.celebrate();
      BurstFX.fire(95, cat.color);
      openModal(`
        <div class="text-center space-y-4 py-2">
          ${logRippleSvg(cat.color)}
          <div>
            <div class="text-xs font-extrabold uppercase tracking-wider" style="color:${cat.color}">Session Logged</div>
            <h3 class="text-2xl font-bold mt-1">+${fmtMin(entry.minutes)} ${esc(cat.name)}</h3>
            ${task ? `<p class="text-sm text-secondary mt-1">${esc(task.title)}</p>` : ''}
          </div>
          <button type="button" onclick="closeModal()" class="w-full min-h-[44px] rounded-xl text-sm font-bold text-white" style="background: linear-gradient(135deg, var(--accent), var(--accent-2));">Nice</button>
        </div>
      `, 'log');
      return;
    }

    AudioFX.complete();
    Haptics.tap();
    BurstFX.fire(46, cat.color);
    showToast(`Logged +${fmtMin(entry.minutes)} · ${cat.name}`, 'Undo', undoLastLog, 4500);
    maybeLimitPopup(cat.id);
  }

  function undoLastLog() {
    if (!state.lastLogId) return;
    const idx = state.logs.findIndex((l) => l.id === state.lastLogId);
    if (idx === -1) return;
    const rem = state.logs.splice(idx, 1)[0];
    if (rem.taskId) {
      const t = state.tasks.find((x) => x.id === rem.taskId);
      if (t) t.loggedMinutes = Math.max(0, (t.loggedMinutes || 0) - rem.minutes);
    }
    state.lastLogId = null;
    saveState();
    AudioFX.click();
    renderAll();
  }

  function deleteLog(id) {
    const idx = state.logs.findIndex((l) => l.id === id);
    if (idx === -1) return;
    const rem = state.logs.splice(idx, 1)[0];
    if (rem.taskId) {
      const t = state.tasks.find((x) => x.id === rem.taskId);
      if (t) t.loggedMinutes = Math.max(0, (t.loggedMinutes || 0) - rem.minutes);
    }
    if (state.lastLogId === id) state.lastLogId = null;
    saveState();
    AudioFX.click();
    renderAll();
  }

  // ==================== NAVIGATION & FILTERS ====================
  function switchTab(tab) {
    if (!['day', 'plan', 'stats', 'rewards'].includes(tab)) tab = 'day';
    state.activeTab = tab;
    saveState();
    ['day', 'plan', 'stats', 'rewards'].forEach((t) => {
      document.getElementById(`tab-${t}`).classList.toggle('hidden', t !== tab);
    });
    document.querySelectorAll('[data-nav]').forEach((b) => {
      const active = b.getAttribute('data-nav') === tab;
      b.classList.toggle('nav-btn-active', active);
      b.classList.toggle('nav-btn-idle', !active);
    });
    window.scrollTo({ top: 0, behavior: 'instant' });
    renderAll();
  }

  function setAgendaFilter(f) { state.agendaFilter = f; saveState(); renderDay(); }
  function setPlanDate(dk) { if (dk) { state.planDate = dk; saveState(); renderPlan(); } }
  function setStatsGran(g) { state.statsGran = g; saveState(); renderStats(); }
  function toggleStatsAll(v) { state.statsIncludeBalance = Boolean(v); saveState(); renderStats(); }
  function setHeatmapFilter(f) { AudioFX.click(); state.heatmapFilter = f || 'focus'; saveState(); renderStats(); }
  function setRewardFilter(f) { state.rewardFilter = f; saveState(); renderRewards(); }

  // ==================== RENDER: MY DAY ====================
  function renderDay() {
    const today = getTodayKey(0);
    document.getElementById('day-date-label').textContent = new Date().toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' });

    const alerts = evalLimits().filter((r) => r.status === 'exceeded' || r.status === 'approaching');
    const banner = document.getElementById('day-limit-banner');
    if (alerts.length) {
      banner.classList.remove('hidden');
      document.getElementById('day-limit-banner-text').textContent = alerts.map((a) => a.msg).join(' · ');
    } else banner.classList.add('hidden');

    renderTimer();

    // Show/hide collapsible Timer panel (off by default unless toggled or running!)
    const timerPanel = document.getElementById('focus-timer-panel');
    const toggleLbl = document.getElementById('btn-toggle-timer-label');
    const showT = Boolean(state.showTimer || state.timer.running);
    if (timerPanel) timerPanel.classList.toggle('hidden', !showT);
    if (toggleLbl) toggleLbl.textContent = showT ? 'Hide Timer' : 'Show Timer';

    // Agenda list (today + overdue tasks so nothing silently disappears!)
    const agendaPool = state.tasks.filter((t) => t.date === today || (t.date < today && !t.completed));
    const doneTasks = agendaPool.filter((t) => t.completed);
    const todayLogs = state.logs.filter((l) => l.date === today);
    const focusCatIds = new Set(getFocusCats().map((c) => c.id));
    const todayFocusMin = todayLogs.filter((l) => focusCatIds.has(l.categoryId)).reduce((s, l) => s + l.minutes, 0);
    const momPct = agendaPool.length ? Math.round((doneTasks.length / agendaPool.length) * 100) : 0;

    document.getElementById('day-momentum-tasks').textContent = `${doneTasks.length}/${agendaPool.length} done`;
    document.getElementById('day-momentum-focus').textContent = `${fmtMin(todayFocusMin)} focus`;
    document.getElementById('day-momentum-pct').textContent = `${momPct}%`;
    const momBar = document.getElementById('day-momentum-bar');
    momBar.style.width = `${momPct}%`;
    momBar.classList.toggle('momentum-fill', momPct > 0 && momPct < 100);

    document.getElementById('agenda-summary').textContent = `${doneTasks.length}/${agendaPool.length}`;

    const flushBtn = document.getElementById('btn-flush-done');
    const flushableCount = state.tasks.filter((t) => t.date === today && t.completed).length;
    if (flushableCount) {
      flushBtn.classList.remove('hidden');
      document.getElementById('flush-count-label').textContent = `Flush (${flushableCount})`;
    } else flushBtn.classList.add('hidden');

    ['all', 'pending', 'done'].forEach((f) => {
      document.getElementById(`agenda-f-${f}`).className = `px-2.5 py-1 rounded-md whitespace-nowrap ${state.agendaFilter === f ? 'seg-active' : 'seg-idle'}`;
    });

    let visible = agendaPool.slice();
    if (state.agendaFilter === 'pending') visible = visible.filter((t) => !t.completed);
    if (state.agendaFilter === 'done') visible = visible.filter((t) => t.completed);
    visible.sort((a, b) => {
      if (Number(a.completed) !== Number(b.completed)) return Number(a.completed) - Number(b.completed);
      const aOver = a.date < today ? 0 : 1;
      const bOver = b.date < today ? 0 : 1;
      if (aOver !== bOver) return aOver - bOver;
      return a.date.localeCompare(b.date);
    });

    const agendaEl = document.getElementById('agenda-list');
    if (!visible.length) {
      agendaEl.innerHTML = `<div class="py-8 text-center">${emptyStateSvg()}<p class="text-xs text-muted">No tasks today</p><button type="button" onclick="switchTab('plan')" class="mt-2 text-xs font-bold text-accent hover:underline">+ Plan Day</button></div>`;
    } else {
      agendaEl.innerHTML = visible.map((t) => taskRowHtml(t, false)).join('');
    }

    // Focus Buckets (with direct checkable members)
    const bucketsWrap = document.getElementById('buckets-list');
    const activeBuckets = state.buckets.filter((b) => !b.claimed);
    if (!activeBuckets.length) {
      bucketsWrap.innerHTML = `<div class="py-4 text-center text-xs text-muted">No buckets</div>`;
    } else {
      bucketsWrap.innerHTML = activeBuckets.map((b) => {
        const members = state.tasks.filter((t) => t.bucketId === b.id);
        const done = members.filter((t) => t.completed).length;
        const pct = members.length ? Math.round((done / members.length) * 100) : 0;
        const memberRows = members.length ? `<div class="space-y-1 pt-1">${members.map((m) => `
          <div class="flex items-center justify-between gap-2 text-xs">
            <button type="button" onclick="toggleTaskDone('${m.id}')" class="flex-1 min-w-0 flex items-center gap-2 text-left py-0.5 hover:opacity-85">
              <span class="w-4 h-4 rounded border flex items-center justify-center shrink-0 ${m.completed ? 'bg-emerald-500 border-emerald-500 text-white' : 'border-slate-400/50'}">${m.completed ? '<i data-lucide="check" class="w-3 h-3"></i>' : ''}</span>
              <span class="truncate ${m.completed ? 'line-through text-muted' : 'text-secondary font-medium'}">${esc(m.title)}</span>
            </button>
            <button type="button" onclick="assignTaskToBucket('${m.id}', '')" aria-label="Remove from bucket" class="text-muted hover:text-rose-500 p-0.5 shrink-0"><i data-lucide="x" class="w-3 h-3"></i></button>
          </div>
        `).join('')}</div>` : `<div class="text-[11px] text-muted pt-0.5">Drop tasks here to earn your break</div>`;
        return `
          <div class="bucket-drop rounded-xl p-3 app-subtle space-y-2" ondragover="onBucketDragOver(event)" ondragleave="onBucketDragLeave(event)" ondrop="onBucketDrop(event, '${b.id}')">
            <div class="flex items-center justify-between gap-2">
              <div class="min-w-0">
                <div class="text-sm font-bold truncate">${esc(b.name)}</div>
                <div class="text-xs text-muted font-mono tabular-nums truncate">${esc(b.breakName)} · ${b.breakMinutes}m</div>
              </div>
              <div class="flex items-center gap-1.5 shrink-0">
                <span class="text-xs font-mono font-bold tabular-nums">${done}/${members.length}</span>
                ${b.unlocked ? `<button type="button" onclick="startBreakFromBucket('${b.id}')" class="px-2.5 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-[11px] font-bold">Break</button>` : ''}
                <button type="button" onclick="deleteBucket('${b.id}')" aria-label="Delete bucket" class="text-muted hover:text-rose-500 p-1"><i data-lucide="x" class="w-3.5 h-3.5"></i></button>
              </div>
            </div>
            <div class="w-full h-1.5 rounded-full overflow-hidden" style="background-color: var(--bg-surface);">
              <div class="h-full rounded-full transition-all duration-300" style="width:${pct}%; background:${b.unlocked ? '#10b981' : 'var(--accent)'};"></div>
            </div>
            ${memberRows}
          </div>
        `;
      }).join('');
    }

    // Today's Activity Log
    const totalToday = todayLogs.reduce((s, l) => s + l.minutes, 0);
    document.getElementById('log-total-label').textContent = fmtMin(totalToday);
    const taskMap = Object.fromEntries([...state.tasks, ...state.archivedTasks].map((t) => [t.id, t.title]));
    const logEl = document.getElementById('today-log-list');
    logEl.innerHTML = todayLogs.length ? todayLogs.slice(0, 18).map((l) => {
      const c = getCat(l.categoryId);
      const tName = l.taskId && taskMap[l.taskId] ? ` · ${esc(taskMap[l.taskId])}` : '';
      return `
        <div class="py-2 flex items-center justify-between gap-2 text-xs">
          <div class="flex items-center gap-2 min-w-0">
            <span class="w-2 h-2 rounded-full shrink-0" style="background:${c.color}"></span>
            <span class="truncate font-medium">${esc(c.name)}${tName}</span>
          </div>
          <div class="flex items-center gap-1.5 shrink-0">
            <span class="font-mono font-semibold tabular-nums text-secondary">+${fmtMin(l.minutes)}</span>
            <button type="button" onclick="deleteLog('${l.id}')" aria-label="Delete log" class="text-muted hover:text-rose-500 p-0.5"><i data-lucide="x" class="w-3.5 h-3.5"></i></button>
          </div>
        </div>
      `;
    }).join('') : `<p class="py-4 text-center text-xs text-muted">No logs yet</p>`;

    refreshIcons();
  }

  function renderTimer() {
    const t = state.timer;
    const focusCats = getFocusCats();
    if (!focusCats.some((c) => c.id === t.categoryId) && focusCats[0]) t.categoryId = focusCats[0].id;
    const activeCat = getCat(t.categoryId);

    ['pomodoro', 'ignition', 'stopwatch'].forEach((m) => {
      const id = m === 'pomodoro' ? 'mode-pomo' : m === 'ignition' ? 'mode-ignition' : 'mode-open';
      const el = document.getElementById(id);
      if (el) {
        el.className = `px-2.5 py-1 rounded-md whitespace-nowrap ${t.mode === m ? 'seg-active' : 'seg-idle'}`;
        el.disabled = t.running;
      }
    });

    // Focus category selector buttons
    const catBar = document.getElementById('focus-cat-bar');
    catBar.innerHTML = focusCats.map((c) => {
      const on = t.categoryId === c.id;
      return `<button type="button" onclick="selectFocusCat('${c.id}')" class="min-h-[34px] px-3 rounded-lg text-xs font-bold transition-colors whitespace-nowrap ${on ? 'text-white' : 'app-subtle text-secondary hover:text-primary'}" style="${on ? `background:${c.color};` : ''}">${esc(c.name)}</button>`;
    }).join('');

    // Filtered task list under selected focus category (NO dropdown!)
    document.getElementById('focus-list-title').textContent = `${activeCat.name} Tasks`;
    const today = getTodayKey(0);
    const catTasks = state.tasks.filter((x) => x.categoryId === activeCat.id && x.date <= today);
    catTasks.sort((a, b) => Number(a.completed) - Number(b.completed));

    const listEl = document.getElementById('focus-cat-tasks');
    if (!catTasks.length) {
      listEl.innerHTML = `<p class="text-xs text-muted py-2">No ${esc(activeCat.name.toLowerCase())} tasks today</p>`;
    } else {
      listEl.innerHTML = catTasks.map((x) => {
        const selected = t.taskId === x.id;
        return `
          <div class="rounded-xl px-2.5 py-2 flex items-center justify-between gap-2 transition-colors ${selected ? 'nav-btn-active' : 'app-subtle'} ${x.completed ? 'opacity-60' : ''}">
            <div class="flex items-center gap-2 min-w-0 flex-1">
              <button type="button" onclick="toggleTaskDone('${x.id}')" aria-label="Complete task" class="w-5 h-5 rounded-md border flex items-center justify-center shrink-0 transition-colors ${x.completed ? 'bg-emerald-500 border-emerald-500 text-white check-pop' : 'border-slate-400/50 hover:border-emerald-500'}">
                ${x.completed ? '<i data-lucide="check" class="w-3 h-3"></i>' : ''}
              </button>
              <button type="button" onclick="selectFocusTask('${x.id}')" class="flex-1 min-w-0 text-left">
                <span class="block text-xs font-semibold truncate ${x.completed ? 'line-through text-muted' : 'text-primary'}">${esc(x.title)}</span>
              </button>
            </div>
            <div class="flex items-center gap-2 shrink-0">
              <span class="text-[11px] font-mono tabular-nums text-muted">${x.loggedMinutes || 0}/${x.estimatedMinutes || 25}m</span>
              ${!x.completed ? `<button type="button" onclick="startTaskNow('${x.id}')" aria-label="Start" class="text-accent hover:opacity-80"><i data-lucide="play" class="w-3.5 h-3.5"></i></button>` : ''}
            </div>
          </div>
        `;
      }).join('');
    }

    // Active task steps right inside Focus card
    const stepsWrap = document.getElementById('focus-active-steps');
    const linked = t.taskId ? state.tasks.find((x) => x.id === t.taskId) : null;
    if (linked && linked.steps?.length) {
      stepsWrap.classList.remove('hidden');
      stepsWrap.innerHTML = linked.steps.map((s) => `
        <label class="flex items-center gap-2 text-xs cursor-pointer py-0.5">
          <input type="checkbox" ${s.done ? 'checked' : ''} onchange="toggleStep('${linked.id}', '${s.id}')" class="w-3.5 h-3.5 rounded accent-indigo-600" />
          <span class="${s.done ? 'line-through text-muted' : 'text-secondary'}">${esc(s.text)}</span>
        </label>
      `).join('');
    } else stepsWrap.classList.add('hidden');

    // Main button states
    const mainBtn = document.getElementById('btn-timer-main');
    const logBtn = document.getElementById('btn-timer-log');
    const resetBtn = document.getElementById('btn-timer-reset');
    if (!t.running) {
      mainBtn.innerHTML = `<i data-lucide="play" class="w-4 h-4"></i><span>Start</span>`;
      logBtn.classList.add('hidden');
      resetBtn.classList.add('hidden');
    } else if (t.paused) {
      mainBtn.innerHTML = `<i data-lucide="play" class="w-4 h-4"></i><span>Resume</span>`;
      logBtn.classList.remove('hidden');
      resetBtn.classList.remove('hidden');
    } else {
      mainBtn.innerHTML = `<i data-lucide="pause" class="w-4 h-4"></i><span>Pause</span>`;
      logBtn.classList.remove('hidden');
      resetBtn.classList.remove('hidden');
    }

    document.getElementById('btn-undo-log').classList.toggle('hidden', !state.lastLogId);
    renderTimerClock();
    refreshIcons();
  }

  function renderTimerClock() {
    const t = state.timer;
    const elapsed = getElapsedSec();
    const ring = document.getElementById('timer-ring');
    const circ = 2 * Math.PI * 68;
    const isBreak = t.mode === 'break';
    const cat = getCat(t.categoryId);
    const strokeCol = isBreak ? '#10b981' : cat.color;

    let displaySec = elapsed;
    let pct = 0;
    let phase = isBreak ? 'Break' : t.running ? (t.paused ? 'Paused' : 'Focusing') : 'Ready';

    if (t.mode === 'pomodoro' || isBreak) {
      const target = t.running ? (t.targetSec || 1500) : (state.pomoMinutes || 25) * 60;
      displaySec = Math.max(0, target - elapsed);
      pct = Math.min(1, elapsed / target);
    } else if (t.mode === 'ignition') {
      if (elapsed < 300) {
        displaySec = 300 - elapsed;
        pct = elapsed / 300;
        if (t.running && !t.paused) phase = '5m Start';
      } else {
        displaySec = elapsed;
        pct = 1;
        phase = 'Flow';
      }
    } else {
      pct = (elapsed % 3600) / 3600;
    }

    const mm = String(Math.floor(displaySec / 60)).padStart(2, '0');
    const ss = String(displaySec % 60).padStart(2, '0');
    document.getElementById('timer-display').textContent = `${mm}:${ss}`;
    document.getElementById('timer-phase').textContent = phase;
    document.getElementById('timer-cat-badge').textContent = isBreak ? (t.breakLabel || 'Break') : cat.name;
    document.getElementById('timer-cat-badge').style.color = strokeCol;

    const linkedEl = document.getElementById('timer-linked-task');
    if (linkedEl) {
      if (isBreak) linkedEl.textContent = t.breakLabel || 'Earned Break';
      else if (t.taskId) {
        const lk = state.tasks.find((x) => x.id === t.taskId);
        linkedEl.textContent = lk ? lk.title : '';
      } else linkedEl.textContent = '';
    }

    ring.setAttribute('stroke', strokeCol);
    ring.setAttribute('stroke-dashoffset', String(circ * (1 - pct)));
    ring.style.setProperty('--timer-glow-color', `${strokeCol}88`);
    ring.classList.toggle('timer-active-ring', t.running && !t.paused);
  }

  function taskRowHtml(t, isPlan = false) {
    const c = getCat(t.categoryId);
    const b = t.bucketId ? state.buckets.find((x) => x.id === t.bucketId) : null;
    const steps = Array.isArray(t.steps) ? t.steps : [];
    const doneSteps = steps.filter((s) => s.done).length;
    const open = expandedTasks.has(t.id);
    const est = t.estimatedMinutes || 25;
    const logged = t.loggedMinutes || 0;
    const pct = Math.min(100, Math.round((logged / est) * 100));

    const isOverdue = !isPlan && !t.completed && t.date < getTodayKey(0);
    const meta = [
      `<span style="color:${c.color}" class="font-semibold">${esc(c.name)}</span>`,
      `<span class="font-mono tabular-nums">${logged}/${est}m</span>`
    ];
    if (isOverdue) meta.unshift(`<span class="text-rose-500 font-semibold">Overdue</span>`);
    if (b) meta.push(esc(b.name));
    if (steps.length) meta.push(`<span class="font-mono tabular-nums">${doneSteps}/${steps.length} steps</span>`);

    const stepsHtml = open ? `
      <div class="pl-8 pt-2 pb-1 space-y-1.5">
        ${steps.map((s) => `
          <label class="flex items-center gap-2 text-xs cursor-pointer">
            <input type="checkbox" ${s.done ? 'checked' : ''} onchange="toggleStep('${t.id}', '${s.id}')" class="w-4 h-4 rounded accent-indigo-600" />
            <span class="${s.done ? 'line-through text-muted' : 'text-secondary'}">${esc(s.text)}</span>
          </label>
        `).join('')}
        <form onsubmit="addInlineStep(event, '${t.id}')" class="flex gap-1.5 pt-1">
          <input id="inline-step-${t.id}" type="text" maxlength="60" placeholder="Add step..." class="app-input flex-1 min-h-[32px] px-2.5 rounded-lg text-xs" />
          <button type="submit" class="min-h-[32px] px-2.5 rounded-lg app-subtle text-xs font-semibold text-primary">+</button>
        </form>
      </div>
    ` : '';

    return `
      <div class="py-3 drag-task ${t.completed ? 'opacity-60' : ''}" draggable="${!isPlan}" ondragstart="onTaskDragStart(event, '${t.id}')" ondragend="onTaskDragEnd(event)">
        <div class="flex items-start justify-between gap-2">
          <div class="flex items-start gap-2.5 min-w-0 flex-1">
            <button type="button" onclick="toggleTaskDone('${t.id}')" aria-label="Toggle done" class="mt-0.5 w-6 h-6 rounded-lg border flex items-center justify-center shrink-0 transition-colors ${t.completed ? 'bg-emerald-500 border-emerald-500 text-white check-pop' : 'border-slate-400/50 hover:border-emerald-500'}">
              ${t.completed ? '<i data-lucide="check" class="w-3.5 h-3.5"></i>' : ''}
            </button>
            <div class="min-w-0 flex-1">
              <div class="text-sm font-semibold truncate ${t.completed ? 'line-through text-muted' : 'text-primary'}">${esc(t.title)}</div>
              <div class="text-xs text-muted mt-0.5 flex flex-wrap items-center gap-x-1.5">${meta.join(' <span aria-hidden="true">·</span> ')}</div>
              ${logged > 0 ? `<div class="w-28 h-1 rounded-full overflow-hidden mt-1.5 app-subtle"><div class="h-full rounded-full" style="width:${pct}%; background:${c.color};"></div></div>` : ''}
            </div>
          </div>
          <div class="flex items-center gap-0.5 shrink-0">
            ${isOverdue ? `<button type="button" onclick="moveTaskToToday('${t.id}')" class="min-h-[30px] px-2 rounded-lg app-subtle text-[11px] font-semibold text-primary whitespace-nowrap">Today</button>` : ''}
            ${!t.completed && c.type === 'focus' ? `<button type="button" onclick="startTaskNow('${t.id}')" aria-label="Focus" class="min-h-[34px] min-w-[34px] rounded-lg text-accent hover:bg-indigo-500/10 flex items-center justify-center"><i data-lucide="play" class="w-4 h-4"></i></button>` : ''}
            ${!isPlan ? `<button type="button" onclick="openAssignBucketModal('${t.id}')" aria-label="Bucket" title="Assign bucket" class="min-h-[34px] min-w-[34px] rounded-lg text-muted hover:text-primary flex items-center justify-center"><i data-lucide="layers" class="w-3.5 h-3.5"></i></button>` : ''}
            ${isPlan && t.date !== getTodayKey(0) ? `<button type="button" onclick="moveTaskToToday('${t.id}')" aria-label="Move to today" class="min-h-[34px] min-w-[34px] rounded-lg text-muted hover:text-primary flex items-center justify-center"><i data-lucide="arrow-up-right" class="w-4 h-4"></i></button>` : ''}
            <button type="button" onclick="toggleExpand('${t.id}')" aria-label="Steps" class="min-h-[34px] min-w-[34px] rounded-lg text-muted hover:text-primary flex items-center justify-center"><i data-lucide="${open ? 'chevron-up' : 'chevron-down'}" class="w-4 h-4"></i></button>
            <button type="button" onclick="deleteTask('${t.id}')" aria-label="Delete" class="min-h-[34px] min-w-[34px] rounded-lg text-muted hover:text-rose-500 flex items-center justify-center"><i data-lucide="trash-2" class="w-3.5 h-3.5"></i></button>
          </div>
        </div>
        ${stepsHtml}
      </div>
    `;
  }

  // ==================== RENDER: PLAN ====================
  function renderPlan() {
    const today = getTodayKey(0);
    if (!state.planDate) state.planDate = today;
    document.getElementById('plan-date-input').value = state.planDate;
    document.getElementById('plan-date-heading').textContent = formatShortDate(state.planDate);

    // Date scroller
    document.getElementById('plan-date-scroller').innerHTML = Array.from({ length: 7 }, (_, i) => {
      const k = getTodayKey(i);
      const d = parseDateKey(k);
      const on = state.planDate === k;
      const cnt = state.tasks.filter((t) => t.date === k && !t.completed).length;
      return `
        <button type="button" onclick="setPlanDate('${k}')" class="min-w-[58px] min-h-[54px] px-2 py-1 rounded-xl flex flex-col items-center justify-center shrink-0 transition-colors ${on ? 'text-white' : 'app-subtle text-secondary hover:text-primary'}" style="${on ? 'background: linear-gradient(135deg, var(--accent), var(--accent-2));' : ''}">
          <span class="text-[10px] font-medium opacity-85">${i === 0 ? 'Today' : d.toLocaleDateString(undefined, { weekday: 'short' })}</span>
          <span class="font-mono text-sm font-bold tabular-nums">${d.getDate()}</span>
          <span class="text-[10px] font-mono leading-none">${cnt ? cnt : '&nbsp;'}</span>
        </button>
      `;
    }).join('');

    // Category autocomplete (last 6 used!)
    const recentIds = state.recentCategoryIds.filter((id) => state.categories.some((c) => c.id === id)).slice(0, 6);
    const recentCats = recentIds.map((id) => getCat(id));
    document.getElementById('category-datalist').innerHTML = recentCats.map((c) => `<option value="${esc(c.name)}"></option>`).join('');
    document.getElementById('plan-cat-suggestions').innerHTML = recentCats.map((c) => `
      <button type="button" data-cat="${esc(c.name)}" onclick="pickPlanCategory(this.dataset.cat)" class="px-2.5 py-1 rounded-lg app-subtle text-xs font-semibold flex items-center gap-1.5 hover:opacity-85 transition-opacity">
        <span class="w-2 h-2 rounded-full" style="background:${c.color}"></span>
        <span>${esc(c.name)}</span>
      </button>
    `).join('');

    // Bucket selector
    const bSel = document.getElementById('plan-bucket-select');
    const prevB = bSel.value;
    bSel.innerHTML = `<option value="">No bucket</option>` + state.buckets.filter((b) => !b.claimed).map((b) => `<option value="${b.id}">${esc(b.name)}</option>`).join('');
    bSel.value = prevB;

    renderDraftSteps();

    // Tasks for selected date
    const list = state.tasks.filter((t) => t.date === state.planDate);
    document.getElementById('plan-list-title').textContent = formatShortDate(state.planDate);
    document.getElementById('plan-list-count').textContent = String(list.length);
    document.getElementById('plan-tasks-list').innerHTML = list.length
      ? list.map((t) => taskRowHtml(t, true)).join('')
      : `<p class="py-5 text-center text-xs text-muted">Nothing planned</p>`;

    // Upcoming
    const byDate = {};
    state.tasks.filter((t) => t.date > today && !t.completed).forEach((t) => {
      (byDate[t.date] ||= []).push(t);
    });
    const keys = Object.keys(byDate).sort();
    document.getElementById('upcoming-list').innerHTML = keys.length ? keys.slice(0, 8).map((dk) => `
      <button type="button" onclick="setPlanDate('${dk}')" class="w-full py-2.5 flex items-center justify-between gap-2 text-left hover:opacity-80">
        <div class="min-w-0">
          <div class="text-sm font-semibold">${formatShortDate(dk)}</div>
          <div class="text-xs text-muted truncate">${byDate[dk].map((x) => esc(x.title)).join(', ')}</div>
        </div>
        <span class="text-xs font-mono font-bold tabular-nums text-secondary shrink-0">${byDate[dk].length}</span>
      </button>
    `).join('') : `<p class="py-3 text-xs text-muted">No upcoming tasks</p>`;

    // Weekly limits editor
    document.getElementById('weekly-limits-editor').innerHTML = state.categories.map((c) => `
      <div class="py-2.5 space-y-1.5">
        <div class="flex items-center justify-between text-xs">
          <span class="font-semibold flex items-center gap-2"><span class="w-2.5 h-2.5 rounded-full" style="background:${c.color}"></span>${esc(c.name)}</span>
          <span class="text-[11px] text-muted">${c.type === 'focus' ? 'Focus' : 'Balance'}</span>
        </div>
        <div class="grid grid-cols-3 gap-2">
          <div><label class="block text-[10px] text-muted mb-0.5">Target h</label><input type="number" min="0" max="120" value="${c.targetH}" onchange="updateCatLimit('${c.id}','targetH',this.value)" class="app-input w-full min-h-[32px] px-2 rounded-lg text-xs font-mono" /></div>
          <div><label class="block text-[10px] text-muted mb-0.5">Min h</label><input type="number" min="0" max="120" value="${c.lowerH}" onchange="updateCatLimit('${c.id}','lowerH',this.value)" class="app-input w-full min-h-[32px] px-2 rounded-lg text-xs font-mono" /></div>
          <div><label class="block text-[10px] text-muted mb-0.5">Max h</label><input type="number" min="0" max="120" value="${c.upperH}" onchange="updateCatLimit('${c.id}','upperH',this.value)" class="app-input w-full min-h-[32px] px-2 rounded-lg text-xs font-mono" /></div>
        </div>
      </div>
    `).join('');
    refreshIcons();
  }

  function updateCatLimit(catId, field, raw) {
    const c = state.categories.find((x) => x.id === catId);
    if (!c) return;
    c[field] = Math.max(0, Math.min(168, Number(raw) || 0));
    saveState();
    renderStats();
  }

  // ==================== RENDER: STATS (FULL-FRAME RESPONSIVE CHARTS) ====================
  function getAllHistoricalTasks() {
    const map = new Map();
    state.archivedTasks.forEach((t) => map.set(t.id, t));
    state.tasks.forEach((t) => map.set(t.id, t));
    return Array.from(map.values());
  }

  function buildBuckets(cats, allTasks) {
    const gran = state.statsGran || 'daily';

    if (gran === 'daily') {
      return Array.from({ length: 7 }, (_, i) => {
        const k = getTodayKey(i - 6);
        const actual = {};
        cats.forEach((c) => { actual[c.id] = 0; });
        state.logs.filter((l) => l.date === k && actual[l.categoryId] !== undefined)
          .forEach((l) => { actual[l.categoryId] += l.minutes; });
        const dt = allTasks.filter((t) => t.date === k);
        return { label: parseDateKey(k).toLocaleDateString(undefined, { weekday: 'short' }), actual, assigned: dt.length, done: dt.filter((t) => t.completed).length };
      });
    }

    if (gran === 'weekly') {
      return Array.from({ length: 4 }, (_, i) => {
        const w = 3 - i;
        const wk = new Set(getWeekKeys(getTodayKey(-w * 7)));
        const actual = {};
        cats.forEach((c) => { actual[c.id] = 0; });
        state.logs.filter((l) => wk.has(l.date) && actual[l.categoryId] !== undefined)
          .forEach((l) => { actual[l.categoryId] += l.minutes; });
        const wt = allTasks.filter((t) => wk.has(t.date));
        return { label: w === 0 ? 'Now' : `W-${w}`, actual, assigned: wt.length, done: wt.filter((t) => t.completed).length };
      });
    }

    const now = new Date();
    return Array.from({ length: 4 }, (_, i) => {
      const md = new Date(now.getFullYear(), now.getMonth() - (3 - i), 1);
      const ym = `${md.getFullYear()}-${String(md.getMonth() + 1).padStart(2, '0')}`;
      const actual = {};
      cats.forEach((c) => { actual[c.id] = 0; });
      state.logs.filter((l) => l.date.startsWith(ym) && actual[l.categoryId] !== undefined)
        .forEach((l) => { actual[l.categoryId] += l.minutes; });
      const mt = allTasks.filter((t) => t.date.startsWith(ym));
      return { label: md.toLocaleDateString(undefined, { month: 'short' }), actual, assigned: mt.length, done: mt.filter((t) => t.completed).length };
    });
  }

  function renderStats() {
    ['daily', 'weekly', 'monthly'].forEach((g) => {
      document.getElementById(`gran-${g}`).className = `px-3 py-1.5 rounded-lg whitespace-nowrap ${state.statsGran === g ? 'seg-active' : 'seg-idle'}`;
    });
    document.getElementById('stats-all-cats').checked = Boolean(state.statsIncludeBalance);

    const today = getTodayKey(0);
    const yesterday = getTodayKey(-1);
    const cats = state.statsIncludeBalance ? state.categories : getFocusCats();
    const allTasks = getAllHistoricalTasks();
    const wkSet = new Set(getWeekKeys());
    const prevWkSet = new Set(getWeekKeys(getTodayKey(-7)));
    const catIdSet = new Set(cats.map((c) => c.id));
    const focusIdSet = new Set(getFocusCats().map((c) => c.id));

    const now = new Date();
    const curYM = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
    const prevMD = new Date(now.getFullYear(), now.getMonth() - 1, 1);
    const prevYM = `${prevMD.getFullYear()}-${String(prevMD.getMonth() + 1).padStart(2, '0')}`;

    const inScope = (dateKey) => state.statsGran === 'daily'
      ? dateKey === today
      : state.statsGran === 'weekly'
        ? wkSet.has(dateKey)
        : dateKey.startsWith(curYM);
    const inPrevScope = (dateKey) => state.statsGran === 'daily'
      ? dateKey === yesterday
      : state.statsGran === 'weekly'
        ? prevWkSet.has(dateKey)
        : dateKey.startsWith(prevYM);

    const scopeDays = state.statsGran === 'daily' ? 1 : state.statsGran === 'weekly' ? 7 : Math.max(1, now.getDate());
    const scopedLogs = state.logs.filter((l) => catIdSet.has(l.categoryId) && inScope(l.date));
    const prevLogs = state.logs.filter((l) => catIdSet.has(l.categoryId) && inPrevScope(l.date));
    const totalMin = scopedLogs.reduce((s, l) => s + l.minutes, 0);
    const prevMin = prevLogs.reduce((s, l) => s + l.minutes, 0);
    const deltaMin = totalMin - prevMin;

    const scopedTasks = allTasks.filter((t) => inScope(t.date));
    const doneCnt = scopedTasks.filter((t) => t.completed).length;
    const rate = scopedTasks.length ? Math.round((doneCnt / scopedTasks.length) * 100) : 0;

    // Estimate accuracy across worked tasks (actual logged / estimated)
    const worked = allTasks.filter((t) => (t.loggedMinutes || 0) > 0 && (t.estimatedMinutes || 0) > 0);
    const estSum = worked.reduce((s, t) => s + t.estimatedMinutes, 0);
    const logSum = worked.reduce((s, t) => s + t.loggedMinutes, 0);
    const accRatio = estSum > 0 ? Math.round((logSum / estSum) * 100) : null;

    // Active days in the last 7 days (logged focus OR completed a task)
    const last7 = Array.from({ length: 7 }, (_, i) => getTodayKey(i - 6));
    const activeDays7 = last7.filter((dk) =>
      state.logs.some((l) => l.date === dk && focusIdSet.has(l.categoryId)) ||
      allTasks.some((t) => t.date === dk && t.completed)
    ).length;

    const scopeLabel = state.statsGran === 'daily' ? 'Logged Today' : state.statsGran === 'weekly' ? 'Logged This Week' : 'Logged This Month';
    const prevWord = state.statsGran === 'daily' ? 'yesterday' : state.statsGran === 'weekly' ? 'last wk' : 'last mo';
    document.getElementById('kpi-logged-label').textContent = scopeLabel;
    document.getElementById('kpi-logged').textContent = fmtMin(totalMin);
    const deltaEl = document.getElementById('kpi-logged-delta');
    if (prevMin === 0 && totalMin === 0) {
      deltaEl.textContent = `No logs vs ${prevWord}`;
      deltaEl.className = 'text-[11px] font-mono tabular-nums text-muted mt-0.5 min-h-[16px]';
    } else if (deltaMin >= 0) {
      deltaEl.textContent = `+${fmtMin(deltaMin)} vs ${prevWord}`;
      deltaEl.className = 'text-[11px] font-mono tabular-nums text-emerald-500 mt-0.5 min-h-[16px]';
    } else {
      deltaEl.textContent = `-${fmtMin(Math.abs(deltaMin))} vs ${prevWord}`;
      deltaEl.className = 'text-[11px] font-mono tabular-nums text-amber-500 mt-0.5 min-h-[16px]';
    }

    document.getElementById('kpi-done').textContent = `${doneCnt} / ${scopedTasks.length}`;
    document.getElementById('kpi-rate').textContent = `${rate}% rate`;

    // Time Logged Stacked Bar Chart (ACTUAL ONLY — NO expected bars!)
    const buckets = buildBuckets(cats, allTasks);
    document.getElementById('stacked-legend').innerHTML =
      cats.map((c) => `<span class="inline-flex items-center gap-1.5"><span class="w-2.5 h-2.5 rounded-sm inline-block" style="background:${c.color}"></span>${esc(c.name)}</span>`).join('');

    const maxMin = Math.max(60, ...buckets.map((b) => cats.reduce((s, c) => s + (b.actual[c.id] || 0), 0)));
    const stackedEl = document.getElementById('stacked-chart');
    stackedEl.innerHTML = `
      <div class="relative flex-1 flex flex-col pt-2">
        <div class="relative flex items-stretch gap-2" style="height: 210px;">
          <div class="flex flex-col justify-between text-[10px] font-mono tabular-nums text-muted pr-1 pb-0.5 shrink-0 select-none text-right min-w-[34px]">
            <span>${fmtHr(maxMin)}</span>
            <span>${fmtHr(maxMin / 2)}</span>
            <span>0h</span>
          </div>
          <div class="relative flex-1 flex items-end justify-between gap-2 sm:gap-4 px-1 border-b app-divider" style="height: 210px; background-image: linear-gradient(to top, var(--grid-line) 1px, transparent 1px); background-size: 100% 50%;">
            ${buckets.map((b) => {
              const actTotal = cats.reduce((s, c) => s + (b.actual[c.id] || 0), 0);
              const actPct = actTotal > 0 ? Math.max(4, (actTotal / maxMin) * 100) : 0;
              const segs = cats.map((c) => {
                const v = b.actual[c.id] || 0;
                if (!v || !actTotal) return '';
                return `<div style="height:${(v / actTotal) * 100}%; background:${c.color};" title="${esc(c.name)}: ${fmtMin(v)}"></div>`;
              }).join('');
              const details = cats.filter((c) => (b.actual[c.id] || 0) > 0).map((c) => `${c.name} ${fmtMin(b.actual[c.id])}`).join(' · ');
              const caption = actTotal > 0 ? `${b.label} — ${fmtHr(actTotal)} (${details})` : `${b.label} — Nothing logged`;
              return `
                <button type="button" data-cap="${esc(caption)}" onmouseenter="setReadout('stacked-readout', this.dataset.cap)" onclick="setReadout('stacked-readout', this.dataset.cap)" class="flex-1 h-full flex flex-col items-center justify-end group focus:outline-none">
                  ${actTotal > 0 ? `<span class="text-[10px] font-mono tabular-nums text-muted group-hover:text-primary mb-1 leading-none">${fmtHr(actTotal)}</span><div class="w-full max-w-[44px] rounded-t-lg overflow-hidden flex flex-col-reverse bar-grow shadow-sm" style="height:${Math.min(88, actPct)}%;">${segs}</div>` : `<div class="w-full max-w-[44px] h-[2px] rounded-full app-subtle opacity-70"></div>`}
                </button>
              `;
            }).join('')}
          </div>
        </div>
        <div class="flex items-center gap-2 pt-2">
          <span class="min-w-[34px] pr-1 shrink-0"></span>
          <div class="flex-1 flex items-center justify-between gap-2 sm:gap-4 px-1">
            ${buckets.map((b) => `<span class="flex-1 text-center text-[11px] font-semibold text-muted truncate">${esc(b.label)}</span>`).join('')}
          </div>
        </div>
      </div>
    `;

    // 28-Day Consistency Heatmap (Focus + individual categories only; Focus uses sky blue distinct from Study indigo)
    let hmFilter = state.heatmapFilter || 'focus';
    if (hmFilter !== 'focus' && !state.categories.some((c) => c.id === hmFilter)) {
      hmFilter = 'focus';
      state.heatmapFilter = 'focus';
    }
    const focusHmColor = '#0ea5e9';
    const hmCatsEl = document.getElementById('heatmap-filters');
    if (hmCatsEl) {
      const chips = [
        { id: 'focus', label: 'Focus', color: focusHmColor },
        ...state.categories.map((c) => ({ id: c.id, label: c.name, color: c.color }))
      ];
      hmCatsEl.innerHTML = chips.map((ch) => {
        const active = hmFilter === ch.id;
        return `<button type="button" data-f="${esc(ch.id)}" onclick="setHeatmapFilter(this.dataset.f)" class="shrink-0 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[11px] font-semibold transition-all whitespace-nowrap ${active ? 'text-white shadow-sm' : 'app-subtle text-secondary hover:text-primary'}" ${active ? `style="background:${ch.color};"` : ''}><span class="w-2 h-2 rounded-full shrink-0" style="background:${active ? '#ffffff' : ch.color};"></span>${esc(ch.label)}</button>`;
      }).join('');
    }

    const activeCat = hmFilter !== 'focus' ? getCat(hmFilter) : null;
    const hmColor = activeCat ? activeCat.color : focusHmColor;
    const hmMatchCat = (catId) => hmFilter === 'focus' ? focusIdSet.has(catId) : catId === hmFilter;

    // Color scale dynamically tinted by the active filter color using color-mix
    const hmStyleFor = (lvl) => {
      if (lvl === 0) return 'background-color: var(--bg-subtle);';
      const pct = lvl === 1 ? 28 : lvl === 2 ? 52 : lvl === 3 ? 76 : 100;
      return `background-color: color-mix(in srgb, ${hmColor} ${pct}%, var(--bg-subtle));`;
    };

    const hmLegendEl = document.getElementById('heatmap-legend');
    if (hmLegendEl) {
      hmLegendEl.innerHTML = `<span>Less</span>${[0, 1, 2, 3, 4].map((l) => `<span class="w-3 h-3 rounded-sm inline-block" style="${hmStyleFor(l)}"></span>`).join('')}<span>More</span>`;
    }

    const hmEl = document.getElementById('stats-heatmap');
    const hmDays = Array.from({ length: 28 }, (_, i) => {
      const k = getTodayKey(i - 27);
      const min = state.logs.filter((l) => l.date === k && hmMatchCat(l.categoryId)).reduce((s, l) => s + l.minutes, 0);
      const doneTasksDay = allTasks.filter((t) => t.date === k && t.completed && hmMatchCat(t.categoryId)).length;
      const lvl = min >= 180 ? 4 : min >= 90 ? 3 : min >= 40 ? 2 : min > 0 ? 1 : 0;
      const dayLbl = parseDateKey(k).toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
      const taskWord = doneTasksDay === 1 ? 'task done' : 'tasks done';
      const lbl = `${dayLbl} · ${fmtMin(min)} · ${doneTasksDay} ${taskWord}`;
      return `<button type="button" data-cap="${esc(lbl)}" onmouseenter="setReadout('heatmap-readout', this.dataset.cap)" onclick="setReadout('heatmap-readout', this.dataset.cap)" style="${hmStyleFor(lvl)}${k === today ? ` box-shadow: inset 0 0 0 2px ${hmColor};` : ''}" class="hm-cell aspect-square rounded-lg focus:outline-none" title="${esc(lbl)}" aria-label="${esc(lbl)}"></button>`;
    });
    hmEl.innerHTML = hmDays.join('');
    const todayMinHm = state.logs.filter((l) => l.date === today && hmMatchCat(l.categoryId)).reduce((s, l) => s + l.minutes, 0);
    const todayDoneHm = allTasks.filter((t) => t.date === today && t.completed && hmMatchCat(t.categoryId)).length;
    const todayWord = todayDoneHm === 1 ? 'task done' : 'tasks done';
    setReadout('heatmap-readout', `Today · ${fmtMin(todayMinHm)} · ${todayDoneHm} ${todayWord}`);

    // Category Breakdown & Weekly Pace Table (3 clean columns — NO Done column!)
    const limRows = evalLimits();
    document.getElementById('stats-limits-list').innerHTML = `
      <div class="grid grid-cols-12 gap-3 pb-2 text-[11px] font-semibold text-muted">
        <span class="col-span-5">Category</span>
        <span class="col-span-3 text-right">Logged</span>
        <span class="col-span-4 text-right">Weekly Pace</span>
      </div>
      ${limRows.map((r) => {
        const pMin = state.logs.filter((l) => l.categoryId === r.cat.id && inScope(l.date)).reduce((s, l) => s + l.minutes, 0);
        const cap = Math.max(r.cat.upperH || 0, r.cat.targetH || 0, r.actualH, 1);
        const pct = Math.min(100, (r.actualH / cap) * 100);
        const tone = r.status === 'exceeded' ? 'text-rose-500' : r.status === 'approaching' ? 'text-amber-500' : r.status === 'below' ? 'text-sky-500' : 'text-emerald-500';
        const statusTxt = r.status === 'exceeded' ? 'Over' : r.status === 'approaching' ? 'Near' : r.status === 'below' ? 'Low' : 'On track';
        const barCol = r.status === 'exceeded' ? '#f43f5e' : r.cat.color;
        return `
          <div class="grid grid-cols-12 gap-3 py-3 items-center text-xs">
            <div class="col-span-5 flex items-center gap-2 min-w-0">
              <span class="w-2.5 h-2.5 rounded-full shrink-0" style="background:${r.cat.color}"></span>
              <span class="font-semibold truncate">${esc(r.cat.name)}</span>
            </div>
            <div class="col-span-3 text-right font-mono tabular-nums font-semibold text-primary">${fmtMin(pMin)}<span class="block text-[10px] font-normal text-muted">${fmtMin(Math.round(pMin / scopeDays))}/d</span></div>
            <div class="col-span-4 space-y-1">
              <div class="flex items-center justify-between gap-2 text-[11px]">
                <span class="font-semibold ${tone}">${statusTxt}</span>
                <span class="font-mono tabular-nums text-muted">${fmtHr(r.actualMin)} / ${r.cat.targetH}h</span>
              </div>
              <div class="w-full h-1.5 rounded-full app-subtle overflow-hidden">
                <div class="h-full rounded-full transition-all duration-300" style="width:${pct}%; background:${barCol};"></div>
              </div>
            </div>
          </div>
        `;
      }).join('')}
    `;

    // Time Split Donut (scoped to active period!)
    const sliceData = cats.map((c) => ({
      c,
      min: scopedLogs.filter((l) => l.categoryId === c.id).reduce((s, l) => s + l.minutes, 0)
    })).filter((x) => x.min > 0);
    const grand = sliceData.reduce((s, x) => s + x.min, 0);
    const donutEl = document.getElementById('stats-donut');
    if (!grand) {
      donutEl.innerHTML = `<p class="text-xs text-muted py-6">No time logged in this period</p>`;
    } else {
      const r = 46, circ = 2 * Math.PI * r;
      let off = 0;
      const circles = sliceData.map((x) => {
        const len = (x.min / grand) * circ;
        const s = `<circle cx="60" cy="60" r="${r}" fill="transparent" stroke="${x.c.color}" stroke-width="14" stroke-dasharray="${len} ${circ}" stroke-dashoffset="${-off}" transform="rotate(-90 60 60)" />`;
        off += len;
        return s;
      }).join('');
      donutEl.innerHTML = `
        <svg width="120" height="120" viewBox="0 0 120 120" class="shrink-0">
          <circle cx="60" cy="60" r="${r}" fill="transparent" stroke="var(--bg-subtle)" stroke-width="14" />
          ${circles}
          <text x="60" y="64" text-anchor="middle" fill="var(--text-primary)" font-size="13" font-weight="700" font-family="JetBrains Mono, monospace">${fmtHr(grand)}</text>
        </svg>
        <div class="flex-1 w-full space-y-1.5">
          ${sliceData.map((x) => `
            <div class="flex items-center justify-between text-xs">
              <span class="flex items-center gap-2"><span class="w-2.5 h-2.5 rounded-full" style="background:${x.c.color}"></span>${esc(x.c.name)}</span>
              <span class="font-mono tabular-nums text-secondary">${Math.round((x.min / grand) * 100)}%</span>
            </div>
          `).join('')}
        </div>
      `;
    }
  }

  function setReadout(id, text) {
    const el = document.getElementById(id);
    if (el) el.textContent = text;
  }

  // ==================== RENDER: BREAKS (UPCOMING + ADD REWARD) ====================
  function renderRewards() {
    ['available', 'claimed'].forEach((f) => {
      document.getElementById(`rew-f-${f}`).className = `px-3 py-1.5 rounded-lg whitespace-nowrap ${state.rewardFilter === f ? 'seg-active' : 'seg-idle'}`;
    });

    const isUpcoming = state.rewardFilter === 'available';
    const headingEl = document.getElementById('breaks-list-heading');
    const countEl = document.getElementById('breaks-list-count');
    if (headingEl) headingEl.textContent = isUpcoming ? 'Upcoming Breaks' : 'Claimed Breaks';

    let filtered = isUpcoming
      ? state.buckets.filter((b) => !b.claimed)
      : state.buckets.filter((b) => b.claimed);
    if (isUpcoming) {
      filtered = filtered.slice().sort((a, b) => Number(b.unlocked) - Number(a.unlocked));
    }
    if (countEl) countEl.textContent = String(filtered.length);

    document.getElementById('earned-breaks-list').innerHTML = filtered.length ? filtered.map((b) => {
      const members = state.tasks.filter((t) => t.bucketId === b.id);
      const done = members.filter((t) => t.completed).length;
      const left = members.length - done;
      const pct = members.length ? Math.round((done / members.length) * 100) : 0;
      const tasksHtml = members.length ? `<div class="space-y-1.5 pt-1">${members.map((m) => `
        <div class="flex items-center justify-between gap-2 text-xs">
          <button type="button" onclick="toggleTaskDone('${m.id}')" class="flex-1 min-w-0 flex items-center gap-2 text-left py-0.5 hover:opacity-85">
            <span class="w-4 h-4 rounded border flex items-center justify-center shrink-0 ${m.completed ? 'bg-emerald-500 border-emerald-500 text-white check-pop' : 'border-slate-400/50'}">${m.completed ? '<i data-lucide="check" class="w-3 h-3"></i>' : ''}</span>
            <span class="truncate ${m.completed ? 'line-through text-muted' : 'text-primary font-medium'}">${esc(m.title)}</span>
          </button>
          ${isUpcoming ? `<button type="button" onclick="assignTaskToBucket('${m.id}', '')" aria-label="Remove task" class="text-muted hover:text-rose-500 p-0.5 shrink-0"><i data-lucide="x" class="w-3.5 h-3.5"></i></button>` : ''}
        </div>
      `).join('')}</div>` : `<div class="text-xs text-muted pt-1">No tasks assigned yet</div>`;

      return `
        <div class="app-subtle rounded-xl p-4 space-y-2.5">
          <div class="flex items-start justify-between gap-3">
            <div class="min-w-0">
              <div class="text-sm font-bold truncate">${esc(b.breakName)} <span class="text-xs font-mono font-normal text-muted">· ${b.breakMinutes}m</span></div>
              <div class="text-xs text-muted mt-0.5 truncate">${esc(b.name)}${isUpcoming && members.length ? (b.unlocked ? ' · Ready to claim' : ` · ${left} task${left === 1 ? '' : 's'} left`) : ''}</div>
            </div>
            <div class="flex items-center gap-1.5 shrink-0">
              ${isUpcoming && b.unlocked ? `<button type="button" onclick="claimBreak('${b.id}')" class="min-h-[34px] px-3 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold whitespace-nowrap">Take Break</button>` : ''}
              ${isUpcoming ? `<button type="button" onclick="openAssignTasksToBucketModal('${b.id}')" class="min-h-[34px] px-2.5 rounded-lg text-xs font-semibold text-accent hover:opacity-80 whitespace-nowrap" style="background: var(--bg-surface);">+ Tasks</button>` : ''}
              <button type="button" onclick="deleteBucket('${b.id}')" aria-label="Delete reward" class="min-h-[34px] min-w-[34px] rounded-lg text-muted hover:text-rose-500 flex items-center justify-center"><i data-lucide="trash-2" class="w-3.5 h-3.5"></i></button>
            </div>
          </div>
          ${isUpcoming ? `<div class="w-full h-1.5 rounded-full overflow-hidden" style="background: var(--bg-surface);"><div class="h-full rounded-full transition-all duration-300" style="width:${pct}%; background:${b.unlocked ? '#10b981' : 'var(--accent)'};"></div></div>` : ''}
          ${tasksHtml}
        </div>
      `;
    }).join('') : `<div class="py-8 text-center">${emptyStateSvg()}<p class="text-xs text-muted">${isUpcoming ? 'Add a break reward to link tasks and earn it' : 'No claimed breaks yet'}</p></div>`;

    const presetWrap = document.getElementById('reward-quick-presets');
    if (presetWrap) {
      presetWrap.innerHTML = state.breakPresets.map((p) => `
        <button type="button" data-name="${esc(p.name)}" data-mins="${p.minutes}" onclick="fillRewardForm(this.dataset.name, Number(this.dataset.mins))" class="px-2.5 py-1 rounded-lg app-subtle text-xs font-medium text-secondary hover:text-primary whitespace-nowrap">${esc(p.name)} · ${p.minutes}m</button>
      `).join('');
    }
    refreshIcons();
  }

  function fillRewardForm(name, mins) {
    const nEl = document.getElementById('reward-break-name');
    const mEl = document.getElementById('reward-break-mins');
    if (nEl) nEl.value = name;
    if (mEl) mEl.value = mins;
    AudioFX.click();
  }

  function handleAddRewardFromPage(e) {
    e.preventDefault();
    const breakName = document.getElementById('reward-break-name').value.trim();
    const groupName = document.getElementById('reward-group-name').value.trim() || `${breakName} Goal`;
    const breakMinutes = Math.max(5, Math.min(120, parseInt(document.getElementById('reward-break-mins').value, 10) || 15));
    if (!breakName) return;
    const bId = uid('b');
    state.buckets.unshift({
      id: bId,
      name: groupName,
      breakName,
      breakMinutes,
      date: getTodayKey(0),
      unlocked: false,
      claimed: false
    });
    if (!state.breakPresets.some((p) => p.name.toLowerCase() === breakName.toLowerCase())) {
      state.breakPresets.push({ id: uid('bp'), name: breakName, minutes: breakMinutes });
    }
    document.getElementById('reward-break-name').value = '';
    document.getElementById('reward-group-name').value = '';
    saveState();
    AudioFX.click();
    renderAll();
    showToast('Break reward added', '', null, 2000);
  }

  function openAssignTasksToBucketModal(bucketId) {
    const b = state.buckets.find((x) => x.id === bucketId);
    if (!b) return;
    const openTasks = state.tasks.filter((t) => !t.completed);
    AudioFX.click();
    openModal(`
      <div class="space-y-3">
        <h3 class="text-base font-bold pr-8 truncate">Assign Tasks · ${esc(b.breakName)}</h3>
        <div class="space-y-1.5 max-h-64 overflow-y-auto pr-1">
          ${openTasks.length ? openTasks.map((t) => {
            const inThis = t.bucketId === b.id;
            return `
              <button type="button" onclick="assignTaskToBucket('${t.id}', '${inThis ? '' : b.id}'); openAssignTasksToBucketModal('${b.id}');" class="w-full px-3 py-2.5 rounded-xl flex items-center justify-between gap-2 text-left ${inThis ? 'nav-btn-active' : 'app-subtle'}">
                <span class="text-xs font-semibold truncate">${esc(t.title)}</span>
                <span class="text-[11px] font-mono shrink-0">${inThis ? 'Added' : '+ Add'}</span>
              </button>
            `;
          }).join('') : `<p class="text-xs text-muted py-4 text-center">No open tasks. Add tasks in Plan first.</p>`}
        </div>
        <button type="button" onclick="closeModal()" class="w-full min-h-[40px] rounded-xl text-xs font-bold text-white" style="background: linear-gradient(135deg, var(--accent), var(--accent-2));">Done</button>
      </div>
    `);
  }

  // ==================== SETTINGS ====================
  function openSettingsModal() {
    AudioFX.click();
    openModal(`
      <div class="space-y-4">
        <h3 class="text-lg font-bold pr-8">Settings</h3>
        <div class="divide-y app-divider">
          <div class="py-3 flex items-center justify-between">
            <span class="text-sm font-medium">Dark Theme</span>
            <button type="button" onclick="toggleTheme()" class="w-11 h-6 rounded-full p-0.5 transition-colors ${state.darkTheme ? 'bg-indigo-600' : 'bg-slate-400'}">
              <div class="w-5 h-5 rounded-full bg-white transition-transform ${state.darkTheme ? 'translate-x-5' : ''}"></div>
            </button>
          </div>
          <div class="py-3 flex items-center justify-between">
            <span class="text-sm font-medium">Sound</span>
            <button type="button" onclick="toggleSound()" class="w-11 h-6 rounded-full p-0.5 transition-colors ${state.soundEnabled ? 'bg-emerald-500' : 'bg-slate-400'}">
              <div class="w-5 h-5 rounded-full bg-white transition-transform ${state.soundEnabled ? 'translate-x-5' : ''}"></div>
            </button>
          </div>
          <div class="py-3 flex items-center justify-between">
            <span class="text-sm font-medium">Timer Length</span>
            <input type="number" min="5" max="90" step="5" value="${state.pomoMinutes || 25}" onchange="setPomoMins(this.value)" class="app-input w-20 min-h-[36px] px-2 rounded-lg text-xs font-mono text-center" />
          </div>
        </div>
        <div class="grid grid-cols-2 gap-2 pt-1">
          <button type="button" onclick="loadSample()" class="min-h-[40px] rounded-xl app-subtle text-xs font-bold">Sample Data</button>
          <button type="button" onclick="resetAll()" class="min-h-[40px] rounded-xl bg-rose-500/15 text-rose-500 text-xs font-bold">Reset</button>
        </div>
      </div>
    `);
  }

  function toggleTheme() { state.darkTheme = !state.darkTheme; saveState(); applyTheme(); openSettingsModal(); }
  function toggleSound() { state.soundEnabled = !state.soundEnabled; saveState(); openSettingsModal(); }
  function setPomoMins(v) { state.pomoMinutes = Math.max(5, Math.min(90, parseInt(v, 10) || 25)); saveState(); renderTimer(); }
  function applyTheme() { document.documentElement.classList.toggle('dark', Boolean(state.darkTheme)); }

  function loadSample() {
    stopTimerLoop();
    const fresh = createDefaultState();
    const t0 = getTodayKey(0);
    fresh.darkTheme = state.darkTheme;
    fresh.soundEnabled = state.soundEnabled;
    fresh.streak = 5;
    fresh.lastActiveDate = t0;
    fresh.logs = [
      { id: 'l1', date: t0, categoryId: 'study', minutes: 60, taskId: 't1', createdAt: Date.now() - 10800000 },
      { id: 'l2', date: t0, categoryId: 'research', minutes: 45, taskId: 't2', createdAt: Date.now() - 7200000 },
      { id: 'l3', date: t0, categoryId: 'work', minutes: 90, taskId: 't3', createdAt: Date.now() - 3600000 },
      { id: 'l5', date: getTodayKey(-1), categoryId: 'study', minutes: 90, taskId: '', createdAt: Date.now() - 86400000 },
      { id: 'l6', date: getTodayKey(-1), categoryId: 'work', minutes: 105, taskId: '', createdAt: Date.now() - 86400000 },
      { id: 'l7', date: getTodayKey(-2), categoryId: 'research', minutes: 110, taskId: '', createdAt: Date.now() - 172800000 },
      { id: 'l8', date: getTodayKey(-3), categoryId: 'work', minutes: 150, taskId: '', createdAt: Date.now() - 259200000 },
      { id: 'l9', date: getTodayKey(-4), categoryId: 'study', minutes: 75, taskId: '', createdAt: Date.now() - 345600000 },
      { id: 'l10', date: getTodayKey(-5), categoryId: 'research', minutes: 60, taskId: '', createdAt: Date.now() - 432000000 },
      { id: 'l11', date: getTodayKey(-7), categoryId: 'study', minutes: 120, taskId: '', createdAt: Date.now() - 604800000 },
      { id: 'l12', date: getTodayKey(-8), categoryId: 'work', minutes: 135, taskId: '', createdAt: Date.now() - 691200000 },
      { id: 'l13', date: getTodayKey(-10), categoryId: 'research', minutes: 90, taskId: '', createdAt: Date.now() - 864000000 },
      { id: 'l14', date: getTodayKey(-12), categoryId: 'study', minutes: 100, taskId: '', createdAt: Date.now() - 1036800000 }
    ];
    fresh.archivedTasks = [
      { id: 'a1', title: 'Draft Intro', categoryId: 'research', date: getTodayKey(-1), completed: true, estimatedMinutes: 45, loggedMinutes: 45, steps: [] },
      { id: 'a2', title: 'API Spec', categoryId: 'work', date: getTodayKey(-1), completed: true, estimatedMinutes: 60, loggedMinutes: 65, steps: [] },
      { id: 'a3', title: 'Review Notes', categoryId: 'study', date: getTodayKey(-2), completed: true, estimatedMinutes: 40, loggedMinutes: 35, steps: [] },
      { id: 'a4', title: 'Read Paper 4', categoryId: 'research', date: getTodayKey(-3), completed: true, estimatedMinutes: 60, loggedMinutes: 55, steps: [] },
      { id: 'a5', title: 'Sprint Cleanup', categoryId: 'work', date: getTodayKey(-4), completed: false, estimatedMinutes: 30, loggedMinutes: 15, steps: [] },
      { id: 'a6', title: 'Problem Set 2', categoryId: 'study', date: getTodayKey(-5), completed: true, estimatedMinutes: 50, loggedMinutes: 50, steps: [] }
    ];
    const t1 = fresh.tasks.find((x) => x.id === 't1');
    const t2 = fresh.tasks.find((x) => x.id === 't2');
    const t3 = fresh.tasks.find((x) => x.id === 't3');
    if (t1) t1.loggedMinutes = 60;
    if (t2) t2.loggedMinutes = 45;
    if (t3) t3.loggedMinutes = 90;
    state = fresh;
    saveState();
    closeModal();
    renderAll();
    showToast('Sample data loaded', '', null, 2200);
  }

  function resetAll() {
    stopTimerLoop();
    const dark = state.darkTheme;
    const sound = state.soundEnabled;
    state = createDefaultState();
    state.darkTheme = dark;
    state.soundEnabled = sound;
    state.logs = [];
    state.archivedTasks = [];
    saveState();
    closeModal();
    renderAll();
  }

  function renderAll() {
    applyTheme();
    renderDay();
    renderPlan();
    renderStats();
    renderRewards();
    refreshIcons();
  }

  Object.assign(window, {
    switchTab, openLimitsModal, openCategoriesModal, openSettingsModal,
    openNewBucketModal, fillBucketPreset, handleAddBucket, deleteBucket, assignTaskToBucket,
    openAssignBucketModal, openAssignTasksToBucketModal, startBreakFromBucket, claimBreak,
    handleAddRewardFromPage, fillRewardForm, handleAddBreakPreset, deleteBreakPreset,
    handleAddCategory, openColorPickerModal, pickCategoryColor, renameCategory, toggleCategoryType, cycleCategoryColor, deleteCategory,
    onTaskDragStart, onTaskDragEnd, onBucketDragOver, onBucketDragLeave, onBucketDrop,
    flushCompleted, undoFlush, setAgendaFilter, setPlanDate, setPlanEst, pickPlanCategory,
    setPlanNewCatType, updatePlanNewCatHint,
    addDraftStep, removeDraftStep, handleAddTask, toggleTaskDone, toggleStep, addInlineStep,
    toggleExpand, deleteTask, moveTaskToToday, updateCatLimit,
    toggleTimerPanel, setTimerMode, selectFocusCat, selectFocusTask, startTaskNow, toggleTimer, finishTimer, resetTimer,
    openLogTimeModal, pickLogCat, handleLogTimeSubmit,
    quickLogFocus, logBalance, openCustomBalanceModal, handleCustomBalanceLog, undoLastLog, deleteLog,
    setStatsGran, toggleStatsAll, setHeatmapFilter, setReadout, setRewardFilter,
    startRecovery5m, snoozeSlacking, toggleTheme, toggleSound, setPomoMins, loadSample, resetAll,
    closeModal, handleModalBackdrop, hideToast, hideDopaminePop
  });

  document.addEventListener('DOMContentLoaded', () => {
    runAutoDailyFlush();
    switchTab(state.activeTab || 'day');
    if (state.timer.running && !state.timer.paused) ensureTimerLoop();
    setTimeout(maybeAutoSlacking, 12000);
  });
})();
