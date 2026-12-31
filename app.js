/* Cadence v31 · No focus max-cap warnings, punchier visual celebration, modern alert cards */
(() => {
  'use strict';

  let state = null;

  const STORAGE_KEY = 'focus_xp_v3';
  const DEMO_BACKUP_KEY = 'focus_xp_real_backup_v1';
  const LEGACY_KEYS = ['focus_xp_v2', 'focus_clean_v1', 'focusquest_clean_v1'];

  const PALETTE = [
    '#dc2626', // Crimson
    '#ef4444', // Red
    '#f43f5e', // Rose
    '#ec4899', // Pink
    '#d946ef', // Fuchsia
    '#a855f7', // Purple
    '#8b5cf6', // Violet
    '#6366f1', // Indigo
    '#3b82f6', // Blue
    '#2563eb', // Royal Blue
    '#0ea5e9', // Sky Blue
    '#06b6d4', // Cyan
    '#14b8a6', // Teal
    '#10b981', // Emerald
    '#22c55e', // Green
    '#84cc16', // Lime
    '#eab308', // Yellow
    '#f59e0b', // Amber
    '#f97316', // Orange
    '#ea580c', // Burnt Orange
    '#b45309', // Bronze
    '#78716c', // Stone
    '#64748b', // Slate
    '#475569'  // Charcoal
  ];

  const BREAK_TIME_PRESETS = [10, 15, 25, 30, 45, 60, 90];

  const NUDGE_QUOTES = [
    'Five honest minutes now beats another hour of waiting to feel ready.',
    'Clear one small step first and let momentum carry the rest.',
    'You planned these tasks for a reason · start the clock and finish one.',
    'Unfinished days pile up fast. Reset your pace with a short sprint.',
    'Done beats perfect. Lock in for five minutes right now.'
  ];

  const WIN_QUOTES = [
    'Crushed it!',
    'Clean finish · momentum up',
    'Locked in · keep rolling',
    'Another win in the books',
    'Sharp execution!'
  ];

  // ==================== DATE, TIME ZONE & FORMAT HELPERS ====================
  const TIME_ZONE_PRESETS = [
    { id: 'Asia/Kolkata', label: 'India (IST)' },
    { id: 'UTC', label: 'UTC' },
    { id: 'Europe/London', label: 'London (GMT/BST)' },
    { id: 'Europe/Berlin', label: 'Central Europe (CET)' },
    { id: 'Asia/Dubai', label: 'Dubai (GST)' },
    { id: 'Asia/Karachi', label: 'Pakistan (PKT)' },
    { id: 'Asia/Dhaka', label: 'Bangladesh (BST)' },
    { id: 'Asia/Bangkok', label: 'Bangkok (ICT)' },
    { id: 'Asia/Singapore', label: 'Singapore (SGT)' },
    { id: 'Asia/Shanghai', label: 'China (CST)' },
    { id: 'Asia/Tokyo', label: 'Tokyo (JST)' },
    { id: 'Australia/Sydney', label: 'Sydney (AEST)' },
    { id: 'America/New_York', label: 'US Eastern (ET)' },
    { id: 'America/Chicago', label: 'US Central (CT)' },
    { id: 'America/Denver', label: 'US Mountain (MT)' },
    { id: 'America/Los_Angeles', label: 'US Pacific (PT)' }
  ];

  function getDeviceTimeZone() {
    try {
      return Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC';
    } catch {
      return 'UTC';
    }
  }

  function isValidTimeZone(tz) {
    if (!tz || typeof tz !== 'string') return false;
    try {
      Intl.DateTimeFormat(undefined, { timeZone: tz });
      return true;
    } catch {
      return false;
    }
  }

  function getActiveTimeZone() {
    const saved = state && typeof state.timeZone === 'string' ? state.timeZone : '';
    return saved && isValidTimeZone(saved) ? saved : getDeviceTimeZone();
  }

  const WEEKDAY_MAP = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 };

  function getNowParts(tzOverride = '') {
    const now = new Date();
    const tz = tzOverride && isValidTimeZone(tzOverride) ? tzOverride : getActiveTimeZone();
    try {
      const fmt = new Intl.DateTimeFormat('en-US', {
        timeZone: tz,
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
        weekday: 'short',
        hourCycle: 'h23'
      });
      const parts = {};
      fmt.formatToParts(now).forEach((p) => { parts[p.type] = p.value; });
      const year = parseInt(parts.year, 10) || now.getFullYear();
      const month = parseInt(parts.month, 10) || (now.getMonth() + 1);
      const day = parseInt(parts.day, 10) || now.getDate();
      const hour = (parseInt(parts.hour, 10) || 0) % 24;
      const minute = parseInt(parts.minute, 10) || 0;
      const second = parseInt(parts.second, 10) || 0;
      const dayOfWeek = WEEKDAY_MAP[parts.weekday] !== undefined ? WEEKDAY_MAP[parts.weekday] : now.getDay();
      const dateKey = `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
      return { year, month, day, hour, minute, second, minsNow: hour * 60 + minute, dayOfWeek, dateKey, tz };
    } catch {
      const year = now.getFullYear();
      const month = now.getMonth() + 1;
      const day = now.getDate();
      const hour = now.getHours();
      const minute = now.getMinutes();
      const second = now.getSeconds();
      return {
        year, month, day, hour, minute, second,
        minsNow: hour * 60 + minute,
        dayOfWeek: now.getDay(),
        dateKey: `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`,
        tz: 'UTC'
      };
    }
  }

  function formatTimeZoneOffset(tz) {
    try {
      const parts = new Intl.DateTimeFormat('en-US', { timeZone: tz, timeZoneName: 'shortOffset' }).formatToParts(new Date());
      const raw = (parts.find((p) => p.type === 'timeZoneName') || {}).value || '';
      return raw.replace('GMT', 'UTC') || 'UTC';
    } catch {
      return '';
    }
  }

  function formatLiveClock(tz) {
    const active = tz && isValidTimeZone(tz) ? tz : getActiveTimeZone();
    try {
      const dateStr = new Intl.DateTimeFormat(undefined, { timeZone: active, month: 'short', day: 'numeric' }).format(new Date());
      const timeStr = new Intl.DateTimeFormat(undefined, { timeZone: active, hour: 'numeric', minute: '2-digit' }).format(new Date());
      return `${dateStr} · ${timeStr}`;
    } catch {
      return new Date().toLocaleString();
    }
  }

  function getTimeZoneDisplayName(tz) {
    if (!tz) return `Auto (${formatTimeZoneOffset(getDeviceTimeZone()) || getDeviceTimeZone()})`;
    const preset = TIME_ZONE_PRESETS.find((p) => p.id === tz);
    if (preset) return preset.label;
    return tz.split('/').pop().replaceAll('_', ' ');
  }

  function getAllTimeZoneOptions() {
    const deviceTz = getDeviceTimeZone();
    const seen = new Set();
    const out = [];
    out.push({ id: '', label: `Auto (Device · ${deviceTz.split('/').pop().replaceAll('_', ' ')})`, offset: formatTimeZoneOffset(deviceTz), search: `auto device ${deviceTz}`.toLowerCase() });
    TIME_ZONE_PRESETS.forEach((p) => {
      seen.add(p.id);
      const off = formatTimeZoneOffset(p.id);
      out.push({ id: p.id, label: p.label, offset: off, search: `${p.label} ${p.id} ${off}`.toLowerCase() });
    });
    if (typeof Intl.supportedValuesOf === 'function') {
      try {
        Intl.supportedValuesOf('timeZone').forEach((id) => {
          if (seen.has(id)) return;
          seen.add(id);
          const nice = id.replaceAll('_', ' ');
          out.push({ id, label: nice, offset: '', search: `${nice} ${id}`.toLowerCase() });
        });
      } catch { /* ignore unsupported */ }
    }
    return out;
  }

  function toDateKey(d) {
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  }

  function getTodayKey(offsetDays = 0) {
    const p = getNowParts();
    const d = new Date(p.year, p.month - 1, p.day, 12, 0, 0, 0);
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
      dailyFocusTargetH: 4,
      timeZone: '',
      showTimer: false,
      activeTab: 'day',
      agendaFilter: 'all',
      planDate: today,
      statsGran: 'daily',
      statsIncludeBalance: true,
      statsFocusOnly: false,
      hiddenStats: {},
      chartCatFilter: 'all',
      heatmapFilter: 'focus',
      rewardFilter: 'available',
      streak: 0,
      lastActiveDate: null,
      lastFlushDate: today,
      lastFlushBatch: null,
      lastLogId: null,
      slackingSnoozeUntil: 0,
      endOfDayAlertDate: '',
      endOfWeekAlertDate: '',
      restDays: {},
      milestonesClaimed: {},
      limitAlertState: {},
      dismissedMaxAlerts: {},
      dismissedInactiveAlerts: {},
      hourlyReminderEnabled: false,
      lastHourlyReminderAt: 0,
      trackedCatIds: [],
      trackedTargets: {},
      trackedPeriods: {},
      tagDefs: [],
      dismissedTagSuggestions: [],
      trackedTags: [],
      trackedTagPeriods: {},
      motivationMessages: [],
      legacyQuoteRemoved: true,
      motivationDisabledMsgs: [],
      motivationMedia: [],
      motivationSchedule: 'daily',
      motivationDailyTime: '09:00',
      motivationCustomMode: 'interval',
      motivationIntervalVal: 90,
      motivationIntervalUnit: 'min',
      motivationCustomTimes: ['09:00', '14:00', '20:00'],
      motivationPlayOrder: 'random',
      motivationNextIdx: 0,
      motivationFiredSlots: {},
      motivationSpeak: true,
      lastMotivationAt: 0,
      lastMotivationDate: '',
      isDemo: false,
      categories: defaultCategories(),
      recentCategoryIds: ['study', 'work', 'research'],
      buckets: [],
      breakPresets: [],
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
        merged.categories = merged.categories.map((c) => ({ ...c, type: c && c.type === 'balance' ? 'balance' : (c && c.type === 'obligation' ? 'obligation' : 'focus') }));
        if (!Array.isArray(merged.tasks)) merged.tasks = [];
        if (!Array.isArray(merged.archivedTasks)) merged.archivedTasks = [];
        if (!Array.isArray(merged.buckets)) merged.buckets = [];
        if (!Array.isArray(merged.breakPresets)) merged.breakPresets = [];
        // Strip legacy hardcoded break suggestions if user never edited them
        const legacyIds = new Set(['bp1', 'bp2', 'bp3']);
        const legacyNames = new Set(['Coffee Break', 'Walk & Music', 'Watch Episode']);
        merged.breakPresets = merged.breakPresets.filter((p) => !(legacyIds.has(p.id) && legacyNames.has(p.name)));
        if (!Array.isArray(merged.logs)) merged.logs = [];
        if (!Array.isArray(merged.recentCategoryIds)) merged.recentCategoryIds = merged.categories.map((c) => c.id).slice(0, 6);
        if (!merged.milestonesClaimed) merged.milestonesClaimed = {};
        if (!merged.limitAlertState) merged.limitAlertState = {};
        if (!merged.restDays || typeof merged.restDays !== 'object') merged.restDays = {};
        if (typeof merged.dailyFocusTargetH !== 'number' || Number.isNaN(merged.dailyFocusTargetH)) merged.dailyFocusTargetH = 4;
        if (typeof merged.endOfDayAlertDate !== 'string') merged.endOfDayAlertDate = '';
        if (typeof merged.endOfWeekAlertDate !== 'string') merged.endOfWeekAlertDate = '';
        if (!merged.dismissedMaxAlerts || typeof merged.dismissedMaxAlerts !== 'object') merged.dismissedMaxAlerts = {};
        if (!merged.dismissedInactiveAlerts || typeof merged.dismissedInactiveAlerts !== 'object') merged.dismissedInactiveAlerts = {};
        if (typeof merged.hourlyReminderEnabled !== 'boolean') merged.hourlyReminderEnabled = false;
        if (typeof merged.lastHourlyReminderAt !== 'number' || Number.isNaN(merged.lastHourlyReminderAt)) merged.lastHourlyReminderAt = 0;
        if (!Array.isArray(merged.trackedCatIds)) merged.trackedCatIds = [];
        if (!merged.trackedTargets || typeof merged.trackedTargets !== 'object') merged.trackedTargets = {};
        if (!merged.trackedPeriods || typeof merged.trackedPeriods !== 'object') merged.trackedPeriods = {};
        if (!Array.isArray(merged.tagDefs)) merged.tagDefs = [];
        if (!Array.isArray(merged.dismissedTagSuggestions)) merged.dismissedTagSuggestions = [];
        if (!Array.isArray(merged.trackedTags)) merged.trackedTags = [];
        if (!merged.trackedTagPeriods || typeof merged.trackedTagPeriods !== 'object') merged.trackedTagPeriods = {};
        if (!Array.isArray(merged.motivationMessages)) merged.motivationMessages = [];
        if (!parsed.legacyQuoteRemoved) {
          const legacyQuote = 'If you want to get ahead, you can at least work as hard as them.';
          merged.motivationMessages = merged.motivationMessages.filter((m) => String(m || '').trim() !== legacyQuote);
          merged.legacyQuoteRemoved = true;
        }
        if (!Array.isArray(merged.motivationDisabledMsgs)) merged.motivationDisabledMsgs = [];
        if (!Array.isArray(merged.motivationMedia)) merged.motivationMedia = [];
        if (!['daily', '2h', 'custom', 'manual'].includes(merged.motivationSchedule)) merged.motivationSchedule = 'daily';
        if (typeof merged.motivationDailyTime !== 'string') merged.motivationDailyTime = '09:00';
        if (!['interval', 'times'].includes(merged.motivationCustomMode)) merged.motivationCustomMode = 'interval';
        if (typeof merged.motivationIntervalVal !== 'number' || Number.isNaN(merged.motivationIntervalVal) || merged.motivationIntervalVal < 1) merged.motivationIntervalVal = 90;
        if (!['min', 'hr'].includes(merged.motivationIntervalUnit)) merged.motivationIntervalUnit = 'min';
        if (!Array.isArray(merged.motivationCustomTimes)) merged.motivationCustomTimes = ['09:00', '14:00', '20:00'];
        if (!['random', 'order'].includes(merged.motivationPlayOrder)) merged.motivationPlayOrder = 'random';
        if (typeof merged.motivationNextIdx !== 'number' || Number.isNaN(merged.motivationNextIdx)) merged.motivationNextIdx = 0;
        if (!merged.motivationFiredSlots || typeof merged.motivationFiredSlots !== 'object') merged.motivationFiredSlots = {};
        if (typeof merged.motivationSpeak !== 'boolean') merged.motivationSpeak = true;
        delete merged.motivationAudioName;
        if (typeof merged.lastMotivationAt !== 'number' || Number.isNaN(merged.lastMotivationAt)) merged.lastMotivationAt = 0;
        if (typeof merged.lastMotivationDate !== 'string') merged.lastMotivationDate = '';
        if (typeof merged.statsFocusOnly !== 'boolean') merged.statsFocusOnly = false;
        merged.statsIncludeBalance = !merged.statsFocusOnly;
        if (!merged.hiddenStats || typeof merged.hiddenStats !== 'object') merged.hiddenStats = {};
        if (typeof merged.timeZone !== 'string' || (merged.timeZone && !isValidTimeZone(merged.timeZone))) merged.timeZone = '';
        if (typeof merged.chartCatFilter !== 'string') merged.chartCatFilter = 'all';
        if (typeof merged.isDemo !== 'boolean') merged.isDemo = false;
        // Remove legacy auto-seeded "Deep Sprint" bucket cleanly
        if (merged.buckets.some((b) => b.id === 'b_morning' && b.name === 'Deep Sprint')) {
          merged.buckets = merged.buckets.filter((b) => !(b.id === 'b_morning' && b.name === 'Deep Sprint'));
          merged.tasks.forEach((t) => {
            if (t.bucketId === 'b_morning') t.bucketId = '';
            if (Array.isArray(t.bucketIds)) t.bucketIds = t.bucketIds.filter((id) => id !== 'b_morning');
          });
        }
        // Normalize legacy single bucketId into multi-bucket bucketIds array
        const validBkIds = new Set(merged.buckets.map((b) => b.id));
        const normBk = (t) => {
          const list = Array.isArray(t.bucketIds) ? t.bucketIds.slice() : (t.bucketId ? [t.bucketId] : []);
          const clean = [...new Set(list.filter((id) => id && validBkIds.has(id)))];
          t.bucketIds = clean;
          t.bucketId = clean[0] || '';
        };
        merged.tasks.forEach(normBk);
        merged.archivedTasks.forEach(normBk);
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
  state = loadState();
  let lastObservedDay = getTodayKey(0);
  let timerInterval = null;
  let draftSteps = [];
  let expandedTasks = new Set();
  let planNewCatType = 'focus';
  let newCatType = 'focus';
  let planCatId = '';
  let planBucketIds = [];
  let editTaskBucketIds = [];
  let editTaskSteps = [];
  let planShowNewCat = false;
  let planImportant = false;
  let editTaskImportant = false;
  let stepInputOpen = new Set();
  let logModalCatId = 'study';
  let logModalDateKey = '';
  let stepModalCatId = '';
  let editSplitCatId = '';
  let logViewMode = 'today';
  let modalLockUntil = 0;
  let modalLockTimer = null;
  let statsTaskFilter = 'all';
  let breakLogBucketId = '';
  let breakLogDateKey = '';
  let breakLogSplits = [];
  let breakLogShowTime = false;
  let completeModalCatId = '';
  let completeModalDateKey = '';
  let editLogCatId = 'study';
  let newCatColor = '#22c55e';
  let editTaskCatId = '';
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

  function endOfDayTargetSvg() {
    return `
      <div class="relative w-24 h-24 mx-auto flex items-center justify-center">
        <div class="radar-ring absolute inset-1 rounded-full border-2 border-amber-500/75"></div>
        <div class="radar-ring-delay absolute inset-3 rounded-full border border-rose-500/65"></div>
        <div class="relative z-10 w-16 h-16 rounded-2xl flex items-center justify-center shadow-xl icon-beat" style="background: linear-gradient(135deg, #f59e0b, #ef4444);">
          <svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="#ffffff" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <circle cx="12" cy="12" r="9" />
            <polyline points="12 7 12 12 15.5 14" />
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
    const badgeLabel = pct >= 100 && totalCount > 0 ? 'All done' : `${doneCount}/${totalCount}`;
    body.innerHTML = `
      <div class="relative w-12 h-12 shrink-0 flex items-center justify-center">
        <span class="celebrate-ring absolute inset-0 rounded-2xl border-2" style="border-color:${catColor};"></span>
        <div class="relative z-10 w-11 h-11 rounded-xl flex items-center justify-center shadow-lg spark-bounce" style="background: linear-gradient(135deg, ${catColor}, #10b981);">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#ffffff" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <polyline points="20 6 9 17 4 12" />
          </svg>
        </div>
        <span class="absolute -top-0.5 -right-0.5 w-2.5 h-2.5 rounded-full bg-amber-400 shadow-sm spark-bounce"></span>
        <span class="absolute -bottom-0.5 -left-0.5 w-2 h-2 rounded-full bg-sky-400 shadow-sm spark-bounce"></span>
      </div>
      <div class="flex-1 min-w-0 space-y-1.5">
        <div class="flex items-center justify-between gap-2">
          <span class="text-sm font-bold text-primary tracking-tight truncate">${esc(cheer)}</span>
          <span class="px-2 py-0.5 rounded-lg text-[10px] font-mono font-bold tabular-nums text-emerald-500 shrink-0" style="background-color: rgba(16, 185, 129, 0.14);">${esc(badgeLabel)}</span>
        </div>
        <div class="text-xs font-medium text-secondary truncate">${esc(taskTitle)}</div>
        <div class="w-full h-2 rounded-full app-subtle overflow-hidden">
          <div class="h-full rounded-full transition-all duration-500 momentum-fill" style="width:${pct}%; background: linear-gradient(90deg, ${catColor}, #10b981, #38bdf8);"></div>
        </div>
        ${extraNote ? `<div class="text-[11px] font-mono text-muted truncate">${esc(extraNote)}</div>` : ''}
      </div>
    `;
    el.classList.remove('hidden', 'dopamine-hide', 'dopamine-show');
    void el.offsetWidth;
    el.classList.add('dopamine-show');
    clearTimeout(dopamineTimer);
    dopamineTimer = setTimeout(hideDopaminePop, 3800);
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

  function inferToastVariant(text) {
    const t = String(text || '').toLowerCase();
    if (/could not|invalid|failed|error|reset/.test(t)) return 'error';
    if (/only |already |over |limit|warn|exceed/.test(t)) return 'warn';
    if (/logged|added|updated|saved|moved|exported|imported|complete|renamed|rest day|goal:/.test(t)) return 'success';
    return 'info';
  }

  function showToast(text, undoLabel = '', onUndo = null, ms = 5000, variant = '') {
    const el = document.getElementById('toast');
    const iconWrap = document.getElementById('toast-icon-wrap');
    const kind = variant || inferToastVariant(text);
    const meta = {
      success: { badge: 'bg-emerald-500/15 text-emerald-500', icon: 'check-circle-2' },
      warn: { badge: 'bg-amber-500/15 text-amber-500', icon: 'alert-triangle' },
      error: { badge: 'bg-rose-500/15 text-rose-500', icon: 'alert-circle' },
      info: { badge: 'bg-indigo-500/15 text-accent', icon: 'info' }
    }[kind] || { badge: 'bg-indigo-500/15 text-accent', icon: 'info' };

    if (iconWrap) {
      iconWrap.className = `w-7 h-7 rounded-lg flex items-center justify-center shrink-0 ${meta.badge}`;
      iconWrap.innerHTML = `<i data-lucide="${meta.icon}" class="w-4 h-4"></i>`;
    }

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
    refreshIcons();
    clearTimeout(toastTimer);
    toastTimer = setTimeout(hideToast, ms);
  }

  function hideToast() {
    document.getElementById('toast').classList.add('hidden');
    clearTimeout(toastTimer);
  }

  function openModal(html, variant = 'default', opts = {}) {
    clearTimeout(modalLockTimer);
    const lockMs = Number(opts && opts.lockMs) || 0;
    modalLockUntil = lockMs > 0 ? Date.now() + lockMs : 0;
    const closeBtn = document.getElementById('modal-close-btn');
    if (closeBtn) closeBtn.classList.toggle('hidden', lockMs > 0);

    const card = document.getElementById('modal-card');
    card.classList.remove('anim-pop-in', 'modal-celebrate', 'modal-log', 'modal-nudge', 'modal-warn', 'limit-modal-ring-danger', 'limit-modal-ring-warn');
    void card.offsetWidth;
    if (variant === 'celebrate') card.classList.add('modal-celebrate');
    else if (variant === 'log') card.classList.add('modal-log');
    else if (variant === 'nudge') card.classList.add('modal-nudge');
    else if (variant === 'warn') card.classList.add('modal-warn');
    else if (variant === 'alert-danger') card.classList.add('anim-pop-in', 'limit-modal-ring-danger');
    else if (variant === 'alert-warn') card.classList.add('anim-pop-in', 'limit-modal-ring-warn');
    else card.classList.add('anim-pop-in');

    document.getElementById('modal-body').innerHTML = html;
    document.getElementById('modal-backdrop').classList.remove('hidden');
    refreshIcons();
  }

  function closeModal(force = false) {
    if (!force && Date.now() < modalLockUntil) return;
    clearTimeout(modalLockTimer);
    modalLockUntil = 0;
    const closeBtn = document.getElementById('modal-close-btn');
    if (closeBtn) closeBtn.classList.remove('hidden');
    stopMotivationAudio();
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

  function normalizeCatType(type) {
    return type === 'balance' ? 'balance' : (type === 'obligation' ? 'obligation' : 'focus');
  }

  function catTypeLabel(type) {
    const t = normalizeCatType(type);
    return t === 'focus' ? 'Focus' : (t === 'balance' ? 'Balance' : 'Obligation');
  }

  function catTypeToneClass(type) {
    const t = normalizeCatType(type);
    return t === 'focus' ? 'text-accent' : (t === 'obligation' ? 'text-amber-500' : 'text-secondary');
  }

  function getFocusCats() {
    return state.categories.filter((c) => normalizeCatType(c.type) === 'focus');
  }

  function getBalanceCats() {
    return state.categories.filter((c) => normalizeCatType(c.type) === 'balance');
  }

  function getObligationCats() {
    return state.categories.filter((c) => normalizeCatType(c.type) === 'obligation');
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
    const type = normalizeCatType(preferredType);
    const created = { id, name, color, type, targetH: type === 'focus' ? 5 : 0, lowerH: 0, upperH: type === 'balance' ? 15 : 0 };
    state.categories.push(created);
    touchRecentCategory(id);
    return created;
  }

  function setPlanNewCatType(type) {
    planNewCatType = normalizeCatType(type);
    ['focus', 'balance', 'obligation'].forEach((t) => {
      const btn = document.getElementById(`plan-new-type-${t}`);
      if (btn) btn.className = `px-2 py-1 rounded-md text-xs font-semibold ${planNewCatType === t ? 'seg-active' : 'seg-idle'}`;
    });
    AudioFX.click();
  }

  function isRestDay(dateKey) {
    return Boolean(state.restDays && state.restDays[dateKey]);
  }

  function toggleRestDay(dateKey) {
    const dk = dateKey || state.planDate || getTodayKey(0);
    if (!state.restDays) state.restDays = {};
    if (state.restDays[dk]) delete state.restDays[dk];
    else state.restDays[dk] = true;
    saveState();
    AudioFX.click();
    renderAll();
    showToast(state.restDays[dk] ? `${formatShortDate(dk)} marked Rest Day` : `${formatShortDate(dk)} active again`, '', null, 2200);
  }

  function openDailyGoalModal() {
    AudioFX.click();
    const cur = state.dailyFocusTargetH ?? 4;
    openModal(`
      <div class="space-y-4">
        <h3 class="text-lg font-bold pr-8">Daily Focus Goal</h3>
        <p class="text-xs text-secondary leading-relaxed">Set your daily focus target. You'll get an end-of-day alert if remaining time won't cover it.</p>
        <form onsubmit="handleSaveDailyGoal(event)" class="space-y-4">
          <div class="flex items-center justify-center gap-2">
            <input id="daily-goal-input" type="number" min="0" max="16" step="0.5" value="${cur}" class="app-input w-28 min-h-[48px] px-3 rounded-xl text-2xl font-mono font-bold text-center" />
            <span class="text-sm font-semibold text-muted">hours / day</span>
          </div>
          <div class="flex flex-wrap justify-center gap-1.5">
            ${[2, 3, 4, 5, 6, 8].map((h) => `<button type="button" onclick="document.getElementById('daily-goal-input').value=${h}" class="min-h-[34px] px-3 rounded-lg app-subtle text-xs font-mono font-semibold text-secondary hover:text-primary">${h}h</button>`).join('')}
          </div>
          <button type="submit" class="w-full min-h-[44px] rounded-xl text-sm font-medium text-white" style="background: linear-gradient(135deg, var(--accent), var(--accent-2));">Save Goal</button>
        </form>
      </div>
    `);
  }

  function handleSaveDailyGoal(e) {
    e.preventDefault();
    const raw = parseFloat(document.getElementById('daily-goal-input').value);
    state.dailyFocusTargetH = Number.isNaN(raw) ? 4 : Math.max(0, Math.min(16, raw));
    state.endOfDayAlertDate = '';
    saveState();
    closeModal();
    AudioFX.click();
    renderAll();
    showToast(state.dailyFocusTargetH > 0 ? `Daily goal: ${state.dailyFocusTargetH}h` : 'Daily goal disabled', '', null, 2000);
  }

  function setDailyFocusTarget(raw) {
    const v = parseFloat(raw);
    state.dailyFocusTargetH = Number.isNaN(v) ? 4 : Math.max(0, Math.min(16, v));
    state.endOfDayAlertDate = '';
    saveState();
    renderAll();
  }

  function renderPlanCatChips() {
    const wrap = document.getElementById('plan-cat-suggestions');
    if (!wrap) return;
    if (!planCatId || !state.categories.some((c) => c.id === planCatId)) {
      planCatId = state.categories[0]?.id || '';
    }
    const chips = state.categories.map((c) => {
      const selected = !planShowNewCat && c.id === planCatId;
      return `
        <button type="button" data-cat-id="${esc(c.id)}" onclick="pickPlanCategory(this.dataset.catId)" class="px-3 py-1.5 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-all ${selected ? 'text-white shadow-sm' : 'app-subtle text-secondary hover:text-primary'}" style="${selected ? `background:${c.color};` : ''}">
          <span class="w-2 h-2 rounded-full shrink-0" style="background:${selected ? '#ffffff' : c.color}"></span>
          <span>${esc(c.name)}</span>
        </button>
      `;
    }).join('');
    const newBtn = `
      <button type="button" onclick="togglePlanNewCatRow()" class="px-3 py-1.5 rounded-xl text-xs font-semibold flex items-center gap-1 transition-all ${planShowNewCat ? 'seg-active' : 'app-subtle text-accent hover:opacity-90'}">
        <i data-lucide="plus" class="w-3.5 h-3.5"></i>
        <span>New</span>
      </button>
    `;
    wrap.innerHTML = chips + newBtn;
    const row = document.getElementById('plan-new-cat-row');
    if (row) row.classList.toggle('hidden', !planShowNewCat);
    refreshIcons();
  }

  function togglePlanNewCatRow() {
    planShowNewCat = !planShowNewCat;
    renderPlanCatChips();
    if (planShowNewCat) {
      setTimeout(() => document.getElementById('plan-new-cat-name')?.focus(), 40);
    }
    AudioFX.click();
  }

  function createPlanInlineCategory() {
    const inp = document.getElementById('plan-new-cat-name');
    const name = (inp?.value || '').trim();
    if (!name) return;
    const cat = findOrCreateCategoryByName(name, planNewCatType);
    planCatId = cat.id;
    planShowNewCat = false;
    planNewCatType = 'focus';
    if (inp) inp.value = '';
    saveState();
    AudioFX.click();
    renderAll();
    showToast(`Added category ${cat.name}`, '', null, 1800);
  }

  function updatePlanNewCatHint() {
    renderPlanCatChips();
  }

  function touchStreak() {
    const today = getTodayKey(0);
    if (state.lastActiveDate === today) return;
    state.streak = state.lastActiveDate === getTodayKey(-1) ? (state.streak || 0) + 1 : 1;
    state.lastActiveDate = today;
  }

  function openCategoriesModal() {
    AudioFX.click();
    const rows = state.categories.map((c) => {
      const ct = normalizeCatType(c.type);
      return `
        <div class="py-2.5 flex items-center justify-between gap-2">
          <div class="flex items-center gap-2 min-w-0 flex-1">
            <button type="button" data-cat-id="${esc(c.id)}" onclick="openColorPickerModal(this.dataset.catId)" title="Pick color" aria-label="Pick color for ${esc(c.name)}" class="w-6 h-6 rounded-full shrink-0 ring-2 ring-white/20 hover:ring-white/70 hover:scale-110 transition-all shadow-sm" style="background:${c.color}"></button>
            <input type="text" value="${esc(c.name)}" maxlength="24" data-cat-id="${esc(c.id)}" onchange="renameCategory(this.dataset.catId, this.value)" aria-label="Rename ${esc(c.name)}" class="app-input flex-1 min-w-0 min-h-[34px] px-2.5 rounded-lg text-sm font-semibold" />
          </div>
          <div class="flex items-center gap-1.5 shrink-0">
            <button type="button" onclick="toggleCategoryType('${c.id}')" title="Tap to switch type" class="min-h-[32px] px-2.5 rounded-lg app-subtle text-[11px] font-semibold ${catTypeToneClass(ct)} whitespace-nowrap">
              ${catTypeLabel(ct)}
            </button>
            ${state.categories.length > 1 ? `
              <button type="button" onclick="deleteCategory('${c.id}')" aria-label="Delete" class="min-h-[32px] min-w-[32px] rounded-lg text-muted hover:text-rose-500 flex items-center justify-center">
                <i data-lucide="trash-2" class="w-4 h-4"></i>
              </button>
            ` : ''}
          </div>
        </div>
      `;
    }).join('');

    openModal(`
      <div class="space-y-4">
        <div class="pr-8">
          <h3 class="text-lg font-bold">Categories</h3>
          <p class="text-[11px] text-muted mt-0.5 leading-snug">Focus counts toward goals · Balance has weekly caps · Obligation tracks mandatory time neutrally</p>
        </div>
        <form onsubmit="handleAddCategory(event)" class="space-y-3">
          <div class="flex gap-2">
            <button type="button" onclick="openColorPickerModal('__new__')" title="Pick color" aria-label="Pick new category color" class="w-10 h-10 rounded-xl shrink-0 ring-2 ring-white/20 hover:scale-105 transition-transform shadow-sm flex items-center justify-center" style="background:${newCatColor}">
              <i data-lucide="palette" class="w-4 h-4 text-white drop-shadow"></i>
            </button>
            <input id="new-cat-name" type="text" required maxlength="24" placeholder="Name" class="app-input flex-1 min-w-0 min-h-[40px] px-3 rounded-xl text-sm" />
          </div>
          <div class="flex items-center gap-0.5 p-0.5 rounded-xl app-subtle text-xs font-semibold">
            <button type="button" id="new-cat-type-focus" onclick="setNewCatType('focus')" class="flex-1 min-h-[34px] px-2 rounded-lg whitespace-nowrap ${newCatType === 'focus' ? 'seg-active' : 'seg-idle'}">Focus</button>
            <button type="button" id="new-cat-type-balance" onclick="setNewCatType('balance')" class="flex-1 min-h-[34px] px-2 rounded-lg whitespace-nowrap ${newCatType === 'balance' ? 'seg-active' : 'seg-idle'}">Balance</button>
            <button type="button" id="new-cat-type-obligation" onclick="setNewCatType('obligation')" class="flex-1 min-h-[34px] px-2 rounded-lg whitespace-nowrap ${newCatType === 'obligation' ? 'seg-active' : 'seg-idle'}">Obligation</button>
          </div>
          <div class="flex items-center justify-between gap-2">
            <button type="button" onclick="openColorPickerModal('__new__')" class="inline-flex items-center gap-2 text-xs font-medium text-secondary hover:text-primary">
              <span class="w-3 h-3 rounded-full" style="background:${newCatColor}"></span>
              <span class="font-mono uppercase text-[11px]">${esc(newCatColor)}</span>
              <span class="text-accent font-semibold">Pick color</span>
            </button>
            <button type="submit" class="min-h-[38px] px-4 rounded-xl text-xs font-medium text-white" style="background: linear-gradient(135deg, var(--accent), var(--accent-2));">Add</button>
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
        <button type="button" data-cat-id="${esc(catId)}" data-color="${col}" onclick="pickCategoryColor(this.dataset.catId, this.dataset.color)" aria-label="Color ${col}" class="h-9 rounded-lg flex items-center justify-center transition-transform hover:scale-105 ${selected ? 'shadow-lg' : 'shadow-sm'}" style="background:${col};${selected ? ' outline: 2px solid var(--text-primary); outline-offset: 2px;' : ''}">
          ${selected ? '<i data-lucide="check" class="w-4 h-4 text-white drop-shadow"></i>' : ''}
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
        <div class="grid grid-cols-6 gap-2">${grid}</div>
        <div class="pt-3 border-t app-divider flex items-center justify-between gap-3">
          <label class="flex items-center gap-2.5 cursor-pointer flex-1 min-w-0">
            <input id="custom-color-input" type="color" value="${/^#[0-9a-f]{6}$/i.test(current) ? current : '#6366f1'}" oninput="document.getElementById('custom-color-hex').textContent = this.value.toUpperCase()" class="w-10 h-10 rounded-xl border-0 bg-transparent cursor-pointer shrink-0 p-0" />
            <div class="min-w-0">
              <div class="text-xs font-semibold text-primary">Custom Color</div>
              <div id="custom-color-hex" class="text-[11px] font-mono text-muted uppercase">${esc(current)}</div>
            </div>
          </label>
          <button type="button" data-cat-id="${esc(catId)}" onclick="pickCategoryColor(this.dataset.catId, document.getElementById('custom-color-input').value)" class="min-h-[38px] px-4 rounded-xl text-xs font-medium text-white shrink-0" style="background: linear-gradient(135deg, var(--accent), var(--accent-2));">Apply</button>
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

  function setNewCatType(type) {
    newCatType = normalizeCatType(type);
    ['focus', 'balance', 'obligation'].forEach((t) => {
      const btn = document.getElementById(`new-cat-type-${t}`);
      if (btn) btn.className = `flex-1 min-h-[34px] px-2 rounded-lg whitespace-nowrap ${newCatType === t ? 'seg-active' : 'seg-idle'}`;
    });
    AudioFX.click();
  }

  function handleAddCategory(e) {
    e.preventDefault();
    const name = document.getElementById('new-cat-name').value.trim();
    const type = normalizeCatType(newCatType);
    const color = newCatColor || PALETTE[0];
    if (!name) return;
    const exists = state.categories.find((c) => c.name.toLowerCase() === name.toLowerCase());
    if (exists) {
      exists.type = type;
      exists.color = color;
    } else {
      let id = slugCatId(name);
      if (state.categories.some((c) => c.id === id)) id = uid('cat');
      state.categories.push({ id, name, color, type, targetH: type === 'focus' ? 5 : 0, lowerH: 0, upperH: type === 'balance' ? 15 : 0 });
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
    const order = ['focus', 'balance', 'obligation'];
    const curIdx = order.indexOf(normalizeCatType(c.type));
    c.type = order[(curIdx + 1) % order.length];
    if (c.type !== 'focus' && state.timer.categoryId === id) {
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
  function getUniqueBreakPresetNames() {
    const seen = new Set();
    const names = [];
    (state.breakPresets || []).forEach((p) => {
      const clean = String(p?.name || '').trim();
      const key = clean.toLowerCase();
      if (clean && !seen.has(key)) {
        seen.add(key);
        names.push(clean);
      }
    });
    return names;
  }

  function breakTimeTabsHtml(inputId, activeMins, wrapId) {
    const active = Number(activeMins) || 0;
    return BREAK_TIME_PRESETS.map((m) => {
      const on = active === m;
      return `<button type="button" data-mins="${m}" onclick="setBreakInputMins('${inputId}', ${m}, '${wrapId}')" class="px-2.5 py-1 rounded-lg text-[11px] font-mono font-semibold transition-colors whitespace-nowrap ${on ? 'seg-active' : 'app-subtle text-secondary hover:text-primary'}">${m}m</button>`;
    }).join('');
  }

  function syncBreakTimeTabs(wrapId, mins) {
    const wrap = document.getElementById(wrapId);
    if (!wrap) return;
    const active = Number(mins) || 0;
    wrap.querySelectorAll('button[data-mins]').forEach((btn) => {
      const on = Number(btn.getAttribute('data-mins')) === active;
      btn.className = `px-2.5 py-1 rounded-lg text-[11px] font-mono font-semibold transition-colors whitespace-nowrap ${on ? 'seg-active' : 'app-subtle text-secondary hover:text-primary'}`;
    });
  }

  function setBreakInputMins(inputId, mins, wrapId) {
    const el = document.getElementById(inputId);
    if (el) el.value = mins;
    if (wrapId) syncBreakTimeTabs(wrapId, mins);
    AudioFX.click();
  }

  function openNewBucketModal() {
    AudioFX.click();
    const presetOpts = getUniqueBreakPresetNames().map((name) =>
      `<button type="button" data-name="${esc(name)}" onclick="fillBucketPreset(this.dataset.name)" class="px-2.5 py-1 rounded-lg app-subtle text-xs font-medium text-secondary hover:text-primary whitespace-nowrap">${esc(name)}</button>`
    ).join('');

    openModal(`
      <form onsubmit="handleAddBucket(event)" class="space-y-4">
        <h3 class="text-lg font-bold pr-8">New Break Reward</h3>
        <div class="flex items-center gap-2">
          <input id="bucket-break-name" type="text" required maxlength="40" placeholder="Break reward (e.g. Coffee, Walk)" class="app-input flex-1 min-w-0 min-h-[42px] px-3.5 rounded-xl text-sm" />
          <div class="flex items-center gap-1 shrink-0 w-24">
            <input id="bucket-break-mins" type="number" min="1" max="180" step="1" value="15" oninput="syncBreakTimeTabs('bucket-time-tabs', Number(this.value))" aria-label="Minutes" class="app-input w-full min-h-[42px] px-2 rounded-xl text-sm font-mono text-center" />
            <span class="text-xs text-muted">m</span>
          </div>
        </div>
        <div id="bucket-time-tabs" class="flex flex-wrap items-center gap-1.5">${breakTimeTabsHtml('bucket-break-mins', 15, 'bucket-time-tabs')}</div>
        ${presetOpts ? `<div class="space-y-1.5 pt-2 border-t app-divider"><div class="text-[11px] font-medium text-muted">Quick name suggestions</div><div class="flex flex-wrap gap-1.5">${presetOpts}</div></div>` : ''}
        <button type="submit" class="w-full min-h-[44px] rounded-xl text-sm font-medium text-white" style="background: linear-gradient(135deg, var(--accent), var(--accent-2));">Create Break</button>
      </form>
    `);
  }

  function fillBucketPreset(name) {
    const el = document.getElementById('bucket-break-name');
    if (el) el.value = name;
    AudioFX.click();
  }

  function touchBreakPreset(name, minutes) {
    const clean = String(name || '').trim();
    if (!clean) return;
    state.breakPresets = state.breakPresets.filter((p) => p.name.toLowerCase() !== clean.toLowerCase());
    state.breakPresets.unshift({ id: uid('bp'), name: clean, minutes: Math.max(1, Math.min(180, Number(minutes) || 15)) });
    if (state.breakPresets.length > 8) state.breakPresets = state.breakPresets.slice(0, 8);
  }

  function handleAddBucket(e) {
    e.preventDefault();
    const breakName = document.getElementById('bucket-break-name').value.trim();
    const breakMinutes = Math.max(1, Math.min(180, parseInt(document.getElementById('bucket-break-mins').value, 10) || 15));
    if (!breakName) return;
    state.buckets.push({
      id: uid('b'),
      name: breakName,
      breakName,
      breakMinutes,
      date: getTodayKey(0),
      unlocked: false,
      claimed: false
    });
    touchBreakPreset(breakName, breakMinutes);
    saveState();
    AudioFX.click();
    closeModal();
    renderAll();
  }

  function getTaskBucketIds(t) {
    if (!t) return [];
    const raw = Array.isArray(t.bucketIds) ? t.bucketIds : (t.bucketId ? [t.bucketId] : []);
    return [...new Set(raw.filter(Boolean))];
  }

  function taskInBucket(t, bucketId) {
    return Boolean(bucketId) && getTaskBucketIds(t).includes(bucketId);
  }

  function setTaskBucketIds(t, ids) {
    if (!t) return;
    const validIds = new Set(state.buckets.map((b) => b.id));
    const clean = [...new Set((ids || []).filter((id) => id && validIds.has(id)))];
    t.bucketIds = clean;
    t.bucketId = clean[0] || '';
  }

  function formatBucketSelectionLabel(ids, bucketsList) {
    const valid = (ids || []).filter((id) => bucketsList.some((b) => b.id === id));
    if (!valid.length) return 'No bucket';
    const first = bucketsList.find((b) => b.id === valid[0]);
    if (valid.length === 1) return first ? first.name : '1 bucket';
    return `${first ? first.name : 'Bucket'} + ${valid.length - 1}`;
  }

  function openEditBucketModal(bucketId) {
    const b = state.buckets.find((x) => x.id === bucketId);
    if (!b) return;
    AudioFX.click();
    const curMins = b.breakMinutes || 15;
    const presetOpts = getUniqueBreakPresetNames().map((name) =>
      `<button type="button" data-name="${esc(name)}" onclick="fillEditBucketPreset(this.dataset.name)" class="px-2.5 py-1 rounded-lg app-subtle text-xs font-medium text-secondary hover:text-primary whitespace-nowrap">${esc(name)}</button>`
    ).join('');

    openModal(`
      <form onsubmit="handleSaveBucketEdit(event, '${b.id}')" class="space-y-4">
        <h3 class="text-lg font-bold pr-8">Edit Break</h3>
        <div class="flex items-end gap-2">
          <label class="flex-1 min-w-0 block space-y-1">
            <span class="text-xs font-semibold text-muted">Break Reward</span>
            <input id="edit-bucket-break-name" type="text" required maxlength="40" value="${esc(b.breakName)}" class="app-input w-full min-h-[42px] px-3.5 rounded-xl text-sm" />
          </label>
          <label class="w-24 shrink-0 block space-y-1">
            <span class="text-xs font-semibold text-muted">Minutes</span>
            <input id="edit-bucket-break-mins" type="number" min="1" max="180" step="1" value="${curMins}" oninput="syncBreakTimeTabs('edit-bucket-time-tabs', Number(this.value))" class="app-input w-full min-h-[42px] px-2 rounded-xl text-sm font-mono text-center" />
          </label>
        </div>
        <div id="edit-bucket-time-tabs" class="flex flex-wrap items-center gap-1.5">${breakTimeTabsHtml('edit-bucket-break-mins', curMins, 'edit-bucket-time-tabs')}</div>
        ${presetOpts ? `<div class="space-y-1.5 pt-2 border-t app-divider"><div class="text-[11px] font-medium text-muted">Quick name suggestions</div><div class="flex flex-wrap gap-1.5">${presetOpts}</div></div>` : ''}
        <div class="flex gap-2">
          <button type="submit" class="flex-1 min-h-[44px] rounded-xl text-sm font-medium text-white" style="background: linear-gradient(135deg, var(--accent), var(--accent-2));">Save Changes</button>
          <button type="button" onclick="closeModal()" class="min-h-[44px] px-4 rounded-xl app-subtle text-xs font-semibold text-secondary">Cancel</button>
        </div>
      </form>
    `);
  }

  function fillEditBucketPreset(name) {
    const nEl = document.getElementById('edit-bucket-break-name');
    if (nEl) nEl.value = name;
    AudioFX.click();
  }

  function handleSaveBucketEdit(e, bucketId) {
    e.preventDefault();
    const b = state.buckets.find((x) => x.id === bucketId);
    if (!b) return;
    const breakName = document.getElementById('edit-bucket-break-name').value.trim();
    const breakMinutes = Math.max(1, Math.min(180, parseInt(document.getElementById('edit-bucket-break-mins').value, 10) || 15));
    if (!breakName) return;
    b.name = breakName;
    b.breakName = breakName;
    b.breakMinutes = breakMinutes;
    touchBreakPreset(breakName, breakMinutes);
    saveState();
    closeModal();
    AudioFX.click();
    renderAll();
    showToast('Break updated', '', null, 1800, 'success');
  }

  function deleteBucket(bucketId) {
    state.buckets = state.buckets.filter((b) => b.id !== bucketId);
    state.tasks.forEach((t) => {
      if (taskInBucket(t, bucketId)) {
        setTaskBucketIds(t, getTaskBucketIds(t).filter((id) => id !== bucketId));
      }
    });
    saveState();
    AudioFX.click();
    renderAll();
  }

  function addTaskToBucket(taskId, bucketId) {
    const task = state.tasks.find((t) => t.id === taskId);
    if (!task || !bucketId) return;
    const cur = getTaskBucketIds(task);
    if (!cur.includes(bucketId)) {
      setTaskBucketIds(task, [...cur, bucketId]);
      // Re-evaluate unlock state in case an open task was added
      const bk = state.buckets.find((x) => x.id === bucketId && !x.claimed);
      if (bk && !task.completed && bk.unlocked) bk.unlocked = false;
      saveState();
      AudioFX.drop();
      Haptics.tap();
      renderAll();
      const b = state.buckets.find((x) => x.id === bucketId);
      if (b) showToast(`Added to ${b.name}`, '', null, 2000);
    }
  }

  function removeTaskFromBucket(taskId, bucketId) {
    const task = state.tasks.find((t) => t.id === taskId);
    if (!task || !bucketId) return;
    setTaskBucketIds(task, getTaskBucketIds(task).filter((id) => id !== bucketId));
    // Re-evaluate if removing the task empties or completes the bucket
    const bk = state.buckets.find((x) => x.id === bucketId && !x.claimed);
    let newlyUnlocked = null;
    if (bk) {
      const members = state.tasks.filter((t) => taskInBucket(t, bucketId));
      if (!members.length) bk.unlocked = false;
      else if (!bk.unlocked && members.every((t) => t.completed)) {
        newlyUnlocked = checkBucketUnlock(bucketId);
      }
    }
    saveState();
    AudioFX.click();
    renderAll();
    if (newlyUnlocked) showBreakCelebration(newlyUnlocked);
  }

  function toggleTaskBucket(taskId, bucketId) {
    const task = state.tasks.find((t) => t.id === taskId);
    if (!task || !bucketId) return;
    if (taskInBucket(task, bucketId)) removeTaskFromBucket(taskId, bucketId);
    else addTaskToBucket(taskId, bucketId);
  }

  function assignTaskToBucket(taskId, bucketId) {
    if (!bucketId) {
      const task = state.tasks.find((t) => t.id === taskId);
      if (!task) return;
      setTaskBucketIds(task, []);
      saveState();
      AudioFX.click();
      renderAll();
      return;
    }
    addTaskToBucket(taskId, bucketId);
  }

  function checkBucketUnlock(bucketId) {
    if (!bucketId) return null;
    const b = state.buckets.find((x) => x.id === bucketId);
    if (!b || b.unlocked || b.claimed) return null;
    const members = state.tasks.filter((t) => taskInBucket(t, bucketId));
    if (members.length > 0 && members.every((t) => t.completed)) {
      b.unlocked = true;
      b.unlockedAt = Date.now();
      return b;
    }
    return null;
  }

  function checkBucketsUnlockForTask(task) {
    const newly = [];
    getTaskBucketIds(task).forEach((bId) => {
      const u = checkBucketUnlock(bId);
      if (u) newly.push(u);
    });
    return newly;
  }

  function isLegacyAutoBucketName(b) {
    if (!b || !b.name) return true;
    const n = String(b.name).trim().toLowerCase();
    const bn = String(b.breakName || '').trim().toLowerCase();
    return !n || n === bn || n === `${bn} goal`;
  }

  function showBreakCelebration(bucket, alsoUnlocked = []) {
    AudioFX.fanfare();
    Haptics.celebrate();
    BurstFX.fire(110, '#10b981');
    const extraHtml = alsoUnlocked.length
      ? `<p class="text-xs font-semibold text-emerald-500 mt-2">Also unlocked: ${alsoUnlocked.map((x) => esc(x.breakName)).join(', ')}</p>`
      : '';
    const subLabel = isLegacyAutoBucketName(bucket)
      ? `${bucket.breakMinutes}m`
      : `${esc(bucket.name)} · ${bucket.breakMinutes}m`;
    const pauseInfo = getActiveBreakPause();
    const actionHtml = pauseInfo
      ? `<div class="rounded-xl p-3 app-subtle border border-rose-500/25 text-xs text-secondary leading-snug"><span class="font-semibold text-rose-500">Breaks paused until tomorrow</span> · ${esc(pauseInfo.summary)}</div>`
      : `<div class="flex gap-2"><button type="button" onclick="openLogBreakModal('${bucket.id}')" class="flex-1 min-h-[44px] rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-sm font-bold">Log Break</button></div>`;
    openModal(`
      <div class="text-center space-y-4 py-2">
        ${celebrationGraphicSvg('#10b981')}
        <div>
          <div class="text-xs font-bold text-emerald-500">Break Earned</div>
          <h3 class="text-2xl font-bold text-primary mt-1">${esc(bucket.breakName)}</h3>
          <p class="text-sm font-mono tabular-nums text-secondary mt-1">${subLabel}</p>
          ${extraHtml}
        </div>
        ${actionHtml}
        <button type="button" onclick="closeModal()" class="text-xs font-semibold text-muted hover:text-primary">Later</button>
      </div>
    `, 'celebrate');
  }

  function startBreakFromBucket(bucketId) {
    const pauseInfo = getActiveBreakPause();
    if (pauseInfo) {
      AudioFX.warn();
      showToast(`Breaks paused until tomorrow · ${pauseInfo.summary}`, '', null, 2800, 'warn');
      return;
    }
    const b = state.buckets.find((x) => x.id === bucketId);
    if (!b) return;
    b.claimed = true;
    b.claimedAt = Date.now();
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

  function getDefaultBreakCatId() {
    const balance = state.categories.find((c) => c.type === 'balance');
    return (balance || state.categories[0] || { id: '' }).id;
  }

  function getBreakOverThreshold(allotted) {
    return allotted + Math.max(10, Math.round(allotted * 0.2));
  }

  function openLogBreakModal(bucketId, expandTime = false) {
    const pauseInfo = getActiveBreakPause();
    if (pauseInfo) {
      AudioFX.warn();
      showToast(`Breaks paused until tomorrow · ${pauseInfo.summary}`, '', null, 3000, 'warn');
      return;
    }
    const b = state.buckets.find((x) => x.id === bucketId);
    if (!b) return;
    breakLogBucketId = bucketId;
    breakLogShowTime = Boolean(expandTime);
    const today = getTodayKey(0);
    breakLogDateKey = b.date && b.date <= today ? b.date : today;
    const left = remainingMinutesForDate(breakLogDateKey);
    const initialMins = left > 0 ? Math.min(b.breakMinutes || 15, left) : (b.breakMinutes || 15);
    breakLogSplits = [{ categoryId: getDefaultBreakCatId(), minutes: Math.max(0, initialMins) }];
    AudioFX.click();
    renderBreakLogModal();
  }

  function toggleBreakLogTime() {
    breakLogShowTime = !breakLogShowTime;
    renderBreakLogModal();
    AudioFX.click();
  }

  function setBreakLogDate(dk) {
    const today = getTodayKey(0);
    breakLogDateKey = dk && dk <= today ? dk : today;
    renderBreakLogModal();
    AudioFX.click();
  }

  function updateBreakLogSplit(idx, field, val) {
    const row = breakLogSplits[idx];
    if (!row) return;
    if (field === 'categoryId') row.categoryId = val;
    if (field === 'minutes') row.minutes = Math.max(0, Math.min(1440, parseInt(val, 10) || 0));
    syncBreakLogSummary();
  }

  function nudgeBreakLogSplit(idx, delta) {
    const row = breakLogSplits[idx];
    if (!row) return;
    row.minutes = Math.max(0, Math.min(1440, (Number(row.minutes) || 0) + delta));
    const inp = document.getElementById(`break-split-min-${idx}`);
    if (inp) inp.value = row.minutes;
    syncBreakLogSummary();
    AudioFX.click();
  }

  function addBreakLogSplit() {
    const used = new Set(breakLogSplits.map((s) => s.categoryId));
    const nextCat = state.categories.find((c) => !used.has(c.id)) || state.categories[0];
    breakLogSplits.push({ categoryId: nextCat ? nextCat.id : '', minutes: 15 });
    renderBreakLogModal();
    AudioFX.click();
  }

  function removeBreakLogSplit(idx) {
    if (breakLogSplits.length <= 1) return;
    breakLogSplits.splice(idx, 1);
    renderBreakLogModal();
    AudioFX.click();
  }

  function syncBreakLogSummary() {
    const b = state.buckets.find((x) => x.id === breakLogBucketId);
    if (!b) return;
    const allotted = Number(b.breakMinutes) || 15;
    const total = breakLogSplits.reduce((s, r) => s + (Number(r.minutes) || 0), 0);
    const left = remainingMinutesForDate(breakLogDateKey || getTodayKey(0));
    const overBy = total - allotted;
    const isOver = total > getBreakOverThreshold(allotted);

    const totalEl = document.getElementById('break-log-total');
    if (totalEl) {
      totalEl.textContent = `${fmtMin(total)} / ${fmtMin(allotted)} allotted`;
      totalEl.className = `font-mono tabular-nums text-xs font-semibold ${isOver ? 'text-rose-500' : total > allotted ? 'text-amber-500' : 'text-emerald-500'}`;
    }

    const capEl = document.getElementById('break-log-cap');
    if (capEl) {
      capEl.textContent = `${fmtMin(left)} left in ${formatShortDate(breakLogDateKey)}`;
      capEl.className = `text-[11px] font-mono tabular-nums ${total > left ? 'text-rose-500 font-semibold' : 'text-muted'}`;
    }

    const warnEl = document.getElementById('break-log-overrun');
    if (warnEl) {
      if (isOver) {
        warnEl.className = 'alert-card alert-danger rounded-2xl px-3.5 py-2.5 flex items-start gap-2.5';
        warnEl.innerHTML = `
          <div class="w-7 h-7 rounded-lg bg-rose-500/15 text-rose-500 flex items-center justify-center shrink-0 mt-0.5">
            <i data-lucide="alert-triangle" class="w-4 h-4"></i>
          </div>
          <div class="min-w-0 flex-1">
            <div class="text-xs font-bold text-primary">+${esc(fmtMin(overBy))} over ${esc(fmtMin(allotted))} allotted</div>
            <div class="text-[11px] text-secondary mt-0.5">Note what pulled you past the limit and reset.</div>
          </div>
        `;
        refreshIcons();
      } else {
        warnEl.className = 'hidden';
        warnEl.innerHTML = '';
      }
    }
  }

  function renderBreakLogModal() {
    const b = state.buckets.find((x) => x.id === breakLogBucketId);
    if (!b) return;
    const today = getTodayKey(0);
    const yesterday = getTodayKey(-1);
    const allotted = Number(b.breakMinutes) || 15;
    const rowsHtml = breakLogSplits.map((row, idx) => {
      const catOptions = state.categories.map((c) =>
        `<option value="${esc(c.id)}" ${c.id === row.categoryId ? 'selected' : ''}>${esc(c.name)}</option>`
      ).join('');
      return `
        <div class="app-subtle rounded-xl p-3 space-y-2">
          <div class="flex items-center gap-2">
            <select onchange="updateBreakLogSplit(${idx}, 'categoryId', this.value)" aria-label="Category" class="app-input flex-1 min-w-0 min-h-[38px] px-2.5 rounded-lg text-xs font-semibold">
              ${catOptions}
            </select>
            <div class="flex items-center gap-1 shrink-0 w-20">
              <input id="break-split-min-${idx}" type="number" min="0" max="1440" step="1" value="${row.minutes}" oninput="updateBreakLogSplit(${idx}, 'minutes', this.value)" aria-label="Minutes" class="app-input w-full min-h-[38px] px-1.5 rounded-lg text-xs font-mono text-center" />
              <span class="text-[11px] text-muted">m</span>
            </div>
            ${breakLogSplits.length > 1 ? `<button type="button" onclick="removeBreakLogSplit(${idx})" aria-label="Remove split" class="min-h-[34px] min-w-[30px] rounded-lg text-muted hover:text-rose-500 flex items-center justify-center shrink-0"><i data-lucide="x" class="w-3.5 h-3.5"></i></button>` : ''}
          </div>
          <div class="flex flex-wrap items-center gap-1.5">
            <button type="button" onclick="nudgeBreakLogSplit(${idx}, -5)" class="px-2 py-0.5 rounded-md text-[11px] font-mono text-secondary hover:text-primary" style="background: var(--bg-surface);">-5m</button>
            <button type="button" onclick="nudgeBreakLogSplit(${idx}, 5)" class="px-2 py-0.5 rounded-md text-[11px] font-mono text-secondary hover:text-primary" style="background: var(--bg-surface);">+5m</button>
            <button type="button" onclick="nudgeBreakLogSplit(${idx}, 15)" class="px-2 py-0.5 rounded-md text-[11px] font-mono text-secondary hover:text-primary" style="background: var(--bg-surface);">+15m</button>
            <button type="button" onclick="nudgeBreakLogSplit(${idx}, 30)" class="px-2 py-0.5 rounded-md text-[11px] font-mono text-secondary hover:text-primary" style="background: var(--bg-surface);">+30m</button>
          </div>
        </div>
      `;
    }).join('');

    openModal(`
      <form onsubmit="handleLogBreakSubmit(event)" class="space-y-4">
        <div class="pr-8">
          <div class="text-xs font-semibold text-emerald-500">Claim Break</div>
          <h3 class="text-lg font-bold text-primary mt-0.5 break-words leading-snug">${esc(b.breakName)}</h3>
          <div class="text-xs font-mono text-muted mt-0.5">${fmtMin(allotted)} allotted</div>
        </div>

        <button type="button" onclick="claimBreakWithoutLogging('${b.id}')" class="w-full min-h-[44px] rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-sm font-bold">Claim Break</button>

        <div class="border-t app-divider pt-3 space-y-3">
          <button type="button" onclick="toggleBreakLogTime()" class="w-full flex items-center justify-between gap-2 text-xs font-semibold text-secondary hover:text-primary">
            <span>Also log time taken?</span>
            <span class="text-muted font-mono">${breakLogShowTime ? 'Hide' : 'Optional'}</span>
          </button>

          ${breakLogShowTime ? `
            <div class="space-y-3">
              <div class="flex items-center justify-between gap-2 text-xs">
                <span class="font-medium text-muted">Day</span>
                <div class="flex items-center gap-0.5 p-0.5 rounded-lg app-subtle text-[11px] font-semibold">
                  <button type="button" onclick="setBreakLogDate('${today}')" class="px-2.5 py-1 rounded-md ${breakLogDateKey === today ? 'seg-active' : 'seg-idle'}">Today</button>
                  <button type="button" onclick="setBreakLogDate('${yesterday}')" class="px-2.5 py-1 rounded-md ${breakLogDateKey === yesterday ? 'seg-active' : 'seg-idle'}">Yesterday</button>
                </div>
              </div>

              <div class="space-y-2 max-h-48 overflow-y-auto pr-0.5">
                ${rowsHtml}
              </div>

              <button type="button" onclick="addBreakLogSplit()" class="w-full min-h-[34px] rounded-xl app-subtle text-xs font-semibold text-accent hover:opacity-85 flex items-center justify-center gap-1.5">
                <i data-lucide="plus" class="w-3.5 h-3.5"></i>
                <span>Split another category</span>
              </button>

              <div class="flex items-center justify-between gap-2">
                <span id="break-log-total" class="font-mono tabular-nums text-xs font-semibold">0m / ${fmtMin(allotted)} allotted</span>
                <span id="break-log-cap" class="text-[11px] font-mono tabular-nums text-muted"></span>
              </div>

              <div id="break-log-overrun" class="hidden"></div>

              <button type="submit" class="w-full min-h-[42px] rounded-xl text-sm font-medium text-white" style="background: linear-gradient(135deg, var(--accent), var(--accent-2));">Claim &amp; Log Time</button>
            </div>
          ` : ''}
        </div>
      </form>
    `);
    if (breakLogShowTime) syncBreakLogSummary();
    refreshIcons();
  }

  function handleLogBreakSubmit(e) {
    e.preventDefault();
    const b = state.buckets.find((x) => x.id === breakLogBucketId);
    if (!b) return;
    const validSplits = breakLogSplits
      .map((r) => ({ categoryId: getCat(r.categoryId).id, minutes: Math.round(Number(r.minutes) || 0) }))
      .filter((r) => r.minutes > 0);
    const total = validSplits.reduce((s, r) => s + r.minutes, 0);
    const left = remainingMinutesForDate(breakLogDateKey);
    if (total > left) {
      AudioFX.warn();
      showToast(`Only ${fmtMin(left)} left in ${formatShortDate(breakLogDateKey)}'s 24h`, '', null, 2800);
      return;
    }

    const allotted = Number(b.breakMinutes) || 15;
    const overBy = total - allotted;
    const isOver = total > getBreakOverThreshold(allotted);

    validSplits.forEach((r) => {
      const entry = {
        id: uid('log'),
        date: breakLogDateKey,
        categoryId: r.categoryId,
        minutes: r.minutes,
        taskId: '',
        breakLabel: b.breakName,
        createdAt: Date.now()
      };
      state.logs.unshift(entry);
      state.lastLogId = entry.id;
    });
    if (validSplits.length) state.lastHourlyReminderAt = Date.now();

    b.claimed = true;
    b.claimedAt = Date.now();
    if (total > 0) b.actualBreakMinutes = total;
    if (breakLogDateKey === getTodayKey(0) && total > 0) touchStreak();
    saveState();
    closeModal();
    renderAll();

    if (isOver) {
      AudioFX.warn();
      showToast(`Break logged: ${fmtMin(total)} (${fmtMin(overBy)} over allotted). Reset and refocus.`, '', null, 4500, 'warn');
    } else if (total > 0) {
      AudioFX.click();
      showToast(`Break logged: ${fmtMin(total)}`, '', null, 2400, 'success');
    } else {
      AudioFX.click();
      showToast('Break claimed', '', null, 2000, 'success');
    }
  }

  function claimBreakWithoutLogging(bucketId) {
    const pauseInfo = getActiveBreakPause();
    if (pauseInfo) {
      AudioFX.warn();
      showToast(`Breaks paused until tomorrow · ${pauseInfo.summary}`, '', null, 3000, 'warn');
      return;
    }
    const b = state.buckets.find((x) => x.id === bucketId);
    if (!b) return;
    b.claimed = true;
    b.claimedAt = Date.now();
    saveState();
    closeModal();
    AudioFX.click();
    renderAll();
    showToast('Break claimed', '', null, 2000, 'success');
  }

  function claimBreak(bucketId) {
    openLogBreakModal(bucketId);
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

  function deleteBreakPresetByName(rawName) {
    const key = String(rawName || '').trim().toLowerCase();
    if (!key) return;
    state.breakPresets = (state.breakPresets || []).filter((p) => String(p?.name || '').trim().toLowerCase() !== key);
    saveState();
    AudioFX.click();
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
    if (taskId) addTaskToBucket(taskId, bucketId);
  }

  function openAssignBucketModal(taskId) {
    const task = state.tasks.find((t) => t.id === taskId);
    if (!task) return;
    const todayBuckets = state.buckets.filter((b) => !b.claimed);
    const curIds = getTaskBucketIds(task);
    const items = todayBuckets.map((b) => {
      const on = curIds.includes(b.id);
      return `
        <button type="button" onclick="toggleTaskBucket('${taskId}', '${b.id}'); openAssignBucketModal('${taskId}');" class="w-full py-2.5 px-3 rounded-xl flex items-center justify-between gap-2 text-left hover:opacity-90 ${on ? 'nav-btn-active' : 'app-subtle'}">
          <span class="flex items-center gap-2 min-w-0">
            <span class="w-4 h-4 rounded border flex items-center justify-center shrink-0 ${on ? 'bg-indigo-500 border-indigo-500 text-white' : 'border-slate-400/50'}">${on ? '<i data-lucide="check" class="w-3 h-3"></i>' : ''}</span>
            <span class="text-sm font-semibold truncate">${esc(b.name)}</span>
          </span>
          <span class="text-xs font-mono text-muted shrink-0">${esc(b.breakName)} · ${b.breakMinutes}m</span>
        </button>
      `;
    }).join('');
    openModal(`
      <div class="space-y-3">
        <h3 class="text-base font-bold pr-8 truncate">${esc(task.title)}</h3>
        <div class="text-xs text-muted">Pick one or more buckets this task counts toward.</div>
        <div class="space-y-2 max-h-56 overflow-y-auto pr-1">
          ${items || '<p class="text-xs text-muted">No buckets yet.</p>'}
        </div>
        <div class="flex gap-2">
          <button type="button" onclick="closeModal()" class="flex-1 min-h-[40px] rounded-xl text-xs font-medium text-white" style="background: linear-gradient(135deg, var(--accent), var(--accent-2));">Done</button>
          <button type="button" onclick="openNewBucketModal()" class="min-h-[40px] px-3 rounded-xl app-subtle text-xs font-semibold text-primary">+ New Bucket</button>
        </div>
      </div>
    `);
  }

  // ==================== DAILY FLUSH WITH UNDO ====================
  function runAutoDailyFlush() {
    const today = getTodayKey(0);
    // Keep dismissed max-alert entries scoped strictly to the current week
    if (state.dismissedMaxAlerts && typeof state.dismissedMaxAlerts === 'object') {
      const wkSet = new Set(getWeekKeys(today));
      Object.keys(state.dismissedMaxAlerts).forEach((k) => {
        const dk = k.slice(0, 10);
        if (!wkSet.has(dk)) delete state.dismissedMaxAlerts[k];
      });
    }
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
        setTimeout(() => showToast(`Archived ${doneOld.length} completed task${doneOld.length === 1 ? '' : 's'} from prior days`, 'Undo', undoFlush, 8000, 'info'), 400);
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

  function isEndOfWeek() {
    const d = getNowParts().dayOfWeek;
    return d === 0 || d === 6; // Saturday or Sunday
  }

  const activeAlertPickedMsgs = {};

  function getCatAlertMessages(cat, kind) {
    if (!cat) return [];
    const arrField = kind === 'max' ? 'maxMsgs' : 'minMsgs';
    const strField = kind === 'max' ? 'maxMsg' : 'minMsg';
    if (Array.isArray(cat[arrField])) {
      return cat[arrField].map((m) => String(m || '').trim()).filter(Boolean);
    }
    const legacy = String(cat[strField] || '').trim();
    return legacy ? [legacy] : [];
  }

  function pickSessionAlertMsg(cat, kind) {
    const list = getCatAlertMessages(cat, kind);
    if (!list.length) return '';
    const key = `${getTodayKey(0)}_${cat.id}_${kind}`;
    const cached = activeAlertPickedMsgs[key];
    if (cached && list.includes(cached)) return cached;
    const picked = list[Math.floor(Math.random() * list.length)];
    activeAlertPickedMsgs[key] = picked;
    return picked;
  }

  function dailyMinutesByCat(dateKey = getTodayKey(0)) {
    const map = {};
    state.categories.forEach((c) => { map[c.id] = 0; });
    state.logs.forEach((l) => {
      if (l.date === dateKey && map[l.categoryId] !== undefined) map[l.categoryId] += l.minutes;
    });
    return map;
  }

  function evalDailyLimits(dateKey = getTodayKey(0)) {
    const totals = dailyMinutesByCat(dateKey);
    return state.categories
      .filter((c) => Number(c.dailyMaxH) > 0)
      .map((c) => {
        const dailyMaxH = Number(c.dailyMaxH) || 0;
        const actualMin = totals[c.id] || 0;
        const actualH = actualMin / 60;
        let status = 'ok';
        if (actualH > dailyMaxH) status = 'exceeded';
        else if (actualH >= dailyMaxH * 0.8) status = 'approaching';
        return {
          cat: c,
          actualMin,
          actualH,
          dailyMaxH,
          status,
          pauseBreaks: Boolean(c.pauseBreaksOnOverLimit),
          negFeedback: Boolean(c.negativeFeedbackOnOverLimit),
          customNote: pickSessionAlertMsg(c, 'max'),
          mediaUrl: (c.maxMediaUrl || '').trim()
        };
      });
  }

  function getActiveBreakPause() {
    const triggers = evalDailyLimits(getTodayKey(0)).filter((r) => r.status === 'exceeded' && r.pauseBreaks);
    if (!triggers.length) return null;
    const first = triggers[0];
    const summary = triggers.length === 1
      ? `${first.cat.name} over ${first.dailyMaxH}h today (${fmtHr(first.actualMin)})`
      : `${triggers.map((t) => t.cat.name).join(', ')} over daily max`;
    return { paused: true, triggers, summary };
  }

  function dismissDailyBanner(catId) {
    const today = getTodayKey(0);
    if (!state.dismissedDailyAlerts) state.dismissedDailyAlerts = {};
    state.dismissedDailyAlerts[`${today}_${catId}`] = true;
    saveState();
    AudioFX.click();
    renderDay();
  }

  function catHasCustomAlerts(cat) {
    if (!cat) return false;
    return getCatAlertMessages(cat, 'max').length > 0
      || getCatAlertMessages(cat, 'min').length > 0
      || Boolean((cat.maxMediaUrl || '').trim() || (cat.minMediaUrl || '').trim())
      || Number(cat.dailyMaxH) > 0
      || Boolean(cat.pauseBreaksOnOverLimit || cat.negativeFeedbackOnOverLimit)
      || (normalizeCatType(cat.type) === 'focus' && cat.inactiveDays !== undefined && Number(cat.inactiveDays) !== 7);
  }

  function evalLimits() {
    const totals = weeklyMinutesByCat();
    const d = parseDateKey(getTodayKey(0)).getDay();
    const dow = d === 0 ? 7 : d;
    const weekProgress = dow / 7;

    return state.categories.map((c) => {
      const actualMin = totals[c.id] || 0;
      const actualH = actualMin / 60;
      const upper = Number(c.upperH) || 0;
      const lower = Number(c.lowerH) || 0;
      const target = Number(c.targetH) || 0;
      const hasAnyLimit = target > 0 || lower > 0 || upper > 0;
      let status = 'none';
      let statusLabel = '';
      let denomH = 0;
      let paceText = '';
      let msg = '';
      let customNote = '';
      let mediaUrl = '';

      if (hasAnyLimit) {
        if (upper > 0 && actualH > upper) {
          status = 'exceeded';
          statusLabel = 'Over limit';
          denomH = upper;
          paceText = `${fmtHr(actualMin)} / ${upper}h max`;
          msg = `${c.name} over ${upper}h max (${fmtHr(actualMin)})`;
          customNote = pickSessionAlertMsg(c, 'max');
          mediaUrl = (c.maxMediaUrl || '').trim();
        } else if (upper > 0 && actualH >= upper * 0.8) {
          status = 'approaching';
          statusLabel = 'Near limit';
          denomH = upper;
          paceText = `${fmtHr(actualMin)} / ${upper}h max`;
          msg = `${c.name} near ${upper}h max (${fmtHr(actualMin)})`;
          mediaUrl = (c.maxMediaUrl || '').trim();
        } else if (lower > 0 && actualH < lower) {
          status = 'below';
          statusLabel = 'Below min';
          denomH = lower;
          paceText = `${fmtHr(actualMin)} / ${lower}h min`;
          msg = `${c.name}: ${fmtHr(actualMin)} logged of ${lower}h min`;
          customNote = pickSessionAlertMsg(c, 'min');
          mediaUrl = (c.minMediaUrl || '').trim();
        } else if (target > 0) {
          denomH = target;
          paceText = `${fmtHr(actualMin)} / ${target}h goal`;
          if (actualH >= target) {
            status = 'met';
            statusLabel = 'Target met';
          } else if (actualH >= target * weekProgress * 0.85) {
            status = 'ok';
            statusLabel = 'On track';
          } else {
            status = 'behind';
            statusLabel = 'Behind pace';
          }
        } else if (lower > 0 && upper > 0) {
          status = 'ok';
          statusLabel = 'In range';
          denomH = upper;
          paceText = `${fmtHr(actualMin)} / ${lower}–${upper}h`;
        } else if (lower > 0) {
          status = 'met';
          statusLabel = 'Min met';
          denomH = lower;
          paceText = `${fmtHr(actualMin)} / ${lower}h min`;
        } else if (upper > 0) {
          status = 'ok';
          statusLabel = 'Under limit';
          denomH = upper;
          paceText = `${fmtHr(actualMin)} / ${upper}h max`;
        }
      }

      return { cat: c, actualMin, actualH, upper, lower, target, hasAnyLimit, status, statusLabel, denomH, paceText, msg, customNote, mediaUrl };
    });
  }

  function hasMultipleWeeksOfLogs() {
    const weeks = new Set();
    state.logs.forEach((l) => {
      const wk = getWeekKeys(l.date)[0];
      if (wk) weeks.add(wk);
    });
    return weeks.size > 1;
  }

  function catAlertMsgRowHtml(kind, value = '', showRemove = false) {
    const placeholder = kind === 'max' ? 'Write a reminder when over max...' : 'Write a motivational reminder...';
    return `
      <div class="space-y-1" data-alert-msg-row="${kind}">
        <textarea data-alert-msg-inp="${kind}" rows="2" maxlength="500" placeholder="${placeholder}" class="app-input block w-full p-2.5 rounded-xl text-xs leading-relaxed resize-y">${esc(value)}</textarea>
        <div class="flex items-center justify-end gap-3 px-0.5">
          <button type="button" onclick="clearCatAlertMsgRow(this)" class="text-[11px] font-medium text-muted hover:text-primary transition-colors">Clear</button>
          ${showRemove ? `<button type="button" onclick="removeCatAlertMsgRow(this)" class="text-[11px] font-medium text-muted hover:text-rose-500 transition-colors">Remove</button>` : ''}
        </div>
      </div>
    `;
  }

  function addCatAlertMsgRow(kind) {
    const wrap = document.getElementById(`cat-${kind}-msgs-list`);
    if (!wrap) return;
    const count = wrap.querySelectorAll('[data-alert-msg-row]').length;
    wrap.insertAdjacentHTML('beforeend', catAlertMsgRowHtml(kind, '', count > 0));
    refreshIcons();
    const inputs = wrap.querySelectorAll(`textarea[data-alert-msg-inp="${kind}"]`);
    if (inputs.length) inputs[inputs.length - 1].focus();
    AudioFX.click();
  }

  function clearCatAlertMsgRow(btn) {
    const row = btn.closest('[data-alert-msg-row]');
    if (!row) return;
    const ta = row.querySelector('textarea');
    if (ta) {
      ta.value = '';
      ta.focus();
    }
    AudioFX.click();
  }

  function removeCatAlertMsgRow(btn) {
    const row = btn.closest('[data-alert-msg-row]');
    if (!row) return;
    const parent = row.parentElement;
    if (parent && parent.querySelectorAll('[data-alert-msg-row]').length <= 1) {
      const ta = row.querySelector('textarea');
      if (ta) ta.value = '';
      return;
    }
    row.remove();
    AudioFX.click();
  }

  function updateCatAlertUrlHint(kind, val) {
    const hint = document.getElementById(`cat-${kind}-media-hint`);
    if (!hint) return;
    const raw = String(val || '').trim();
    if (!raw) {
      hint.textContent = 'Optional YouTube, SoundCloud, or Spotify link';
      hint.className = 'block text-[10px] text-muted';
      return;
    }
    const parsed = parseMotivationMediaUrl(raw);
    if (parsed) {
      hint.textContent = parsed.needsResolve
        ? `Detected ${parsed.label} · expands on save`
        : `Detected ${parsed.label}`;
      hint.className = 'block text-[10px] text-emerald-500 font-medium';
    } else {
      hint.textContent = 'Paste a valid YouTube, SoundCloud, or Spotify link';
      hint.className = 'block text-[10px] text-rose-500';
    }
  }

  function openCatLimitNotesModal(catId) {
    const c = state.categories.find((x) => x.id === catId);
    if (!c) return;
    AudioFX.click();
    const maxList = getCatAlertMessages(c, 'max');
    const minList = getCatAlertMessages(c, 'min');
    const isFocus = normalizeCatType(c.type) === 'focus';
    const inactiveVal = c.inactiveDays !== undefined ? Number(c.inactiveDays) : 7;
    const dailyMaxVal = Number(c.dailyMaxH) > 0 ? Number(c.dailyMaxH) : '';
    const pauseBreaksOn = Boolean(c.pauseBreaksOnOverLimit);
    const negFeedbackOn = Boolean(c.negativeFeedbackOnOverLimit);

    openModal(`
      <form onsubmit="saveCatLimitNotes(event, '${c.id}')" class="space-y-4">
        <div class="flex items-center gap-2 pr-8">
          <span class="w-3 h-3 rounded-full shrink-0" style="background:${c.color}"></span>
          <h3 class="text-lg font-bold truncate">${esc(c.name)} Alert Notes</h3>
        </div>
        <p class="text-[11px] text-muted leading-snug -mt-2">If you add multiple messages, one is picked at random when the alert shows.</p>

        <div class="space-y-3 pt-2 border-t app-divider">
          <div class="flex items-center justify-between gap-3">
            <div class="min-w-0">
              <div class="text-xs font-semibold text-primary">Daily max (h)</div>
              <div class="text-[10px] text-muted leading-snug">Optional · leave blank or 0 to turn off</div>
            </div>
            <input id="cat-daily-max-inp" type="number" min="0" max="24" step="0.5" value="${dailyMaxVal}" placeholder="0" class="app-input w-20 min-h-[36px] px-2 rounded-xl text-xs font-mono text-center shrink-0" />
          </div>
          <label class="flex items-center justify-between gap-3 cursor-pointer">
            <div class="min-w-0">
              <div class="text-xs font-semibold text-primary">Pause breaks when over daily max</div>
              <div class="text-[10px] text-muted leading-snug">Strict lock with no override · resets tomorrow</div>
            </div>
            <input id="cat-pause-breaks-inp" type="checkbox" ${pauseBreaksOn ? 'checked' : ''} class="app-checkbox shrink-0" />
          </label>
          <label class="flex items-center justify-between gap-3 cursor-pointer">
            <div class="min-w-0">
              <div class="text-xs font-semibold text-primary">Show feedback popup when over max</div>
              <div class="text-[10px] text-muted leading-snug">Shows your over-max message every time you log past the limit</div>
            </div>
            <input id="cat-neg-feedback-inp" type="checkbox" ${negFeedbackOn ? 'checked' : ''} class="app-checkbox shrink-0" />
          </label>
        </div>

        <div class="space-y-2 pt-1 border-t app-divider">
          <div class="flex items-center justify-between gap-2 pt-2">
            <span class="text-xs font-semibold text-primary">Over max alert${Number(c.dailyMaxH) > 0 ? ' (daily & weekly)' : ` (${c.upperH || 0}h)`}</span>
            <button type="button" onclick="addCatAlertMsgRow('max')" class="min-h-[28px] px-2.5 rounded-lg app-subtle text-[11px] font-semibold text-accent hover:opacity-85 flex items-center gap-1 whitespace-nowrap">
              <i data-lucide="plus" class="w-3 h-3"></i>
              <span>Add message</span>
            </button>
          </div>
          <div id="cat-max-msgs-list" class="space-y-2.5">
            ${(maxList.length ? maxList : ['']).map((m, idx) => catAlertMsgRowHtml('max', m, idx > 0)).join('')}
          </div>
          <label class="block space-y-1 pt-0.5">
            <span class="block text-[11px] font-semibold text-muted">Video or audio link (optional)</span>
            <input id="cat-max-media-inp" type="text" value="${esc(c.maxMediaUrl || '')}" oninput="updateCatAlertUrlHint('max', this.value)" placeholder="Paste YouTube, SoundCloud, or Spotify link" class="app-input w-full min-h-[36px] px-3 rounded-xl text-xs" />
            <span id="cat-max-media-hint" class="block text-[10px] text-muted">Optional YouTube, SoundCloud, or Spotify link</span>
          </label>
        </div>

        <div class="space-y-2 pt-1 border-t app-divider">
          <div class="flex items-center justify-between gap-2 pt-2">
            <span class="text-xs font-semibold text-primary">Below min${isFocus ? ' / inactive' : ''} alert (${c.lowerH || 0}h)</span>
            <button type="button" onclick="addCatAlertMsgRow('min')" class="min-h-[28px] px-2.5 rounded-lg app-subtle text-[11px] font-semibold text-accent hover:opacity-85 flex items-center gap-1 whitespace-nowrap">
              <i data-lucide="plus" class="w-3 h-3"></i>
              <span>Add message</span>
            </button>
          </div>
          <div id="cat-min-msgs-list" class="space-y-2.5">
            ${(minList.length ? minList : ['']).map((m, idx) => catAlertMsgRowHtml('min', m, idx > 0)).join('')}
          </div>
          <label class="block space-y-1 pt-0.5">
            <span class="block text-[11px] font-semibold text-muted">Video or audio link (optional)</span>
            <input id="cat-min-media-inp" type="text" value="${esc(c.minMediaUrl || '')}" oninput="updateCatAlertUrlHint('min', this.value)" placeholder="Paste YouTube, SoundCloud, or Spotify link" class="app-input w-full min-h-[36px] px-3 rounded-xl text-xs" />
            <span id="cat-min-media-hint" class="block text-[10px] text-muted">Optional YouTube, SoundCloud, or Spotify link</span>
          </label>
        </div>

        ${isFocus ? `
          <div class="pt-2 border-t app-divider flex items-center justify-between gap-3">
            <div class="min-w-0">
              <div class="text-xs font-semibold text-primary">Inactive alert after (days)</div>
              <div class="text-[10px] text-muted leading-snug">Shows your min alert if unlogged for X days · 0 turns it off</div>
            </div>
            <input id="cat-inactive-days-inp" type="number" min="0" max="90" value="${inactiveVal}" class="app-input w-20 min-h-[36px] px-2 rounded-xl text-xs font-mono text-center shrink-0" />
          </div>
        ` : ''}

        <div class="flex gap-2 pt-1">
          <button type="submit" id="cat-alert-save-btn" class="flex-1 min-h-[42px] rounded-xl text-sm font-medium text-white" style="background: linear-gradient(135deg, var(--accent), var(--accent-2));">Save</button>
          <button type="button" onclick="closeModal()" class="min-h-[42px] px-4 rounded-xl app-subtle text-xs font-semibold text-secondary">Cancel</button>
        </div>
      </form>
    `);
    if (c.maxMediaUrl) updateCatAlertUrlHint('max', c.maxMediaUrl);
    if (c.minMediaUrl) updateCatAlertUrlHint('min', c.minMediaUrl);
  }

  async function resolveAlertMediaUrl(raw) {
    const trimmed = String(raw || '').trim();
    if (!trimmed) return { ok: true, url: '' };
    const parsed = parseMotivationMediaUrl(trimmed);
    if (!parsed) return { ok: false, url: '' };
    if (parsed.needsResolve) {
      try {
        const res = await fetch(`/api/resolve-soundcloud?url=${encodeURIComponent(parsed.safeUrl)}`);
        if (res.ok) {
          const data = await res.json();
          const resolved = data && data.url ? parseMotivationMediaUrl(data.url) : null;
          if (resolved) return { ok: true, url: resolved.safeUrl };
        }
      } catch (_) {}
    }
    return { ok: true, url: parsed.safeUrl };
  }

  function saveCatLimitNotes(e, catId) {
    e.preventDefault();
    const c = state.categories.find((x) => x.id === catId);
    if (!c) return;
    const maxRaw = (document.getElementById('cat-max-media-inp')?.value || '').trim();
    const minRaw = (document.getElementById('cat-min-media-inp')?.value || '').trim();
    const maxCheck = maxRaw ? parseMotivationMediaUrl(maxRaw) : null;
    const minCheck = minRaw ? parseMotivationMediaUrl(minRaw) : null;
    if (maxRaw && !maxCheck) {
      AudioFX.warn();
      updateCatAlertUrlHint('max', maxRaw);
      showToast('Check your over-max video/audio link', '', null, 2200, 'warn');
      return;
    }
    if (minRaw && !minCheck) {
      AudioFX.warn();
      updateCatAlertUrlHint('min', minRaw);
      showToast('Check your below-min video/audio link', '', null, 2200, 'warn');
      return;
    }

    const collectMsgs = (kind) => Array.from(document.querySelectorAll(`textarea[data-alert-msg-inp="${kind}"]`))
      .map((el) => (el.value || '').trim())
      .filter(Boolean);
    const maxMsgs = collectMsgs('max');
    const minMsgs = collectMsgs('min');

    const commit = (resolvedMaxUrl, resolvedMinUrl) => {
      c.maxMsgs = maxMsgs;
      c.minMsgs = minMsgs;
      c.maxMsg = maxMsgs[0] || '';
      c.minMsg = minMsgs[0] || '';
      c.maxMediaUrl = resolvedMaxUrl || '';
      c.minMediaUrl = resolvedMinUrl || '';
      const dMaxRaw = parseFloat(document.getElementById('cat-daily-max-inp')?.value);
      c.dailyMaxH = Number.isFinite(dMaxRaw) && dMaxRaw > 0 ? Math.min(24, dMaxRaw) : 0;
      c.pauseBreaksOnOverLimit = Boolean(document.getElementById('cat-pause-breaks-inp')?.checked);
      c.negativeFeedbackOnOverLimit = Boolean(document.getElementById('cat-neg-feedback-inp')?.checked);
      if (normalizeCatType(c.type) === 'focus') {
        const daysEl = document.getElementById('cat-inactive-days-inp');
        if (daysEl) c.inactiveDays = Math.max(0, Math.min(90, parseInt(daysEl.value, 10) || 0));
      }
      // Clear cached random picks so newly saved messages appear immediately
      const today = getTodayKey(0);
      delete activeAlertPickedMsgs[`${today}_${c.id}_max`];
      delete activeAlertPickedMsgs[`${today}_${c.id}_min`];
      saveState();
      closeModal();
      AudioFX.click();
      renderAll();
      showToast(`${c.name} alert notes saved`, '', null, 1800, 'success');
    };

    if ((maxCheck && maxCheck.needsResolve) || (minCheck && minCheck.needsResolve)) {
      const btn = document.getElementById('cat-alert-save-btn');
      if (btn) { btn.disabled = true; btn.textContent = 'Checking link...'; }
      Promise.all([resolveAlertMediaUrl(maxRaw), resolveAlertMediaUrl(minRaw)]).then(([rMax, rMin]) => {
        if (btn) { btn.disabled = false; btn.textContent = 'Save'; }
        commit(rMax.url, rMin.url);
      });
      return;
    }

    commit(maxCheck ? maxCheck.safeUrl : '', minCheck ? minCheck.safeUrl : '');
  }

  function dismissMaxBanner(catId) {
    const today = getTodayKey(0);
    if (!state.dismissedMaxAlerts) state.dismissedMaxAlerts = {};
    state.dismissedMaxAlerts[`${today}_${catId}`] = true;
    saveState();
    AudioFX.click();
    renderDay();
  }

  function getInactiveFocusAlerts() {
    const today = getTodayKey(0);
    const todayMs = parseDateKey(today).getTime();
    return getFocusCats().map((cat) => {
      const threshold = cat.inactiveDays !== undefined ? Number(cat.inactiveDays) : 7;
      if (threshold <= 0) return null;
      let lastDate = '';
      state.logs.forEach((l) => {
        if (l.categoryId === cat.id && l.minutes > 0 && l.date && l.date > lastDate) {
          lastDate = l.date;
        }
      });
      if (!lastDate) {
        const cutoffKey = getTodayKey(-threshold);
        const hasHistory = state.logs.some((l) => l.date && l.date <= cutoffKey);
        if (!hasHistory) return null;
        return {
          cat,
          daysSince: null,
          threshold,
          neverLogged: true,
          customNote: pickSessionAlertMsg(cat, 'min'),
          mediaUrl: (cat.minMediaUrl || '').trim()
        };
      }
      const daysSince = Math.floor((todayMs - parseDateKey(lastDate).getTime()) / 86400000);
      return daysSince >= threshold ? {
        cat,
        daysSince,
        threshold,
        neverLogged: false,
        customNote: pickSessionAlertMsg(cat, 'min'),
        mediaUrl: (cat.minMediaUrl || '').trim()
      } : null;
    }).filter((a) => a && !(state.dismissedInactiveAlerts && state.dismissedInactiveAlerts[`${today}_${a.cat.id}`]));
  }

  function dismissInactiveAlert(catId) {
    const today = getTodayKey(0);
    if (!state.dismissedInactiveAlerts) state.dismissedInactiveAlerts = {};
    state.dismissedInactiveAlerts[`${today}_${catId}`] = true;
    saveState();
    AudioFX.click();
    renderDay();
  }

  function buildLimitPopupHtml({ isDanger, badge, title, statText, note, mediaUrl, fallbackText, catId, showLogBtn }) {
    const iconTone = isDanger ? 'bg-rose-500/15 text-rose-500 ring-2 ring-rose-500/35' : 'bg-amber-500/15 text-amber-500 ring-2 ring-amber-500/35';
    const badgeTone = isDanger ? 'bg-rose-500/15 text-rose-500' : 'bg-amber-500/15 text-amber-500';
    const btnTone = isDanger ? 'bg-rose-600 hover:bg-rose-500' : 'bg-amber-600 hover:bg-amber-500';
    const embedHtml = mediaUrl ? renderMotivationEmbedHtml({ url: mediaUrl }, false) : '';

    return `
      <div class="space-y-4 py-1">
        <div class="text-center space-y-2.5">
          <div class="w-11 h-11 rounded-full mx-auto flex items-center justify-center ${iconTone}">
            <i data-lucide="${isDanger ? 'alert-circle' : 'alert-triangle'}" class="w-5 h-5"></i>
          </div>
          <div class="space-y-1 flex flex-col items-center">
            <span class="text-[11px] font-bold uppercase tracking-wider leading-none ${isDanger ? 'text-rose-500' : 'text-amber-500'}">${esc(badge)}</span>
            <h3 class="text-lg font-bold text-primary leading-tight">${esc(title)}</h3>
            <p class="text-xs font-mono tabular-nums font-medium text-muted leading-none">${esc(statText)}</p>
          </div>
        </div>
        ${note ? `
          <p class="text-sm text-primary text-center leading-relaxed break-words px-1">${esc(note)}</p>
        ` : (fallbackText ? `<p class="text-xs text-muted text-center">${esc(fallbackText)}</p>` : '')}
        ${embedHtml ? `<div class="space-y-1.5 pt-1">${embedHtml}</div>` : ''}
        <div class="flex flex-wrap gap-2 pt-1">
          ${showLogBtn && catId ? `<button type="button" onclick="closeModal(); openLogTimeModal(30, '${catId}')" class="flex-1 min-h-[42px] px-4 rounded-xl text-sm font-semibold text-white ${btnTone}">Log Time</button>` : ''}
          <button type="button" onclick="closeModal()" class="${showLogBtn && catId ? 'px-4 app-subtle text-secondary hover:text-primary' : `flex-1 text-white ${btnTone}`} min-h-[42px] rounded-xl text-sm font-semibold">Got it</button>
        </div>
        ${catId ? `<button type="button" onclick="openCatLimitNotesModal('${catId}')" class="w-full text-[11px] font-medium text-muted hover:text-primary text-center">Edit alert messages</button>` : ''}
      </div>
    `;
  }

  function openLimitAlertPopup(kind, catId) {
    const c = state.categories.find((x) => x.id === catId);
    if (!c) return;
    AudioFX.click();

    if (kind === 'daily') {
      const row = evalDailyLimits(getTodayKey(0)).find((r) => r.cat.id === catId);
      const dailyMaxH = row ? row.dailyMaxH : (Number(c.dailyMaxH) || 0);
      const isDanger = !row || row.status === 'exceeded';
      const pauseNote = isDanger && c.pauseBreaksOnOverLimit
        ? 'Breaks are paused until tomorrow.'
        : (isDanger ? 'Daily limit reached. Consider slowing down here.' : 'Getting close to your daily limit.');
      openModal(buildLimitPopupHtml({
        isDanger,
        badge: isDanger ? 'Over Daily Limit' : 'Near Daily Limit',
        title: c.name,
        statText: row ? `${fmtHr(row.actualMin)} / ${dailyMaxH}h today` : `${dailyMaxH}h daily max`,
        note: pickSessionAlertMsg(c, 'max'),
        mediaUrl: (c.maxMediaUrl || '').trim(),
        fallbackText: pauseNote,
        catId: c.id,
        showLogBtn: false
      }), isDanger ? 'alert-danger' : 'alert-warn');
      return;
    }

    if (kind === 'max' || kind === 'approaching') {
      const row = evalLimits().find((r) => r.cat.id === catId);
      const isDanger = kind === 'max' || (row && row.status === 'exceeded');
      openModal(buildLimitPopupHtml({
        isDanger,
        badge: isDanger ? 'Over Limit' : 'Near Limit',
        title: c.name,
        statText: row ? `${fmtHr(row.actualMin)} / ${c.upperH || 0}h weekly max` : `${c.upperH || 0}h weekly max`,
        note: pickSessionAlertMsg(c, 'max'),
        mediaUrl: (c.maxMediaUrl || '').trim(),
        fallbackText: isDanger ? 'Weekly balance limit reached. Consider slowing down here.' : 'Getting close to your weekly cap.',
        catId: c.id,
        showLogBtn: false
      }), isDanger ? 'alert-danger' : 'alert-warn');
      return;
    }

    if (kind === 'inactive') {
      const alert = getInactiveFocusAlerts().find((a) => a.cat.id === catId);
      const threshold = c.inactiveDays !== undefined ? Number(c.inactiveDays) : 7;
      openModal(buildLimitPopupHtml({
        isDanger: false,
        badge: 'Inactive Alert',
        title: c.name,
        statText: alert && alert.neverLogged ? 'No logs recorded yet' : `${alert ? alert.daysSince : threshold} days without logging`,
        note: pickSessionAlertMsg(c, 'min'),
        mediaUrl: (c.minMediaUrl || '').trim(),
        fallbackText: `No time logged for this focus category in ${threshold} days.`,
        catId: c.id,
        showLogBtn: true
      }), 'alert-warn');
    }
  }

  function openEndOfWeekAlertModal(forcePreview = false) {
    const today = getTodayKey(0);
    if (!forcePreview && !isEndOfWeek()) return;
    let below = evalLimits().filter((r) => r.status === 'below');
    if (forcePreview && !below.length) {
      below = state.categories.filter((c) => c.lowerH > 0).slice(0, 2).map((c) => ({
        cat: c,
        actualMin: 90,
        actualH: 1.5,
        status: 'below',
        msg: `${c.name}: 1.5h logged of ${c.lowerH}h min`,
        customNote: pickSessionAlertMsg(c, 'min'),
        mediaUrl: (c.minMediaUrl || '').trim()
      }));
    }
    if (!below.length) {
      if (forcePreview) showToast('No categories below minimum target', '', null, 2200);
      return;
    }

    state.endOfWeekAlertDate = today;
    saveState();
    AudioFX.warn();
    Haptics.nudge();

    const rowsHtml = below.map((r) => {
      const remH = Math.max(0, (Number(r.cat.lowerH) || 0) - r.actualH);
      const pct = Math.min(100, Math.round((r.actualH / Math.max(0.1, Number(r.cat.lowerH) || 1)) * 100));
      const embedHtml = r.mediaUrl ? `<div class="pt-1.5">${renderMotivationEmbedHtml({ url: r.mediaUrl }, false)}</div>` : '';
      return `
        <div class="app-subtle rounded-xl p-3 text-left space-y-1.5">
          <div class="flex items-center justify-between gap-2 text-xs">
            <span class="font-bold flex items-center gap-2 text-primary"><span class="w-2.5 h-2.5 rounded-full shrink-0" style="background:${r.cat.color}"></span>${esc(r.cat.name)}</span>
            <span class="font-mono tabular-nums text-amber-500 font-semibold">${remH.toFixed(1)}h short</span>
          </div>
          <div class="w-full h-1.5 rounded-full overflow-hidden" style="background: var(--bg-surface);">
            <div class="h-full rounded-full" style="width:${pct}%; background:${r.cat.color};"></div>
          </div>
          <div class="text-[11px] text-muted font-mono">${fmtHr(r.actualMin)} / ${r.cat.lowerH}h weekly min</div>
          ${r.customNote ? `<div class="text-xs font-medium text-primary leading-relaxed pt-0.5 break-words">${esc(r.customNote)}</div>` : ''}
          ${embedHtml}
        </div>
      `;
    }).join('');

    openModal(`
      <div class="space-y-4 py-1">
        <div class="text-center space-y-2">
          <div class="w-12 h-12 rounded-full mx-auto flex items-center justify-center bg-amber-500/15 text-amber-500 ring-2 ring-amber-500/35">
            <i data-lucide="alert-triangle" class="w-6 h-6"></i>
          </div>
          <div class="text-xs font-extrabold uppercase tracking-wider text-amber-500">${forcePreview ? 'Week-End Alert Preview' : 'Week Almost Over'}</div>
          <h3 class="text-xl font-bold">Behind Weekly Minimums</h3>
          <p class="text-xs text-secondary">Here's what still needs attention before the week wraps.</p>
        </div>
        <div class="space-y-2 max-h-64 overflow-y-auto">${rowsHtml}</div>
        <button type="button" onclick="closeModal()" class="w-full min-h-[44px] rounded-xl text-sm font-semibold text-white bg-amber-600 hover:bg-amber-500">Got It</button>
      </div>
    `, 'alert-warn');
  }

  function maybeDailyLimitPopup(catId) {
    const today = getTodayKey(0);
    const row = evalDailyLimits(today).find((r) => r.cat.id === catId);
    if (!row || (row.status !== 'approaching' && row.status !== 'exceeded')) return false;
    if (!state.dailyLimitAlertState) state.dailyLimitAlertState = {};
    const key = `${today}_${catId}`;
    const repeatOnLog = row.status === 'exceeded' && row.negFeedback;
    if (!repeatOnLog && state.dailyLimitAlertState[key] === row.status) return false;
    state.dailyLimitAlertState[key] = row.status;
    saveState();

    AudioFX.warn();
    Haptics.nudge();
    const isDanger = row.status === 'exceeded';
    const extraPause = isDanger && row.pauseBreaks ? ' Breaks are paused until tomorrow.' : '';
    const fallbackText = isDanger
      ? `Daily limit reached.${extraPause}`
      : 'Getting close to your daily limit.';
    const noteText = row.customNote
      ? (isDanger && row.pauseBreaks ? `${row.customNote}\n\nBreaks are paused until tomorrow.` : row.customNote)
      : '';
    openModal(buildLimitPopupHtml({
      isDanger,
      badge: isDanger ? 'Over Daily Limit' : 'Near Daily Limit',
      title: row.cat.name,
      statText: `${fmtHr(row.actualMin)} / ${row.dailyMaxH}h today`,
      note: noteText,
      mediaUrl: row.mediaUrl,
      fallbackText,
      catId: row.cat.id,
      showLogBtn: false
    }), isDanger ? 'alert-danger' : 'alert-warn');
    return true;
  }

  function maybeLimitPopup(catId) {
    const wkStart = getWeekKeys()[0];
    const row = evalLimits().find((r) => r.cat.id === catId);
    if (!row || (row.status !== 'approaching' && row.status !== 'exceeded')) return;
    const key = `${wkStart}_${catId}`;
    const repeatOnLog = row.status === 'exceeded' && Boolean(row.cat.negativeFeedbackOnOverLimit);
    if (!repeatOnLog && state.limitAlertState[key] === row.status) return;
    state.limitAlertState[key] = row.status;
    saveState();

    AudioFX.warn();
    Haptics.nudge();
    const isDanger = row.status === 'exceeded';
    openModal(buildLimitPopupHtml({
      isDanger,
      badge: isDanger ? 'Over Limit' : 'Near Limit',
      title: row.cat.name,
      statText: `${fmtHr(row.actualMin)} / ${row.cat.upperH || 0}h weekly max`,
      note: row.customNote,
      mediaUrl: row.mediaUrl,
      fallbackText: isDanger ? 'Weekly balance limit reached. Consider slowing down here.' : 'Getting close to your weekly cap.',
      catId: row.cat.id,
      showLogBtn: false
    }), isDanger ? 'alert-danger' : 'alert-warn');
  }

  function openLimitsModal() {
    AudioFX.click();
    const showWkCmp = hasMultipleWeeksOfLogs();
    const prevWkSet = new Set(getWeekKeys(getTodayKey(-7)));
    const rows = evalLimits().map((r) => {
      const tone = r.status === 'exceeded' ? 'text-rose-500'
        : r.status === 'approaching' ? 'text-amber-500'
          : r.status === 'below' ? 'text-sky-500' : 'text-emerald-500';
      const lbl = r.status === 'exceeded' ? 'Over' : r.status === 'approaching' ? 'Near' : r.status === 'below' ? 'Low' : 'OK';
      let prevHint = '';
      if (showWkCmp) {
        const prevMin = state.logs.filter((l) => prevWkSet.has(l.date) && l.categoryId === r.cat.id).reduce((s, l) => s + l.minutes, 0);
        const diff = r.actualMin - prevMin;
        if (prevMin > 0 || r.actualMin > 0) {
          prevHint = `<span class="block text-[10px] text-muted font-mono">${diff >= 0 ? '+' : '-'}${fmtMin(Math.abs(diff))} vs prev wk</span>`;
        }
      }
      return `
        <div class="py-2.5 flex items-center justify-between gap-2 text-xs">
          <div class="min-w-0">
            <div class="flex items-center gap-2 min-w-0">
              <span class="w-2.5 h-2.5 rounded-full shrink-0" style="background:${r.cat.color}"></span>
              <span class="font-semibold text-sm truncate">${esc(r.cat.name)}</span>
              <span class="font-semibold shrink-0 ${tone}">· ${lbl}</span>
            </div>
            ${r.customNote ? `<div class="text-[11px] text-secondary mt-0.5 pl-4">${esc(r.customNote)}</div>` : ''}
          </div>
          <div class="text-right shrink-0">
            <span class="font-mono tabular-nums text-secondary">${fmtHr(r.actualMin)}${r.cat.targetH > 0 ? ` / ${r.cat.targetH}h` : ''}</span>
            ${prevHint}
          </div>
        </div>
      `;
    }).join('');
    openModal(`
      <div class="space-y-4">
        <h3 class="text-lg font-bold pr-8">Weekly Limits</h3>
        <div class="divide-y app-divider">${rows}</div>
        <button type="button" onclick="closeModal(); switchTab('plan');" class="w-full min-h-[42px] rounded-xl app-subtle text-xs font-bold text-primary">Edit Limits & Messages</button>
      </div>
    `);
  }

  function detectSlacking() {
    const today = getTodayKey(0);
    const nowP = getNowParts();
    const minsNow = nowP.minsNow;
    const minsLeftToday = Math.max(0, 24 * 60 - minsNow);
    const focusIds = new Set(getFocusCats().map((c) => c.id));
    const loggedMin = state.logs.filter((l) => l.date === today && focusIds.has(l.categoryId)).reduce((s, l) => s + l.minutes, 0);
    const targetH = Number(state.dailyFocusTargetH ?? 4);
    const targetMin = Math.round(targetH * 60);
    const remainingNeeded = Math.max(0, targetMin - loggedMin);

    if (isRestDay(today)) {
      return { isSlacking: false, isRestDay: true, endOfDayRisk: false, reasons: [], pick: null, loggedMin, targetMin, remainingNeeded, minsLeftToday };
    }

    const reasons = [];
    const endOfDayRisk = targetMin > 0 && remainingNeeded >= 15 && minsLeftToday <= remainingNeeded + 30;
    if (endOfDayRisk) {
      reasons.push({
        title: `${fmtMin(remainingNeeded)} short of ${targetH}h goal`,
        detail: `${fmtMin(minsLeftToday)} left until midnight`
      });
    }

    const overdue = state.tasks.filter((t) => t.date < today && !t.completed);
    if (overdue.length) {
      reasons.push({ title: `${overdue.length} overdue`, detail: overdue[0].title });
    }

    const hour = nowP.hour + nowP.minute / 60;
    const frac = Math.max(0, Math.min(1, (hour - 8) / 14));
    const expNow = Math.round(targetMin * frac);
    if (!endOfDayRisk && targetMin > 0 && hour >= 12 && expNow >= 45 && loggedMin < expNow * 0.55 && (expNow - loggedMin) >= 30) {
      reasons.push({ title: `${fmtMin(expNow - loggedMin)} behind pace`, detail: `${fmtMin(loggedMin)} / ${fmtMin(expNow)}` });
    }

    const pick = state.tasks.filter((t) => !t.completed && t.date <= today).sort((a, b) => a.date.localeCompare(b.date))[0] || null;
    return { isSlacking: reasons.length > 0, isRestDay: false, endOfDayRisk, reasons, pick, loggedMin, targetMin, remainingNeeded, minsLeftToday };
  }

  function showEndOfDayTargetAlert(info) {
    AudioFX.warn();
    Haptics.nudge();
    const targetH = Number(state.dailyFocusTargetH ?? 4);
    const impossible = info.minsLeftToday < info.remainingNeeded;
    const headline = impossible
      ? `${fmtMin(info.remainingNeeded)} short · ${fmtMin(info.minsLeftToday)} left today`
      : `Cut it close · ${fmtMin(info.remainingNeeded)} left to hit ${targetH}h`;
    openModal(`
      <div class="text-center space-y-4 py-1">
        ${endOfDayTargetSvg()}
        <div>
          <div class="text-xs font-extrabold uppercase tracking-wider text-amber-500">End-of-Day Alert</div>
          <h3 class="text-xl font-bold mt-1">${esc(headline)}</h3>
          <p class="text-sm text-secondary mt-1.5 leading-relaxed">Logged <span class="font-mono font-bold text-primary">${fmtMin(info.loggedMin)}</span> of your <span class="font-mono font-bold text-primary">${targetH}h</span> target with <span class="font-mono font-bold text-rose-500">${fmtMin(info.minsLeftToday)}</span> remaining today.</p>
        </div>
        <div class="grid grid-cols-2 gap-2">
          <button type="button" onclick="closeModal(); openLogTimeModal();" class="min-h-[44px] px-4 rounded-xl text-sm font-medium text-white" style="background: linear-gradient(135deg, #f59e0b, #ef4444);">Log Time</button>
          <button type="button" onclick="toggleRestDay('${getTodayKey(0)}'); closeModal();" class="min-h-[44px] px-3 rounded-xl app-subtle text-xs font-bold text-primary">Mark Rest Day</button>
        </div>
        <button type="button" onclick="dismissEndOfDayAlert()" class="w-full min-h-[38px] rounded-xl text-xs font-semibold text-muted hover:text-primary">Dismiss for today</button>
      </div>
    `, 'warn');
  }

  function dismissEndOfDayAlert() {
    state.endOfDayAlertDate = getTodayKey(0);
    saveState();
    closeModal();
  }

  function showSlackingPopup(titleOverride = '', msgOverride = '') {
    const check = detectSlacking();
    if (check.isRestDay) return;
    if (check.endOfDayRisk && !titleOverride) {
      showEndOfDayTargetAlert(check);
      return;
    }
    AudioFX.nudge();
    Haptics.nudge();
    const title = titleOverride || (check.reasons.length >= 2 ? 'Falling Behind' : 'Refocus Now');
    const msg = msgOverride || NUDGE_QUOTES[Math.floor(Math.random() * NUDGE_QUOTES.length)];
    const reasonsHtml = check.reasons.map((r) => `
      <div class="alert-card alert-danger rounded-xl px-3.5 py-2.5 flex items-center justify-between gap-2 text-xs">
        <span class="font-semibold text-primary">${esc(r.title)}</span>
        <span class="font-mono text-[11px] text-muted truncate">${esc(r.detail)}</span>
      </div>
    `).join('');

    openModal(`
      <div class="text-center space-y-4 py-1">
        ${nudgeRadarSvg()}
        <div class="space-y-1.5">
          <span class="inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-rose-500/15 text-rose-500">Catch-up nudge</span>
          <h3 class="text-xl font-bold text-primary">${esc(title)}</h3>
          <p class="text-sm text-secondary leading-relaxed">${esc(msg)}</p>
        </div>
        ${reasonsHtml ? `<div class="space-y-2 text-left">${reasonsHtml}</div>` : ''}
        <div class="flex flex-wrap gap-2">
          <button type="button" onclick="closeModal(); openLogTimeModal();" class="flex-1 min-h-[44px] px-4 rounded-xl text-sm font-medium text-white whitespace-nowrap" style="background: linear-gradient(135deg, var(--accent), var(--accent-2));">Log Time</button>
          <button type="button" onclick="startRecovery5m('${check.pick ? check.pick.id : ''}')" class="min-h-[44px] px-4 rounded-xl bg-rose-500 hover:bg-rose-400 text-white text-sm font-bold whitespace-nowrap">Start 5m</button>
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
    if (state.timer.running) return;
    const today = getTodayKey(0);
    if (isRestDay(today)) return;
    const check = detectSlacking();
    if (check.endOfDayRisk && state.endOfDayAlertDate !== today && (state.slackingSnoozeUntil || 0) <= Date.now()) {
      state.slackingSnoozeUntil = Date.now() + 30 * 60000;
      saveState();
      showEndOfDayTargetAlert(check);
      return;
    }
    if ((state.slackingSnoozeUntil || 0) > Date.now()) return;
    if (check.isSlacking) {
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

  function pickPlanCategory(catId) {
    planCatId = catId;
    planShowNewCat = false;
    renderPlanCatChips();
    AudioFX.click();
  }

  function renderPlanImportantBtn() {
    const btn = document.getElementById('plan-important-btn');
    const icon = document.getElementById('plan-important-icon');
    if (btn) {
      btn.className = `min-h-[38px] px-3 rounded-xl text-xs font-semibold flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-colors ${planImportant ? 'bg-amber-500/20 text-amber-500 ring-1 ring-amber-500/40' : 'app-subtle text-secondary hover:text-primary'}`;
    }
    if (icon) {
      icon.setAttribute('class', `w-3.5 h-3.5 ${planImportant ? 'fill-amber-500 text-amber-500' : ''}`);
    }
  }

  function togglePlanImportant() {
    planImportant = !planImportant;
    renderPlanImportantBtn();
    AudioFX.click();
  }

  function closeCustomMenus() {
    document.querySelectorAll('.custom-dd-menu').forEach((m) => m.classList.add('hidden'));
    const pb = document.getElementById('plan-bucket-btn');
    if (pb) pb.setAttribute('aria-expanded', 'false');
    const eb = document.getElementById('edit-bucket-btn');
    if (eb) eb.setAttribute('aria-expanded', 'false');
  }

  function renderPlanBucketDropdown() {
    const lbl = document.getElementById('plan-bucket-label');
    const menu = document.getElementById('plan-bucket-menu');
    const buckets = state.buckets.filter((b) => !b.claimed);
    const validIds = new Set(buckets.map((b) => b.id));
    planBucketIds = planBucketIds.filter((id) => validIds.has(id));
    if (lbl) {
      lbl.textContent = formatBucketSelectionLabel(planBucketIds, buckets);
      lbl.className = `truncate ${planBucketIds.length ? 'text-primary' : 'text-secondary'}`;
    }
    if (menu) {
      const clearBtn = planBucketIds.length
        ? `<button type="button" onclick="pickPlanBucket('')" class="w-full min-h-[34px] px-3 rounded-lg text-xs font-semibold text-muted hover:text-rose-500 hover:bg-slate-500/10 flex items-center justify-between gap-2 text-left"><span>Clear buckets</span><i data-lucide="x" class="w-3.5 h-3.5 shrink-0"></i></button>`
        : '';
      const rows = buckets.length
        ? buckets.map((b) => {
            const on = planBucketIds.includes(b.id);
            return `<button type="button" role="option" aria-selected="${on}" data-bucket-id="${esc(b.id)}" onclick="pickPlanBucket(this.dataset.bucketId)" class="w-full min-h-[36px] px-3 rounded-lg text-xs font-semibold flex items-center justify-between gap-2 text-left transition-colors ${on ? 'nav-btn-active' : 'text-secondary hover:text-primary hover:bg-slate-500/10'}"><span class="truncate">${esc(b.name)}</span><span class="flex items-center gap-1.5 shrink-0"><span class="text-[10px] font-mono text-muted">${esc(b.breakMinutes)}m</span>${on ? '<i data-lucide="check" class="w-3.5 h-3.5 shrink-0"></i>' : ''}</span></button>`;
          }).join('')
        : `<div class="px-3 py-2 text-xs text-muted text-center">No active buckets</div>`;
      menu.innerHTML = clearBtn + rows;
    }
  }

  function togglePlanBucketMenu(e) {
    if (e) e.stopPropagation();
    const menu = document.getElementById('plan-bucket-menu');
    const btn = document.getElementById('plan-bucket-btn');
    if (!menu) return;
    const willOpen = menu.classList.contains('hidden');
    closeCustomMenus();
    if (willOpen) {
      renderPlanBucketDropdown();
      menu.classList.remove('hidden');
      if (btn) btn.setAttribute('aria-expanded', 'true');
      refreshIcons();
    }
    AudioFX.click();
  }

  function pickPlanBucket(bucketId) {
    if (!bucketId) {
      planBucketIds = [];
    } else if (planBucketIds.includes(bucketId)) {
      planBucketIds = planBucketIds.filter((id) => id !== bucketId);
    } else {
      planBucketIds = [...planBucketIds, bucketId];
    }
    renderPlanBucketDropdown();
    refreshIcons();
    AudioFX.click();
  }

  function handleAddTask(e) {
    e.preventDefault();
    const titleEl = document.getElementById('plan-title');
    const title = titleEl.value.trim();
    if (!title) return;
    const cat = state.categories.find((c) => c.id === planCatId) || state.categories[0];
    if (cat) touchRecentCategory(cat.id);
    const est = Math.max(5, Math.min(480, parseInt(document.getElementById('plan-est').value, 10) || 25));
    const bucketIds = planBucketIds.slice();

    state.tasks.unshift({
      id: uid('t'),
      title,
      categoryId: cat.id,
      date: state.planDate || getTodayKey(0),
      estimatedMinutes: est,
      loggedMinutes: 0,
      bucketIds,
      bucketId: bucketIds[0] || '',
      priority: planImportant ? 'important' : 'normal',
      miniReward: '',
      completed: false,
      completedAt: null,
      steps: draftSteps.slice()
    });

    titleEl.value = '';
    draftSteps = [];
    planBucketIds = [];
    planImportant = false;
    renderPlanImportantBtn();
    saveState();
    AudioFX.click();
    renderAll();
    showToast(`Added to ${formatShortDate(state.planDate)}`, '', null, 2200, 'success');
  }

  function toggleTaskDone(taskId) {
    const task = state.tasks.find((t) => t.id === taskId);
    if (!task) return;
    if (!task.completed) {
      const pendingSteps = (task.steps || []).filter((s) => !s.done);
      if (pendingSteps.length > 0) {
        openPendingStepsModal(taskId);
        return;
      }
      openCompleteTaskModal(taskId);
      return;
    }

    // Unchecking marks open and removes any auto-logged entry created when marking this task done
    task.completed = false;
    task.completedAt = null;
    const remaining = [];
    state.logs.forEach((l) => {
      if (l.taskId === task.id && l.autoFromTask) {
        task.loggedMinutes = Math.max(0, (task.loggedMinutes || 0) - l.minutes);
        if (state.lastLogId === l.id) state.lastLogId = null;
      } else {
        remaining.push(l);
      }
    });
    state.logs = remaining;
    // Re-lock unclaimed buckets if a member task is now open again
    getTaskBucketIds(task).forEach((bId) => {
      const bk = state.buckets.find((x) => x.id === bId && !x.claimed);
      if (bk && bk.unlocked) bk.unlocked = false;
    });
    saveState();
    AudioFX.click();
    renderAll();
  }

  function openPendingStepsModal(taskId) {
    const task = state.tasks.find((t) => t.id === taskId);
    if (!task) return;
    const pending = (task.steps || []).filter((s) => !s.done);
    if (!pending.length) {
      openCompleteTaskModal(taskId);
      return;
    }
    AudioFX.warn();
    const rows = pending.map((s) => `
      <div class="flex items-center justify-between gap-2 p-2.5 rounded-xl app-subtle">
        <span class="text-xs font-medium text-primary leading-snug flex-1 min-w-0 break-words">${esc(s.title)}</span>
        <div class="flex items-center gap-1 shrink-0">
          <button type="button" onclick="openStepCompleteModal('${task.id}','${s.id}')" class="min-h-[30px] px-2.5 rounded-lg text-[11px] font-semibold text-white whitespace-nowrap" style="background: linear-gradient(135deg, var(--accent), var(--accent-2));">Log</button>
          <button type="button" onclick="removePendingStep('${task.id}','${s.id}')" aria-label="Remove step" title="Remove step" class="min-h-[30px] min-w-[30px] rounded-lg text-muted hover:text-rose-500 flex items-center justify-center"><i data-lucide="trash-2" class="w-3.5 h-3.5"></i></button>
        </div>
      </div>
    `).join('');
    openModal(`
      <div class="space-y-4">
        <div class="space-y-1 pr-8">
          <div class="text-[11px] font-semibold uppercase tracking-wider text-amber-500">Steps pending</div>
          <h3 class="text-base font-bold text-primary leading-snug">${esc(task.title)}</h3>
          <p class="text-xs text-muted leading-snug">Log or remove each remaining step before marking this task done.</p>
        </div>
        <div class="space-y-1.5 max-h-60 overflow-y-auto">${rows}</div>
        <div class="flex justify-end pt-1">
          <button type="button" onclick="closeModal()" class="min-h-[38px] px-4 rounded-xl app-subtle text-xs font-semibold text-secondary hover:text-primary">Close</button>
        </div>
      </div>
    `);
  }

  function removePendingStep(taskId, stepId) {
    const task = state.tasks.find((t) => t.id === taskId);
    if (!task) return;
    task.steps = (task.steps || []).filter((s) => s.id !== stepId);
    saveState();
    AudioFX.click();
    renderAll();
    const stillPending = (task.steps || []).some((s) => !s.done);
    if (stillPending) {
      showToast('Step removed', '', null, 1800);
      openPendingStepsModal(taskId);
    } else {
      showToast('All steps cleared · ready to finish', '', null, 2000, 'success');
      openCompleteTaskModal(taskId);
    }
  }

  function openCompleteTaskModal(taskId) {
    const task = state.tasks.find((t) => t.id === taskId);
    if (!task) return;
    const today = getTodayKey(0);
    const defaultDate = task.date && task.date <= today ? task.date : today;
    completeModalDateKey = defaultDate;
    completeModalCatId = getCat(task.categoryId).id;
    const leftMin = remainingMinutesForDate(defaultDate);
    const est = Math.max(5, task.estimatedMinutes || 25);
    const existingLogMin = state.logs.filter((l) => l.taskId === task.id && l.date === defaultDate).reduce((s, l) => s + l.minutes, 0);
    const suggested = existingLogMin > 0 ? 0 : Math.min(est, leftMin);
    const h = Math.floor(suggested / 60);
    const m = suggested % 60;

    const catBtns = state.categories.map((c) => `
      <button type="button" data-ccat="${c.id}" onclick="pickCompleteCat('${c.id}')" class="complete-cat-btn min-h-[34px] px-2.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-colors ${c.id === completeModalCatId ? 'text-white' : 'app-subtle text-secondary hover:text-primary'}" style="${c.id === completeModalCatId ? `background:${c.color};` : ''}">
        <span class="w-2 h-2 rounded-full shrink-0" style="background:${c.id === completeModalCatId ? '#ffffff' : c.color}"></span>
        <span class="truncate">${esc(c.name)}</span>
      </button>
    `).join('');

    const presets = [15, 25, 45, 60, 90, 120].map((mins) =>
      `<button type="button" onclick="setCompleteTime(${mins})" class="px-2.5 py-1 rounded-lg app-subtle text-[11px] font-mono font-semibold text-secondary hover:text-primary">${fmtMin(mins)}</button>`
    ).join('');

    AudioFX.click();
    openModal(`
      <form onsubmit="handleCompleteTaskSubmit(event, '${task.id}')" class="space-y-4">
        <div class="pr-10">
          <div class="text-xs font-semibold text-emerald-500">Complete Task</div>
          <h3 class="text-base font-bold text-primary mt-0.5 break-words leading-snug">${esc(task.title)}</h3>
        </div>
        <div class="space-y-2">
          <div class="flex items-center justify-between gap-2 text-xs">
            <span class="font-medium text-muted">Actual time spent <span class="font-mono text-secondary">(est ${fmtMin(est)})</span></span>
            <span id="complete-left-label" class="font-mono tabular-nums text-muted">${fmtMin(leftMin)} left</span>
          </div>
          <div class="grid grid-cols-2 gap-2.5">
            <label class="space-y-1">
              <span class="block text-[11px] text-muted">Hours</span>
              <input id="complete-hours" type="number" min="0" max="24" step="1" value="${h}" class="app-input w-full min-h-[42px] px-3 rounded-xl text-sm font-mono text-center" />
            </label>
            <label class="space-y-1">
              <span class="block text-[11px] text-muted">Minutes</span>
              <input id="complete-minutes" type="number" min="0" max="59" step="1" value="${m}" class="app-input w-full min-h-[42px] px-3 rounded-xl text-sm font-mono text-center" />
            </label>
          </div>
          <div class="flex flex-wrap items-center gap-1.5">
            <button type="button" onclick="nudgeCompleteTime(-15)" class="px-2 py-1 rounded-lg app-subtle text-[11px] font-mono font-semibold text-secondary hover:text-primary">-15m</button>
            <button type="button" onclick="nudgeCompleteTime(-5)" class="px-2 py-1 rounded-lg app-subtle text-[11px] font-mono font-semibold text-secondary hover:text-primary">-5m</button>
            <button type="button" onclick="nudgeCompleteTime(5)" class="px-2 py-1 rounded-lg app-subtle text-[11px] font-mono font-semibold text-secondary hover:text-primary">+5m</button>
            <button type="button" onclick="nudgeCompleteTime(15)" class="px-2 py-1 rounded-lg app-subtle text-[11px] font-mono font-semibold text-secondary hover:text-primary">+15m</button>
            <button type="button" onclick="nudgeCompleteTime(30)" class="px-2 py-1 rounded-lg app-subtle text-[11px] font-mono font-semibold text-secondary hover:text-primary">+30m</button>
          </div>
          <div class="flex flex-wrap items-center gap-1.5">${presets}</div>
        </div>
        <div class="space-y-1.5">
          <div class="flex items-center justify-between gap-2 text-xs">
            <span class="font-medium text-muted">Log under</span>
            <span class="text-[11px] font-mono text-muted">${esc(formatShortDate(defaultDate))}</span>
          </div>
          <div class="flex flex-wrap gap-1.5">${catBtns}</div>
        </div>
        ${existingLogMin > 0 ? `<div class="text-[11px] text-amber-500 font-medium">Already logged ${fmtMin(existingLogMin)} on this task. Add extra time above or skip logging.</div>` : ''}
        ${leftMin <= 0 ? `<div class="text-[11px] text-rose-500 font-medium">24h is already full for ${esc(formatShortDate(defaultDate))}. You can still mark this task done.</div>` : ''}
        <div class="space-y-2 pt-1">
          <button type="submit" class="w-full min-h-[44px] rounded-xl text-sm font-medium text-white" style="background: linear-gradient(135deg, #10b981, #0ea5e9);">${leftMin > 0 ? 'Complete & Log' : 'Mark Done'}</button>
          <button type="button" onclick="finishTaskCompletion('${task.id}', 0, '${completeModalCatId}', '${defaultDate}')" class="w-full min-h-[38px] rounded-xl app-subtle text-xs font-semibold text-secondary hover:text-primary">Done without logging</button>
        </div>
      </form>
    `);
  }

  function pickCompleteCat(catId) {
    completeModalCatId = catId;
    document.querySelectorAll('.complete-cat-btn').forEach((btn) => {
      const id = btn.getAttribute('data-ccat');
      const c = getCat(id);
      const on = id === completeModalCatId;
      btn.className = `complete-cat-btn min-h-[34px] px-2.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-colors ${on ? 'text-white' : 'app-subtle text-secondary hover:text-primary'}`;
      btn.style.background = on ? c.color : '';
      const dot = btn.querySelector('span');
      if (dot) dot.style.background = on ? '#ffffff' : c.color;
    });
    AudioFX.click();
  }

  function setCompleteTime(mins) {
    const left = remainingMinutesForDate(completeModalDateKey || getTodayKey(0));
    const v = Math.max(0, Math.min(mins, left));
    const hEl = document.getElementById('complete-hours');
    const mEl = document.getElementById('complete-minutes');
    if (hEl) hEl.value = Math.floor(v / 60);
    if (mEl) mEl.value = v % 60;
    AudioFX.click();
  }

  function nudgeCompleteTime(delta) {
    const hEl = document.getElementById('complete-hours');
    const mEl = document.getElementById('complete-minutes');
    const cur = (parseInt(hEl?.value, 10) || 0) * 60 + (parseInt(mEl?.value, 10) || 0);
    const left = remainingMinutesForDate(completeModalDateKey || getTodayKey(0));
    const next = Math.max(0, Math.min(cur + delta, left));
    if (hEl) hEl.value = Math.floor(next / 60);
    if (mEl) mEl.value = next % 60;
    AudioFX.click();
  }

  function handleCompleteTaskSubmit(e, taskId) {
    e.preventDefault();
    const h = Math.max(0, Math.min(24, parseInt(document.getElementById('complete-hours').value, 10) || 0));
    const m = Math.max(0, Math.min(59, parseInt(document.getElementById('complete-minutes').value, 10) || 0));
    const total = h * 60 + m;
    const dateKey = completeModalDateKey || getTodayKey(0);
    const left = remainingMinutesForDate(dateKey);
    if (total > left && left > 0) {
      AudioFX.warn();
      showToast(`Only ${fmtMin(left)} left in ${formatShortDate(dateKey)}'s 24h`, '', null, 2800);
      return;
    }
    finishTaskCompletion(taskId, total, completeModalCatId, dateKey);
  }

  function finishTaskCompletion(taskId, loggedMins, catId, dateKey) {
    const task = state.tasks.find((t) => t.id === taskId);
    if (!task) return;
    closeModal();
    const today = getTodayKey(0);
    const targetDate = dateKey && dateKey <= today ? dateKey : today;
    task.completed = true;
    task.completedAt = Date.now();

    let addedMin = 0;
    if (loggedMins > 0) {
      const left = remainingMinutesForDate(targetDate);
      const mins = Math.min(Math.round(loggedMins), left);
      if (mins > 0) {
        const useCat = getCat(catId || task.categoryId);
        const entry = {
          id: uid('log'),
          date: targetDate,
          categoryId: useCat.id,
          minutes: mins,
          taskId: task.id,
          autoFromTask: true,
          createdAt: Date.now()
        };
        state.logs.unshift(entry);
        state.lastLogId = entry.id;
        task.loggedMinutes = (task.loggedMinutes || 0) + mins;
        addedMin = mins;
      }
    }

    touchStreak();
    const unlockedBuckets = checkBucketsUnlockForTask(task);
    const todayTasks = state.tasks.filter((t) => t.date === today);
    const requiredToday = todayTasks.filter((t) => t.priority !== 'optional');
    const clearKey = `${today}_clear`;
    const allCleared = task.date === today && requiredToday.length > 0 && requiredToday.every((t) => t.completed) && !state.milestonesClaimed[clearKey];

    saveState();

    if (unlockedBuckets.length) {
      renderAll();
      showBreakCelebration(unlockedBuckets[0], unlockedBuckets.slice(1));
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
            <p class="text-sm text-secondary mt-1">Every core task on today's agenda is finished.${addedMin > 0 ? ` Logged ${fmtMin(addedMin)}.` : ''}</p>
          </div>
          <button type="button" onclick="closeModal()" class="w-full min-h-[46px] rounded-xl text-sm font-medium text-white" style="background: linear-gradient(135deg, #10b981, #0ea5e9);">Awesome</button>
        </div>
      `, 'celebrate');
      return;
    }

    const catColor = getCat(catId || task.categoryId).color;
    const doneToday = todayTasks.filter((t) => t.completed).length;
    AudioFX.dopamine();
    Haptics.celebrate();
    BurstFX.fire(105, catColor);
    const noteParts = [];
    if (addedMin > 0) noteParts.push(`Logged ${fmtMin(addedMin)}`);
    getTaskBucketIds(task).forEach((bId) => {
      const bk = state.buckets.find((x) => x.id === bId && !x.claimed);
      if (bk) {
        const members = state.tasks.filter((x) => taskInBucket(x, bk.id));
        const done = members.filter((x) => x.completed).length;
        const left = members.length - done;
        if (left > 0) noteParts.push(`${bk.name}: ${done}/${members.length}`);
      }
    });
    showDopaminePop(task.title, doneToday, Math.max(doneToday, todayTasks.length), catColor, noteParts.join(' · '));
    renderAll();
  }

  function toggleStep(taskId, stepId) {
    const task = state.tasks.find((t) => t.id === taskId);
    if (!task) return;
    const step = (task.steps || []).find((s) => s.id === stepId);
    if (!step) return;

    if (!step.done) {
      openStepCompleteModal(taskId, stepId);
      return;
    }

    step.done = false;
    const wasParentDone = Boolean(task.completed);
    if (task.completed) {
      task.completed = false;
      task.completedAt = null;
    }
    // Reverse any log entry linked to this substep
    let reversedMin = 0;
    const logIdx = state.logs.findIndex((l) => (step.logId && l.id === step.logId) || (l.autoFromStep && l.taskId === taskId && l.stepId === stepId));
    if (logIdx !== -1) {
      const rem = state.logs.splice(logIdx, 1)[0];
      reversedMin = rem.minutes || 0;
      if (state.lastLogId === rem.id) state.lastLogId = null;
      task.loggedMinutes = Math.max(0, (task.loggedMinutes || 0) - reversedMin);
    }
    step.loggedMinutes = 0;
    step.logId = '';
    AudioFX.click();
    saveState();
    renderAll();
    if (wasParentDone && reversedMin > 0) showToast(`Step & task unchecked · removed ${fmtMin(reversedMin)}`, '', null, 2400);
    else if (wasParentDone) showToast('Step & task unchecked', '', null, 2000);
    else if (reversedMin > 0) showToast(`Removed ${fmtMin(reversedMin)} step log`, '', null, 2000);
  }

  function openStepCompleteModal(taskId, stepId) {
    const task = state.tasks.find((t) => t.id === taskId);
    const step = task ? (task.steps || []).find((s) => s.id === stepId) : null;
    if (!task || !step) return;
    const today = getTodayKey(0);
    const leftMin = remainingMinutesForDate(today);
    stepModalCatId = task.categoryId || state.categories[0].id;
    const defaultMin = leftMin > 0 ? Math.min(15, leftMin) : 0;
    const h = Math.floor(defaultMin / 60);
    const m = defaultMin % 60;
    const presets = [5, 10, 15, 25, 30, 45, 60].map((val) => {
      const lbl = val >= 60 ? `${val / 60}h` : `${val}m`;
      return `<button type="button" onclick="setStepTime(${val}, ${leftMin})" class="px-2.5 py-1 rounded-lg app-subtle text-[11px] font-mono font-semibold text-secondary hover:text-primary">${lbl}</button>`;
    }).join('');
    const catBtns = state.categories.map((c) => {
      const on = c.id === stepModalCatId;
      return `<button type="button" data-scat="${esc(c.id)}" onclick="pickStepCat(this.dataset.scat)" class="step-cat-btn min-h-[32px] px-2.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-colors ${on ? 'text-white' : 'app-subtle text-secondary hover:text-primary'}" style="${on ? `background:${c.color};` : ''}"><span class="w-2 h-2 rounded-full shrink-0" style="background:${on ? '#ffffff' : c.color}"></span><span class="truncate">${esc(c.name)}</span></button>`;
    }).join('');

    AudioFX.click();
    openModal(`
      <form onsubmit="handleStepCompleteSubmit(event, '${task.id}', '${step.id}')" class="space-y-4">
        <div class="pr-8">
          <h3 class="text-base font-bold leading-snug">Log step: ${esc(step.text)}</h3>
        </div>
        <div class="space-y-2">
          <div class="flex items-center justify-between gap-2 text-xs">
            <span class="font-medium text-muted">Actual time taken</span>
            <span class="font-mono tabular-nums text-muted">${fmtMin(leftMin)} left today</span>
          </div>
          <div class="grid grid-cols-2 gap-3">
            <label class="space-y-1">
              <span class="block text-[11px] text-muted">Hours</span>
              <input id="step-hours" type="number" min="0" max="24" step="1" value="${h}" class="app-input w-full min-h-[42px] px-3 rounded-xl text-sm font-mono text-center" />
            </label>
            <label class="space-y-1">
              <span class="block text-[11px] text-muted">Minutes</span>
              <input id="step-minutes" type="number" min="0" max="59" step="1" value="${m}" class="app-input w-full min-h-[42px] px-3 rounded-xl text-sm font-mono text-center" />
            </label>
          </div>
          <div class="flex flex-wrap items-center gap-1.5">
            ${[-5, 5, 15].map((d) => `<button type="button" onclick="nudgeStepTime(${d}, ${leftMin})" class="px-2 py-1 rounded-lg app-subtle text-[11px] font-mono font-semibold text-secondary hover:text-primary">${d > 0 ? `+${d}m` : `${d}m`}</button>`).join('')}
          </div>
          <div class="flex flex-wrap items-center gap-1.5">${presets}</div>
        </div>
        <div class="space-y-1.5">
          <div class="text-xs font-medium text-muted">Category</div>
          <div class="flex flex-wrap gap-1.5">${catBtns}</div>
        </div>
        ${leftMin <= 0 ? `<div class="text-[11px] text-amber-500 font-medium">24h is already full today. You can still check this step off.</div>` : ''}
        <div class="space-y-2 pt-1">
          <button type="submit" class="w-full min-h-[42px] rounded-xl text-sm font-medium text-white" style="background: linear-gradient(135deg, #10b981, #0ea5e9);">${leftMin > 0 ? 'Complete & Log' : 'Check Step Off'}</button>
          <button type="button" onclick="finishStepCompletion('${task.id}', '${step.id}', 0, '${stepModalCatId}')" class="w-full min-h-[38px] rounded-xl app-subtle text-xs font-semibold text-secondary hover:text-primary">Done without logging</button>
        </div>
      </form>
    `);
    // Sync checkbox back to unchecked in case user dismisses the modal without saving
    renderAll();
  }

  function pickStepCat(catId) {
    stepModalCatId = catId;
    document.querySelectorAll('.step-cat-btn').forEach((btn) => {
      const id = btn.getAttribute('data-scat');
      const c = getCat(id);
      const on = id === stepModalCatId;
      btn.className = `step-cat-btn min-h-[32px] px-2.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-colors ${on ? 'text-white' : 'app-subtle text-secondary hover:text-primary'}`;
      btn.style.background = on ? c.color : '';
      const dot = btn.querySelector('span');
      if (dot) dot.style.background = on ? '#ffffff' : c.color;
    });
    AudioFX.click();
  }

  function setStepTime(mins, leftMin) {
    const v = Math.max(0, Math.min(mins, leftMin));
    const hEl = document.getElementById('step-hours');
    const mEl = document.getElementById('step-minutes');
    if (hEl) hEl.value = Math.floor(v / 60);
    if (mEl) mEl.value = v % 60;
    AudioFX.click();
  }

  function nudgeStepTime(delta, leftMin) {
    const hEl = document.getElementById('step-hours');
    const mEl = document.getElementById('step-minutes');
    const cur = (parseInt(hEl?.value, 10) || 0) * 60 + (parseInt(mEl?.value, 10) || 0);
    const v = Math.max(0, Math.min(cur + delta, leftMin));
    if (hEl) hEl.value = Math.floor(v / 60);
    if (mEl) mEl.value = v % 60;
    AudioFX.click();
  }

  function handleStepCompleteSubmit(e, taskId, stepId) {
    e.preventDefault();
    const h = Math.max(0, Math.min(24, parseInt(document.getElementById('step-hours')?.value, 10) || 0));
    const m = Math.max(0, Math.min(59, parseInt(document.getElementById('step-minutes')?.value, 10) || 0));
    finishStepCompletion(taskId, stepId, h * 60 + m, stepModalCatId);
  }

  function finishStepCompletion(taskId, stepId, mins, catId) {
    const task = state.tasks.find((t) => t.id === taskId);
    const step = task ? (task.steps || []).find((s) => s.id === stepId) : null;
    if (!task || !step) return;
    closeModal();
    step.done = true;
    const today = getTodayKey(0);
    const chosenCat = catId || task.categoryId || state.categories[0].id;
    let logged = 0;
    if (mins > 0 && remainingMinutesForDate(today) > 0) {
      const entry = recordLog(chosenCat, mins, task.id, false, today, {
        note: step.text,
        stepId: step.id,
        autoFromStep: true,
        silentToast: true
      });
      if (entry) {
        logged = entry.minutes;
        step.loggedMinutes = logged;
        step.logId = entry.id;
      }
    }
    AudioFX.check();
    const allStepsDone = Array.isArray(task.steps) && task.steps.length > 0 && task.steps.every((s) => s.done);
    if (allStepsDone && !task.completed) {
      task.completed = true;
      task.completedAt = Date.now();
      touchStreak();
      const unlockedBuckets = checkBucketsUnlockForTask(task);
      const todayTasks = state.tasks.filter((t) => t.date === today);
      const requiredToday = todayTasks.filter((t) => t.priority !== 'optional');
      const clearKey = `${today}_clear`;
      const allCleared = task.date === today && requiredToday.length > 0 && requiredToday.every((t) => t.completed) && !state.milestonesClaimed[clearKey];
      saveState();

      if (unlockedBuckets.length) {
        renderAll();
        showBreakCelebration(unlockedBuckets[0], unlockedBuckets.slice(1));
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
              <p class="text-sm text-secondary mt-1">Every core task on today's agenda is finished.${logged > 0 ? ` Logged ${fmtMin(logged)}.` : ''}</p>
            </div>
            <button type="button" onclick="closeModal()" class="w-full min-h-[46px] rounded-xl text-sm font-medium text-white" style="background: linear-gradient(135deg, #10b981, #0ea5e9);">Awesome</button>
          </div>
        `, 'celebrate');
        return;
      }
      const catColor = getCat(chosenCat).color;
      const doneToday = todayTasks.filter((t) => t.completed).length;
      AudioFX.dopamine();
      Haptics.celebrate();
      BurstFX.fire(105, catColor);
      showDopaminePop(task.title, doneToday, Math.max(doneToday, todayTasks.length), catColor, logged > 0 ? `All steps done · Logged ${fmtMin(logged)}` : 'All steps done');
      renderAll();
      return;
    }

    BurstFX.fire(34, getCat(chosenCat).color);
    saveState();
    renderAll();
    showToast(
      logged > 0 ? `Step done · +${fmtMin(logged)} logged` : 'Step checked off',
      '',
      null,
      2400,
      'success'
    );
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

  function recordTaskMovedFrom(t, oldDate, newDate) {
    if (!t || !oldDate || !newDate || oldDate === newDate || t.completed) return;
    if (!Array.isArray(t.movedFromDates)) t.movedFromDates = [];
    if (!t.movedFromDates.includes(oldDate)) t.movedFromDates.push(oldDate);
    t.movedFromDates = t.movedFromDates.filter((d) => d !== newDate);
  }

  function taskAssignedOnDate(t, dateKey) {
    return t.date === dateKey || (Array.isArray(t.movedFromDates) && t.movedFromDates.includes(dateKey));
  }

  function taskAssignedInScope(t, inScopeFn) {
    if (inScopeFn(t.date)) return true;
    return Array.isArray(t.movedFromDates) && t.movedFromDates.some((d) => inScopeFn(d));
  }

  function taskDoneOnDate(t, dateKey) {
    return t.date === dateKey && Boolean(t.completed);
  }

  function taskDoneInScope(t, inScopeFn) {
    return inScopeFn(t.date) && Boolean(t.completed);
  }

  function moveTaskToToday(taskId) {
    const t = state.tasks.find((x) => x.id === taskId);
    if (!t) return;
    const today = getTodayKey(0);
    recordTaskMovedFrom(t, t.date, today);
    t.date = today;
    saveState();
    AudioFX.click();
    renderAll();
    showToast('Moved to My Day', '', null, 2000);
  }

  function moveAllOverdueToToday() {
    const today = getTodayKey(0);
    let moved = 0;
    state.tasks.forEach((t) => {
      if (t.date < today && !t.completed) {
        recordTaskMovedFrom(t, t.date, today);
        t.date = today;
        moved += 1;
      }
    });
    if (!moved) return;
    saveState();
    AudioFX.click();
    renderAll();
    showToast(`Moved ${moved} task${moved === 1 ? '' : 's'} to today`, '', null, 2200);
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
      showSlackingPopup('Stopped Early', 'Restart with 5 quiet minutes · keep the streak alive.');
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

  function remainingMinutesForDate(dateKey, excludeLogId = '') {
    const used = state.logs
      .filter((l) => l.date === dateKey && l.id !== excludeLogId)
      .reduce((s, l) => s + l.minutes, 0);
    return Math.max(0, 1440 - used);
  }

  function openLogTimeModal(defaultMins = 30, preCatId = '', dateKeyOverride = '') {
    const today = getTodayKey(0);
    const yesterday = getTodayKey(-1);
    const pickedDate = (dateKeyOverride && dateKeyOverride <= today) ? dateKeyOverride : today;
    logModalDateKey = pickedDate;
    const leftMin = remainingMinutesForDate(pickedDate);
    AudioFX.click();
    const initialCat = (preCatId && state.categories.some((c) => c.id === preCatId))
      ? preCatId
      : (state.recentCategoryIds.find((id) => state.categories.some((c) => c.id === id)) || state.categories[0].id);
    logModalCatId = initialCat;
    const clampedDefault = leftMin > 0 ? Math.min(defaultMins, leftMin) : 0;
    const h = Math.floor(clampedDefault / 60);
    const m = clampedDefault % 60;
    const catBtns = state.categories.map((c) => `
      <button type="button" data-log-cat="${c.id}" onclick="pickLogCat('${c.id}')" class="log-cat-btn min-h-[36px] px-3 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-colors ${c.id === logModalCatId ? 'text-white' : 'app-subtle text-secondary hover:text-primary'}" style="${c.id === logModalCatId ? `background:${c.color};` : ''}">
        <span class="w-2 h-2 rounded-full shrink-0" style="background:${c.id === logModalCatId ? '#ffffff' : c.color}"></span>
        <span class="truncate">${esc(c.name)}</span>
      </button>
    `).join('');

    openModal(`
      <form onsubmit="handleLogTimeSubmit(event)" class="space-y-4">
        <div class="flex items-center justify-between gap-3 pr-12">
          <h3 class="text-lg font-bold">Log Time</h3>
          <span id="log-modal-left" class="text-xs font-mono tabular-nums text-muted whitespace-nowrap">${fmtMin(leftMin)} left</span>
        </div>
        <div class="space-y-1.5">
          <div class="flex items-center justify-between gap-2">
            <span class="text-xs font-medium text-muted">Day</span>
            <button type="button" id="log-fill-rem-btn" onclick="fillLogRemaining()" class="${leftMin > 0 && leftMin < 1440 ? '' : 'hidden '}text-[11px] font-semibold text-accent hover:underline whitespace-nowrap">Fill remaining (${fmtMin(leftMin)})</button>
          </div>
          <div class="flex flex-wrap items-center gap-1.5">
            <button type="button" id="log-day-today" onclick="setLogModalDate('${today}')" class="px-3 py-1.5 rounded-lg text-xs font-semibold ${pickedDate === today ? 'seg-active' : 'app-subtle text-secondary hover:text-primary'}">Today</button>
            <button type="button" id="log-day-yest" onclick="setLogModalDate('${yesterday}')" class="px-3 py-1.5 rounded-lg text-xs font-semibold ${pickedDate === yesterday ? 'seg-active' : 'app-subtle text-secondary hover:text-primary'}">Yesterday</button>
            <input id="log-date-input" type="date" max="${today}" value="${esc(pickedDate)}" onchange="setLogModalDate(this.value)" aria-label="Log date" class="app-input flex-1 min-w-[130px] min-h-[34px] px-2.5 rounded-lg text-xs font-mono" />
          </div>
        </div>
        <div class="space-y-1.5">
          <div class="text-xs font-medium text-muted">Category</div>
          <div class="flex flex-wrap gap-1.5" id="log-cat-picker">${catBtns}</div>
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
        <div class="space-y-1">
          <label for="log-note" class="block text-xs font-medium text-muted">Note (optional)</label>
          <input id="log-note" type="text" maxlength="80" placeholder="What did you work on?" class="app-input w-full min-h-[40px] px-3 rounded-xl text-xs" />
        </div>
        ${tagPickerHtml('log-tags', [])}
        <div id="log-full-warn" class="${leftMin > 0 ? 'hidden ' : ''}text-xs text-amber-500 font-medium">24h is already full for this day. Pick another day or edit existing logs.</div>
        <button id="log-save-btn" type="submit" ${leftMin <= 0 ? 'disabled ' : ''}class="w-full min-h-[44px] rounded-xl text-sm font-medium text-white disabled:opacity-40" style="background: linear-gradient(135deg, var(--accent), var(--accent-2));">Save Log</button>
      </form>
    `);
  }

  function setLogModalDate(dk) {
    const today = getTodayKey(0);
    const yesterday = getTodayKey(-1);
    const clean = (dk && dk <= today) ? dk : today;
    logModalDateKey = clean;
    const leftMin = remainingMinutesForDate(clean);

    const tBtn = document.getElementById('log-day-today');
    const yBtn = document.getElementById('log-day-yest');
    const inp = document.getElementById('log-date-input');
    const leftEl = document.getElementById('log-modal-left');
    const fillBtn = document.getElementById('log-fill-rem-btn');
    const warnEl = document.getElementById('log-full-warn');
    const saveBtn = document.getElementById('log-save-btn');
    if (tBtn) tBtn.className = `px-3 py-1.5 rounded-lg text-xs font-semibold ${clean === today ? 'seg-active' : 'app-subtle text-secondary hover:text-primary'}`;
    if (yBtn) yBtn.className = `px-3 py-1.5 rounded-lg text-xs font-semibold ${clean === yesterday ? 'seg-active' : 'app-subtle text-secondary hover:text-primary'}`;
    if (inp) inp.value = clean;
    if (leftEl) leftEl.textContent = `${fmtMin(leftMin)} left`;
    if (fillBtn) {
      fillBtn.textContent = `Fill remaining (${fmtMin(leftMin)})`;
      fillBtn.classList.toggle('hidden', !(leftMin > 0 && leftMin < 1440));
    }
    if (warnEl) warnEl.classList.toggle('hidden', leftMin > 0);
    if (saveBtn) saveBtn.disabled = leftMin <= 0;

    // Clamp current input value to the newly picked day's remaining cap
    const hEl = document.getElementById('log-hours');
    const mEl = document.getElementById('log-minutes');
    if (hEl && mEl) {
      const cur = (parseInt(hEl.value, 10) || 0) * 60 + (parseInt(mEl.value, 10) || 0);
      const next = leftMin > 0 ? (cur > 0 ? Math.min(cur, leftMin) : Math.min(60, leftMin)) : 0;
      hEl.value = Math.floor(next / 60);
      mEl.value = next % 60;
    }
    AudioFX.click();
  }

  function fillLogRemaining() {
    const leftMin = remainingMinutesForDate(logModalDateKey || getTodayKey(0));
    if (leftMin <= 0) return;
    const hEl = document.getElementById('log-hours');
    const mEl = document.getElementById('log-minutes');
    if (hEl) hEl.value = Math.floor(leftMin / 60);
    if (mEl) mEl.value = leftMin % 60;
    AudioFX.click();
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
    AudioFX.click();
  }

  function handleLogTimeSubmit(e) {
    e.preventDefault();
    const h = Math.max(0, Math.min(24, parseInt(document.getElementById('log-hours').value, 10) || 0));
    const m = Math.max(0, Math.min(59, parseInt(document.getElementById('log-minutes').value, 10) || 0));
    const note = (document.getElementById('log-note')?.value || '').trim();
    const tags = parseTagsInput(document.getElementById('log-tags')?.value || '');
    const total = h * 60 + m;
    if (total <= 0) return;
    const targetDate = logModalDateKey || getTodayKey(0);
    const left = remainingMinutesForDate(targetDate);
    if (total > left) {
      AudioFX.warn();
      showToast(`Only ${fmtMin(left)} left in ${formatShortDate(targetDate)}'s 24h`, '', null, 2800);
      return;
    }
    touchRecentCategory(logModalCatId);
    closeModal();
    if (targetDate === getTodayKey(-1)) logViewMode = 'yesterday';
    else if (targetDate === getTodayKey(0)) logViewMode = 'today';
    const extra = {};
    if (note) extra.note = note;
    if (tags.length) extra.tags = tags;
    recordLog(logModalCatId, total, '', false, targetDate, extra);
  }

  function openCustomBalanceModal(catId) {
    openLogTimeModal(catId === 'sleep' ? 450 : 60, catId);
  }

  function handleCustomBalanceLog(e, catId) {
    e.preventDefault();
    handleLogTimeSubmit(e);
  }

  function recordLog(categoryId, minutes, taskId = '', natural = false, dateKeyOverride = '', extra = {}) {
    const today = getTodayKey(0);
    const targetDate = (dateKeyOverride && dateKeyOverride <= today) ? dateKeyOverride : today;
    const left = remainingMinutesForDate(targetDate);
    const clamped = Math.min(Math.max(1, Math.round(minutes)), left);
    if (clamped <= 0) {
      AudioFX.warn();
      showToast(`24h already logged for ${formatShortDate(targetDate)}`, '', null, 2500);
      return null;
    }
    const cat = getCat(categoryId);
    const task = taskId ? state.tasks.find((t) => t.id === taskId) : null;
    const entry = {
      id: uid('log'),
      date: targetDate,
      categoryId: cat.id,
      minutes: clamped,
      taskId: task ? task.id : '',
      createdAt: Date.now()
    };
    if (extra && extra.note) entry.note = String(extra.note).trim();
    if (extra && extra.stepId) entry.stepId = String(extra.stepId);
    if (extra && extra.autoFromStep) entry.autoFromStep = true;
    if (extra && extra.breakLabel) entry.breakLabel = String(extra.breakLabel);
    if (extra && Array.isArray(extra.tags) && extra.tags.length) {
      entry.tags = extra.tags;
      extra.tags.forEach((tg) => ensureTagDefExists(tg));
    }

    state.logs.unshift(entry);
    state.lastLogId = entry.id;
    state.lastHourlyReminderAt = Date.now();
    if (task) task.loggedMinutes = (task.loggedMinutes || 0) + entry.minutes;

    if (cat.type === 'focus' && targetDate === today) touchStreak();

    saveState();
    renderAll();

    if (extra && extra.silentToast) return entry;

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
          <button type="button" onclick="closeModal()" class="w-full min-h-[44px] rounded-xl text-sm font-medium text-white" style="background: linear-gradient(135deg, var(--accent), var(--accent-2));">Nice</button>
        </div>
      `, 'log');
      return;
    }

    AudioFX.complete();
    Haptics.tap();
    BurstFX.fire(46, cat.color);
    const dateSuffix = targetDate !== today ? ` (${formatShortDate(targetDate)})` : '';
    showToast(`Logged +${fmtMin(entry.minutes)} · ${cat.name}${dateSuffix}`, 'Undo', undoLastLog, 4500);
    if (entry.tags && entry.tags.length && maybeShowTagDemoteModal(entry.tags, entry.date)) return entry;
    if (targetDate === today && maybeDailyLimitPopup(cat.id)) return entry;
    maybeLimitPopup(cat.id);
    return entry;
  }

  function revertTaskForDeletedLog(rem) {
    if (!rem || !rem.taskId) return false;
    const t = state.tasks.find((x) => x.id === rem.taskId) || state.archivedTasks.find((x) => x.id === rem.taskId);
    if (!t) return false;
    t.loggedMinutes = Math.max(0, (t.loggedMinutes || 0) - (rem.minutes || 0));
    let reopened = false;
    if (rem.stepId) {
      const s = (t.steps || []).find((x) => x.id === rem.stepId);
      if (s && (!s.logId || s.logId === rem.id)) {
        s.loggedMinutes = 0;
        s.logId = '';
        if (rem.autoFromStep && s.done) s.done = false;
      }
    }
    if (t.completed) {
      t.completed = false;
      t.completedAt = null;
      reopened = true;
    }
    return reopened;
  }

  function undoLastLog() {
    if (!state.lastLogId) return;
    const idx = state.logs.findIndex((l) => l.id === state.lastLogId);
    if (idx === -1) return;
    const rem = state.logs.splice(idx, 1)[0];
    const reopened = revertTaskForDeletedLog(rem);
    state.lastLogId = null;
    saveState();
    AudioFX.click();
    renderAll();
    if (reopened) showToast('Task unchecked', '', null, 2000);
  }

  function deleteLog(id) {
    const idx = state.logs.findIndex((l) => l.id === id);
    if (idx === -1) return;
    const rem = state.logs.splice(idx, 1)[0];
    const reopened = revertTaskForDeletedLog(rem);
    if (state.lastLogId === id) state.lastLogId = null;
    saveState();
    AudioFX.click();
    renderAll();
    if (reopened) showToast(`Task unchecked · removed ${fmtMin(rem.minutes)}`, '', null, 2200);
    else if (rem.autoFromStep && rem.stepId) showToast(`Step unchecked · removed ${fmtMin(rem.minutes)}`, '', null, 2200);
  }

  function setLogViewDay(mode) {
    logViewMode = mode === 'yesterday' ? 'yesterday' : 'today';
    AudioFX.click();
    renderDay();
  }

  function moveLog(id, dir) {
    const viewDate = logViewMode === 'yesterday' ? getTodayKey(-1) : getTodayKey(0);
    const dayIndices = [];
    state.logs.forEach((l, idx) => {
      if (l.date === viewDate) dayIndices.push(idx);
    });
    const pos = dayIndices.findIndex((idx) => state.logs[idx].id === id);
    const targetPos = pos + dir;
    if (pos === -1 || targetPos < 0 || targetPos >= dayIndices.length) return;
    const a = dayIndices[pos];
    const b = dayIndices[targetPos];
    const tmp = state.logs[a];
    state.logs[a] = state.logs[b];
    state.logs[b] = tmp;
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
  function toggleStatsAll(v) {
    state.statsIncludeBalance = Boolean(v);
    state.statsFocusOnly = !state.statsIncludeBalance;
    saveState();
    renderStats();
  }
  function toggleStatsFocusOnly(v) {
    state.statsFocusOnly = Boolean(v);
    state.statsIncludeBalance = !state.statsFocusOnly;
    saveState();
    AudioFX.click();
    renderStats();
  }
  function setHeatmapFilter(f) { AudioFX.click(); state.heatmapFilter = f || 'focus'; saveState(); renderStats(); }
  function setRewardFilter(f) { state.rewardFilter = f; saveState(); renderRewards(); }
  function toggleChartCat(catId) {
    state.chartCatFilter = state.chartCatFilter === catId ? 'all' : catId;
    saveState();
    AudioFX.click();
    renderStats();
  }

  const STATS_SECTIONS = [
    { key: 'kpis', id: 'stats-sec-kpis', label: 'Summary KPIs', ongoing: false },
    { key: 'timeLogged', id: 'stats-sec-timeLogged', label: 'Time Logged Chart', ongoing: false },
    { key: 'timeSplit', id: 'stats-sec-timeSplit', label: 'Time Split Treemap', ongoing: false },
    { key: 'heatmap', id: 'stats-sec-heatmap', label: '28-Day Consistency', ongoing: true },
    { key: 'tasksVsAssigned', id: 'stats-sec-tasksVsAssigned', label: 'Tasks vs Assigned', ongoing: true },
    { key: 'trackedTrends', id: 'stats-sec-trackedTrends', label: 'Tracked Trends', ongoing: true },
    { key: 'categoryBreakdown', id: 'stats-sec-categoryBreakdown', label: 'Category Breakdown', ongoing: true }
  ];

  function openStatsCustomizeModal() {
    AudioFX.click();
    if (!state.hiddenStats || typeof state.hiddenStats !== 'object') state.hiddenStats = {};
    const rows = STATS_SECTIONS.map((s) => {
      const visible = !state.hiddenStats[s.key];
      return `
        <div class="py-2.5 flex items-center justify-between gap-3">
          <span class="text-sm font-medium text-primary">${esc(s.label)}</span>
          <button type="button" onclick="toggleStatSection('${s.key}')" aria-label="Toggle ${esc(s.label)}" class="w-11 h-6 rounded-full p-0.5 transition-colors shrink-0 ${visible ? 'bg-emerald-500' : 'bg-slate-400'}">
            <div class="w-5 h-5 rounded-full bg-white transition-transform ${visible ? 'translate-x-5' : ''}"></div>
          </button>
        </div>
      `;
    }).join('');
    const anyHidden = STATS_SECTIONS.some((s) => state.hiddenStats[s.key]);
    openModal(`
      <div class="space-y-4">
        <div class="pr-8">
          <h3 class="text-lg font-bold">Customize Stats</h3>
          <p class="text-[11px] text-muted mt-0.5">Choose which stats sections appear on this page</p>
        </div>
        <div class="divide-y app-divider">${rows}</div>
        <div class="flex items-center justify-between gap-2 pt-1">
          ${anyHidden ? `<button type="button" onclick="showAllStatSections()" class="text-xs font-semibold text-accent hover:underline">Show all</button>` : '<span></span>'}
          <button type="button" onclick="closeModal()" class="min-h-[38px] px-4 rounded-xl text-xs font-semibold text-white" style="background: linear-gradient(135deg, var(--accent), var(--accent-2));">Done</button>
        </div>
      </div>
    `);
  }

  function toggleStatSection(key) {
    if (!state.hiddenStats || typeof state.hiddenStats !== 'object') state.hiddenStats = {};
    if (state.hiddenStats[key]) delete state.hiddenStats[key];
    else state.hiddenStats[key] = true;
    saveState();
    AudioFX.click();
    renderStats();
    openStatsCustomizeModal();
  }

  function showAllStatSections() {
    state.hiddenStats = {};
    saveState();
    AudioFX.click();
    renderStats();
    closeModal();
  }

  function openEditLogModal(logId) {
    const l = state.logs.find((x) => x.id === logId);
    if (!l) return;
    editLogCatId = l.categoryId || state.categories[0].id;
    editSplitCatId = state.categories.find((c) => c.id !== editLogCatId)?.id || editLogCatId;
    const h = Math.floor(l.minutes / 60);
    const m = l.minutes % 60;
    const maxForDay = remainingMinutesForDate(l.date, l.id);
    const canSplit = l.minutes >= 2;
    const halfSplit = Math.max(1, Math.floor(l.minutes / 2));
    AudioFX.click();
    const catBtns = state.categories.map((c) => {
      const on = c.id === editLogCatId;
      return `<button type="button" data-elog-cat="${esc(c.id)}" onclick="pickEditLogCat(this.dataset.elogCat)" class="elog-cat-btn min-h-[34px] px-2.5 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-colors ${on ? 'text-white shadow-sm' : 'app-subtle text-secondary hover:text-primary'}" style="${on ? `background:${c.color};` : ''}"><span class="w-2 h-2 rounded-full shrink-0" style="background:${on ? '#ffffff' : c.color}"></span><span>${esc(c.name)}</span></button>`;
    }).join('');
    const splitCatBtns = state.categories.map((c) => {
      const on = c.id === editSplitCatId;
      return `<button type="button" data-slog-cat="${esc(c.id)}" onclick="pickEditSplitCat(this.dataset.slogCat)" class="slog-cat-btn min-h-[30px] px-2 rounded-lg text-[11px] font-semibold flex items-center gap-1 transition-colors ${on ? 'text-white shadow-sm' : 'app-subtle text-secondary hover:text-primary'}" style="${on ? `background:${c.color};` : ''}"><span class="w-2 h-2 rounded-full shrink-0" style="background:${on ? '#ffffff' : c.color}"></span><span>${esc(c.name)}</span></button>`;
    }).join('');
    const presetBtns = [15, 25, 30, 45, 60, 90, 120].map((mins) => {
      const lbl = mins >= 60 ? (mins % 60 === 0 ? `${mins / 60}h` : `${mins / 60}h`) : `${mins}m`;
      return `<button type="button" onclick="setEditLogTime(${mins}, ${maxForDay})" class="px-2.5 py-1 rounded-lg app-subtle text-[11px] font-mono font-semibold text-secondary hover:text-primary">${lbl}</button>`;
    }).join('');
    openModal(`
      <form onsubmit="handleSaveLogEdit(event, '${l.id}')" class="space-y-4">
        <div class="flex items-center justify-between gap-3 pr-12">
          <h3 class="text-lg font-bold">Edit Logged Time</h3>
          <span class="text-xs font-mono tabular-nums text-muted whitespace-nowrap">max ${fmtMin(maxForDay)}</span>
        </div>
        <div class="space-y-1.5">
          <div class="text-xs font-semibold text-muted">Category</div>
          <div class="flex flex-wrap gap-1.5">${catBtns}</div>
        </div>
        <div class="space-y-2">
          <div class="grid grid-cols-2 gap-3">
            <label class="space-y-1">
              <span class="block text-xs text-muted">Hours</span>
              <input id="elog-hours" type="number" min="0" max="24" step="1" value="${h}" class="app-input w-full min-h-[42px] px-3 rounded-xl text-sm font-mono text-center" />
            </label>
            <label class="space-y-1">
              <span class="block text-xs text-muted">Minutes</span>
              <input id="elog-minutes" type="number" min="0" max="59" step="1" value="${m}" class="app-input w-full min-h-[42px] px-3 rounded-xl text-sm font-mono text-center" />
            </label>
          </div>
          <div class="flex flex-wrap items-center gap-1.5">
            ${[-15, -5, 5, 15, 30].map((d) => `<button type="button" onclick="nudgeEditLogTime(${d}, ${maxForDay})" class="px-2 py-1 rounded-lg app-subtle text-[11px] font-mono font-semibold text-secondary hover:text-primary">${d > 0 ? `+${d}m` : `${d}m`}</button>`).join('')}
          </div>
          <div class="flex flex-wrap items-center gap-1.5">${presetBtns}</div>
        </div>
        <label class="block space-y-1">
          <span class="block text-xs font-semibold text-muted">Note (optional)</span>
          <input id="elog-note" type="text" maxlength="80" value="${esc(l.note || '')}" placeholder="What was this time for?" class="app-input w-full min-h-[40px] px-3 rounded-xl text-xs" />
        </label>
        ${tagPickerHtml('elog-tags', Array.isArray(l.tags) ? l.tags : [])}
        ${canSplit ? `
          <div class="border-t app-divider pt-3 space-y-2.5">
            <button type="button" onclick="toggleEditSplitPanel()" class="w-full flex items-center justify-between text-xs font-semibold text-accent hover:opacity-85">
              <span class="inline-flex items-center gap-1.5"><i data-lucide="split" class="w-3.5 h-3.5"></i>Split this log (${fmtMin(l.minutes)})</span>
              <i data-lucide="chevron-down" id="elog-split-chev" class="w-3.5 h-3.5 transition-transform"></i>
            </button>
            <div id="elog-split-panel" class="hidden space-y-2.5 p-3 rounded-xl app-subtle">
              <div class="text-[11px] text-muted">
                <span>Move part of this log into a second entry</span>
              </div>
              <div class="flex flex-wrap items-center gap-2">
                <div class="flex items-center gap-1.5">
                  <input id="elog-split-hours" type="number" min="0" max="${Math.floor((l.minutes - 1) / 60)}" step="1" value="${Math.floor(halfSplit / 60)}" class="app-input w-16 min-h-[36px] px-2 rounded-lg text-xs font-mono text-center" />
                  <span class="text-[11px] text-muted">h</span>
                  <input id="elog-split-mins" type="number" min="0" max="59" step="1" value="${halfSplit % 60}" class="app-input w-16 min-h-[36px] px-2 rounded-lg text-xs font-mono text-center" />
                  <span class="text-[11px] text-muted">m</span>
                </div>
                <div class="flex flex-wrap gap-1 ml-auto">
                  ${[Math.max(1, Math.round(l.minutes * 0.25)), halfSplit].filter((v, i, a) => v >= 1 && v < l.minutes && a.indexOf(v) === i).map((v) => `<button type="button" onclick="setEditSplitMins(${v}, ${l.minutes})" class="px-2 py-1 rounded-md text-[10px] font-mono font-semibold text-secondary hover:text-primary" style="background: var(--bg-surface);">${fmtMin(v)}</button>`).join('')}
                </div>
              </div>
              <div class="flex flex-wrap gap-1">${splitCatBtns}</div>
              <input id="elog-split-note" type="text" maxlength="80" placeholder="Note for split entry (optional)" class="app-input w-full min-h-[36px] px-2.5 rounded-lg text-xs" />
              <button type="button" onclick="handleSplitLog('${l.id}')" class="w-full min-h-[36px] rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold">Split Log</button>
            </div>
          </div>
        ` : ''}
        <div class="flex gap-2">
          <button type="submit" class="flex-1 min-h-[44px] rounded-xl text-sm font-medium text-white" style="background: linear-gradient(135deg, var(--accent), var(--accent-2));">Save</button>
          <button type="button" onclick="closeModal()" class="min-h-[44px] px-4 rounded-xl app-subtle text-xs font-semibold text-secondary">Cancel</button>
        </div>
      </form>
    `);
  }

  function setEditLogTime(mins, maxForDay) {
    const v = Math.max(1, Math.min(mins, maxForDay));
    const hEl = document.getElementById('elog-hours');
    const mEl = document.getElementById('elog-minutes');
    if (hEl) hEl.value = Math.floor(v / 60);
    if (mEl) mEl.value = v % 60;
    AudioFX.click();
  }

  function nudgeEditLogTime(delta, maxForDay) {
    const hEl = document.getElementById('elog-hours');
    const mEl = document.getElementById('elog-minutes');
    const cur = (parseInt(hEl?.value, 10) || 0) * 60 + (parseInt(mEl?.value, 10) || 0);
    const v = Math.max(1, Math.min(cur + delta, maxForDay));
    if (hEl) hEl.value = Math.floor(v / 60);
    if (mEl) mEl.value = v % 60;
    AudioFX.click();
  }

  function toggleEditSplitPanel() {
    const p = document.getElementById('elog-split-panel');
    const chev = document.getElementById('elog-split-chev');
    if (!p) return;
    const isHidden = p.classList.toggle('hidden');
    if (chev) chev.style.transform = isHidden ? '' : 'rotate(180deg)';
    AudioFX.click();
  }

  function pickEditSplitCat(catId) {
    editSplitCatId = catId;
    document.querySelectorAll('.slog-cat-btn').forEach((btn) => {
      const id = btn.getAttribute('data-slog-cat');
      const c = getCat(id);
      const on = id === editSplitCatId;
      btn.className = `slog-cat-btn min-h-[30px] px-2 rounded-lg text-[11px] font-semibold flex items-center gap-1 transition-colors ${on ? 'text-white shadow-sm' : 'app-subtle text-secondary hover:text-primary'}`;
      btn.style.background = on ? c.color : '';
      const dot = btn.querySelector('span');
      if (dot) dot.style.background = on ? '#ffffff' : c.color;
    });
    AudioFX.click();
  }

  function setEditSplitMins(v) {
    const safe = Math.max(1, parseInt(v, 10) || 1);
    const hInp = document.getElementById('elog-split-hours');
    const mInp = document.getElementById('elog-split-mins');
    if (hInp) hInp.value = Math.floor(safe / 60);
    if (mInp) mInp.value = safe % 60;
    AudioFX.click();
  }

  function updateEditSplitPreview() {}

  function handleSplitLog(logId) {
    const idx = state.logs.findIndex((x) => x.id === logId);
    if (idx === -1) return;
    const l = state.logs[idx];
    const h = Math.max(0, parseInt(document.getElementById('elog-split-hours')?.value, 10) || 0);
    const m = Math.max(0, parseInt(document.getElementById('elog-split-mins')?.value, 10) || 0);
    const splitM = h * 60 + m;
    if (splitM <= 0 || splitM >= l.minutes) {
      AudioFX.warn();
      showToast(`Pick between 1m and ${fmtMin(l.minutes - 1)}`, '', null, 2200, 'warn');
      return;
    }
    const splitNote = (document.getElementById('elog-split-note')?.value || '').trim();
    const targetCat = editSplitCatId || l.categoryId;
    const sameCategory = targetCat === l.categoryId;

    l.minutes -= splitM;
    if (l.taskId && !sameCategory) {
      const t = state.tasks.find((x) => x.id === l.taskId) || state.archivedTasks.find((x) => x.id === l.taskId);
      if (t) t.loggedMinutes = Math.max(0, (t.loggedMinutes || 0) - splitM);
    }
    const newEntry = {
      id: uid('log'),
      date: l.date,
      categoryId: targetCat,
      minutes: splitM,
      taskId: sameCategory ? (l.taskId || '') : '',
      createdAt: Date.now()
    };
    if (splitNote) newEntry.note = splitNote;
    state.logs.splice(idx + 1, 0, newEntry);
    touchRecentCategory(targetCat);
    saveState();
    closeModal();
    AudioFX.complete();
    renderAll();
    showToast(`Split into ${fmtMin(l.minutes)} + ${fmtMin(splitM)}`, '', null, 2400, 'success');
  }

  function pickEditLogCat(catId) {
    editLogCatId = catId;
    document.querySelectorAll('.elog-cat-btn').forEach((btn) => {
      const id = btn.getAttribute('data-elog-cat');
      const c = getCat(id);
      const on = id === editLogCatId;
      btn.className = `elog-cat-btn min-h-[34px] px-2.5 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-colors ${on ? 'text-white shadow-sm' : 'app-subtle text-secondary hover:text-primary'}`;
      btn.style.background = on ? c.color : '';
      const dot = btn.querySelector('span');
      if (dot) dot.style.background = on ? '#ffffff' : c.color;
    });
    AudioFX.click();
  }

  function handleSaveLogEdit(e, logId) {
    e.preventDefault();
    const l = state.logs.find((x) => x.id === logId);
    if (!l) return;
    const h = Math.max(0, Math.min(24, parseInt(document.getElementById('elog-hours').value, 10) || 0));
    const m = Math.max(0, Math.min(59, parseInt(document.getElementById('elog-minutes').value, 10) || 0));
    const note = (document.getElementById('elog-note')?.value || '').trim();
    const prevTags = Array.isArray(l.tags) ? l.tags.slice() : [];
    const nextTags = parseTagsInput(document.getElementById('elog-tags')?.value || '');
    const total = h * 60 + m;
    if (total <= 0) return;

    const avail = remainingMinutesForDate(l.date, l.id);
    if (total > avail) {
      AudioFX.warn();
      showToast(`Only ${fmtMin(avail)} left in ${formatShortDate(l.date)}'s 24h`, '', null, 2800, 'warn');
      return;
    }

    if (l.taskId) {
      const oldTask = state.tasks.find((x) => x.id === l.taskId) || state.archivedTasks.find((x) => x.id === l.taskId);
      if (oldTask) oldTask.loggedMinutes = Math.max(0, (oldTask.loggedMinutes || 0) - l.minutes);
    }
    l.categoryId = editLogCatId || l.categoryId;
    l.minutes = total;
    if (note) l.note = note;
    else delete l.note;
    if (nextTags.length) {
      l.tags = nextTags;
      nextTags.forEach((tg) => ensureTagDefExists(tg));
    } else delete l.tags;
    if (l.taskId) {
      const nextTask = state.tasks.find((x) => x.id === l.taskId) || state.archivedTasks.find((x) => x.id === l.taskId);
      if (nextTask) nextTask.loggedMinutes = (nextTask.loggedMinutes || 0) + total;
      if (l.stepId && nextTask) {
        const st = (nextTask.steps || []).find((s) => s.id === l.stepId);
        if (st) st.loggedMinutes = total;
      }
    }

    touchRecentCategory(l.categoryId);
    saveState();
    closeModal();
    AudioFX.click();
    renderAll();
    const prevKeys = new Set(prevTags.map(normalizeTagName));
    const addedTags = nextTags.filter((tg) => !prevKeys.has(normalizeTagName(tg)));
    if (addedTags.length && maybeShowTagDemoteModal(addedTags, l.date)) return;
    showToast('Log updated', '', null, 1800, 'success');
  }

  // ==================== RENDER: MY DAY ====================
  function renderDay() {
    const today = getTodayKey(0);

    // Separate dismissible clean alert cards for daily max, weekly max, and inactive focus categories
    const dailyAlerts = evalDailyLimits(today).filter((r) =>
      r.status === 'exceeded' && !(state.dismissedDailyAlerts && state.dismissedDailyAlerts[`${today}_${r.cat.id}`])
    );
    const maxAlerts = evalLimits().filter((r) =>
      r.status === 'exceeded' && !(state.dismissedMaxAlerts && state.dismissedMaxAlerts[`${today}_${r.cat.id}`])
    );
    const inactiveAlerts = getInactiveFocusAlerts();
    const bannersWrap = document.getElementById('day-limit-banners');
    if (bannersWrap) {
      const dailyHtml = dailyAlerts.map((a) => `
        <div class="limit-alert-card limit-alert-card-danger px-3.5 py-2.5 flex items-center gap-3">
          <span class="w-4 h-4 inline-flex items-center justify-center shrink-0 text-rose-500">
            <i data-lucide="alert-circle" class="w-4 h-4 block"></i>
          </span>
          <div class="min-w-0 flex-1 space-y-0.5">
            <div class="flex items-center justify-between gap-2 min-h-[18px]">
              <button type="button" onclick="openLimitAlertPopup('daily', '${a.cat.id}')" class="min-w-0 flex-1 text-left focus:outline-none">
                <span class="block text-sm font-semibold text-primary truncate leading-none">${esc(a.cat.name)}</span>
              </button>
              <div class="flex items-center gap-1.5 shrink-0">
                <span class="text-[11px] font-mono tabular-nums font-medium text-rose-500 whitespace-nowrap leading-none">${esc(fmtHr(a.actualMin))} / ${a.dailyMaxH}h today</span>
                <button type="button" onclick="event.stopPropagation(); dismissDailyBanner('${a.cat.id}')" aria-label="Dismiss for today" title="Dismiss for today" class="w-5 h-5 -mr-0.5 rounded-md text-muted hover:text-primary hover:bg-slate-500/10 inline-flex items-center justify-center transition-colors">
                  <i data-lucide="x" class="w-3.5 h-3.5 block"></i>
                </button>
              </div>
            </div>
            <div onclick="openLimitAlertPopup('daily', '${a.cat.id}')" class="cursor-pointer space-y-0.5">
              <p class="text-xs text-secondary leading-snug break-words">${esc(a.customNote || 'Daily limit reached.')}</p>
              ${a.pauseBreaks ? `<p class="text-[11px] font-medium text-rose-500 leading-snug">Breaks paused until tomorrow</p>` : ''}
              ${a.mediaUrl ? `<div class="inline-flex items-center gap-1 text-[11px] font-semibold text-rose-500 pt-0.5"><i data-lucide="play-circle" class="w-3.5 h-3.5"></i><span>Play message</span></div>` : ''}
            </div>
          </div>
        </div>
      `).join('');
      const maxHtml = maxAlerts.map((a) => `
        <div class="limit-alert-card limit-alert-card-danger px-3.5 py-2.5 flex items-center gap-3">
          <span class="w-4 h-4 inline-flex items-center justify-center shrink-0 text-rose-500">
            <i data-lucide="alert-circle" class="w-4 h-4 block"></i>
          </span>
          <div class="min-w-0 flex-1 space-y-0.5">
            <div class="flex items-center justify-between gap-2 min-h-[18px]">
              <button type="button" onclick="openLimitAlertPopup('max', '${a.cat.id}')" class="min-w-0 flex-1 text-left focus:outline-none">
                <span class="block text-sm font-semibold text-primary truncate leading-none">${esc(a.cat.name)}</span>
              </button>
              <div class="flex items-center gap-1.5 shrink-0">
                <span class="text-[11px] font-mono tabular-nums font-medium text-rose-500 whitespace-nowrap leading-none">${esc(fmtHr(a.actualMin))} / ${a.cat.upperH || 0}h max</span>
                <button type="button" onclick="event.stopPropagation(); dismissMaxBanner('${a.cat.id}')" aria-label="Dismiss for today" title="Dismiss for today" class="w-5 h-5 -mr-0.5 rounded-md text-muted hover:text-primary hover:bg-slate-500/10 inline-flex items-center justify-center transition-colors">
                  <i data-lucide="x" class="w-3.5 h-3.5 block"></i>
                </button>
              </div>
            </div>
            <div onclick="openLimitAlertPopup('max', '${a.cat.id}')" class="cursor-pointer space-y-0.5">
              <p class="text-xs text-secondary leading-snug break-words">${esc(a.customNote || 'Weekly limit reached.')}</p>
              ${a.mediaUrl ? `<div class="inline-flex items-center gap-1 text-[11px] font-semibold text-rose-500 pt-0.5"><i data-lucide="play-circle" class="w-3.5 h-3.5"></i><span>Play message</span></div>` : ''}
            </div>
          </div>
        </div>
      `).join('');
      const inactiveHtml = inactiveAlerts.map((a) => `
        <div class="limit-alert-card limit-alert-card-warn px-3.5 py-2.5 flex items-center gap-3">
          <span class="w-4 h-4 inline-flex items-center justify-center shrink-0 text-amber-500">
            <i data-lucide="alert-triangle" class="w-4 h-4 block"></i>
          </span>
          <div class="min-w-0 flex-1 space-y-0.5">
            <div class="flex items-center justify-between gap-2 min-h-[18px]">
              <button type="button" onclick="openLimitAlertPopup('inactive', '${a.cat.id}')" class="min-w-0 flex-1 text-left focus:outline-none">
                <span class="block text-sm font-semibold text-primary truncate leading-none">${esc(a.cat.name)}</span>
              </button>
              <div class="flex items-center gap-1.5 shrink-0">
                <span class="text-[11px] font-mono tabular-nums font-medium text-amber-500 whitespace-nowrap leading-none">${a.neverLogged ? 'No logs yet' : `${a.daysSince}d inactive`}</span>
                <button type="button" onclick="event.stopPropagation(); dismissInactiveAlert('${a.cat.id}')" aria-label="Dismiss for today" title="Dismiss for today" class="w-5 h-5 -mr-0.5 rounded-md text-muted hover:text-primary hover:bg-slate-500/10 inline-flex items-center justify-center transition-colors">
                  <i data-lucide="x" class="w-3.5 h-3.5 block"></i>
                </button>
              </div>
            </div>
            <div onclick="openLimitAlertPopup('inactive', '${a.cat.id}')" class="cursor-pointer">
              <p class="text-xs text-secondary leading-snug break-words">${esc(a.customNote || (a.neverLogged ? 'This focus category has not been logged yet.' : `No time logged in ${a.threshold} days.`))}</p>
            </div>
            <div class="flex flex-wrap items-center gap-2 pt-1.5">
              <button type="button" onclick="event.stopPropagation(); openLogTimeModal(30, '${a.cat.id}')" class="min-h-[28px] px-2.5 rounded-lg bg-amber-600 hover:bg-amber-500 text-white text-[11px] font-semibold whitespace-nowrap">Log Time</button>
              ${a.mediaUrl ? `<button type="button" onclick="openLimitAlertPopup('inactive', '${a.cat.id}')" class="inline-flex items-center gap-1 min-h-[28px] px-2.5 rounded-lg app-subtle text-[11px] font-semibold text-amber-500 whitespace-nowrap"><i data-lucide="play-circle" class="w-3.5 h-3.5"></i><span>Play message</span></button>` : ''}
            </div>
          </div>
        </div>
      `).join('');
      const allBannerHtml = dailyHtml + maxHtml + inactiveHtml;
      if (allBannerHtml) {
        bannersWrap.classList.remove('hidden');
        bannersWrap.innerHTML = allBannerHtml;
      } else {
        bannersWrap.classList.add('hidden');
        bannersWrap.innerHTML = '';
      }
    }

    // Yesterday's / overdue unfinished tasks (kept separate so user can choose what to move into Today)
    const overdueTasks = state.tasks
      .filter((t) => t.date < today && !t.completed)
      .sort((a, b) => a.date.localeCompare(b.date));
    const yCard = document.getElementById('yesterday-card');
    if (yCard) {
      yCard.classList.toggle('hidden', overdueTasks.length === 0);
      if (overdueTasks.length) {
        document.getElementById('yesterday-count').textContent = String(overdueTasks.length);
        document.getElementById('yesterday-list').innerHTML = overdueTasks.map((t) => {
          const c = getCat(t.categoryId);
          return `
            <div class="py-2.5 flex items-start justify-between gap-2.5">
              <div class="min-w-0 flex-1">
                <div class="text-sm font-semibold break-words leading-snug text-primary">${esc(t.title)}</div>
                <div class="text-xs text-muted mt-0.5 flex flex-wrap items-center gap-x-1.5 gap-y-0.5">
                  <span style="color:${c.color}" class="font-semibold">${esc(c.name)}</span>
                  <span aria-hidden="true">·</span>
                  <span class="font-mono tabular-nums">${t.estimatedMinutes || 25}m</span>
                  <span aria-hidden="true">·</span>
                  <span>${formatShortDate(t.date)}</span>
                </div>
              </div>
              <div class="flex items-center gap-1 shrink-0 pt-0.5">
                <button type="button" onclick="moveTaskToToday('${t.id}')" class="min-h-[30px] px-2.5 rounded-lg app-subtle text-[11px] font-semibold text-accent hover:opacity-90 whitespace-nowrap">Move to Today</button>
                <button type="button" onclick="deleteTask('${t.id}')" aria-label="Delete" title="Delete" class="min-h-[30px] min-w-[30px] rounded-lg text-muted hover:text-rose-500 flex items-center justify-center"><i data-lucide="trash-2" class="w-3.5 h-3.5"></i></button>
              </div>
            </div>
          `;
        }).join('');
      }
    }

    // Agenda list (today's active plan only)
    const agendaPool = state.tasks.filter((t) => t.date === today);
    const doneTasks = agendaPool.filter((t) => t.completed);
    const totalEstMin = agendaPool.reduce((s, t) => s + (t.estimatedMinutes || 0), 0);
    const todayLogs = state.logs.filter((l) => l.date === today);
    const focusCatIds = new Set(getFocusCats().map((c) => c.id));
    const todayFocusMin = todayLogs.filter((l) => focusCatIds.has(l.categoryId)).reduce((s, l) => s + l.minutes, 0);
    const momPct = agendaPool.length ? Math.round((doneTasks.length / agendaPool.length) * 100) : 0;

    document.getElementById('day-momentum-tasks').textContent = `${doneTasks.length}/${agendaPool.length} done`;
    const estEl = document.getElementById('day-momentum-est');
    if (estEl) estEl.textContent = totalEstMin > 0 ? `(${fmtMin(totalEstMin)} est.)` : '';
    document.getElementById('day-momentum-pct').textContent = `${momPct}%`;
    const momBar = document.getElementById('day-momentum-bar');
    momBar.style.width = `${momPct}%`;
    momBar.classList.toggle('momentum-fill', momPct > 0 && momPct < 100);

    const restToday = isRestDay(today);
    const goalH = Number(state.dailyFocusTargetH ?? 4);
    const goalMin = Math.round(goalH * 60);
    const focusPct = goalMin > 0 ? Math.min(100, Math.round((todayFocusMin / goalMin) * 100)) : 0;
    const focusLbl = document.getElementById('day-momentum-focus');
    const focusPctEl = document.getElementById('day-focus-pct');
    const focusBar = document.getElementById('day-focus-bar');
    if (restToday) {
      focusLbl.textContent = `${fmtMin(todayFocusMin)} · Rest day`;
      focusPctEl.textContent = 'Paused';
      focusPctEl.className = 'font-mono font-semibold tabular-nums text-muted shrink-0';
      focusBar.style.width = '100%';
      focusBar.style.background = 'var(--bg-subtle)';
      focusBar.classList.remove('momentum-fill');
    } else if (goalMin > 0) {
      focusLbl.textContent = `${fmtMin(todayFocusMin)} / ${goalH}h`;
      focusPctEl.textContent = `${focusPct}%`;
      focusPctEl.className = `font-mono font-semibold tabular-nums shrink-0 ${focusPct >= 100 ? 'text-emerald-500' : 'text-accent'}`;
      focusBar.style.width = `${focusPct}%`;
      focusBar.style.background = focusPct >= 100 ? '#10b981' : 'linear-gradient(90deg, var(--accent), var(--accent-2))';
      focusBar.classList.toggle('momentum-fill', focusPct > 0 && focusPct < 100);
    } else {
      focusLbl.textContent = `${fmtMin(todayFocusMin)} logged`;
      focusPctEl.textContent = 'No goal';
      focusPctEl.className = 'font-mono font-semibold tabular-nums text-muted shrink-0';
      focusBar.style.width = '0%';
      focusBar.classList.remove('momentum-fill');
    }

    document.getElementById('agenda-summary').textContent = `${doneTasks.length}/${agendaPool.length}`;

    ['all', 'pending', 'done'].forEach((f) => {
      document.getElementById(`agenda-f-${f}`).className = `px-2.5 py-1 rounded-md whitespace-nowrap ${state.agendaFilter === f ? 'seg-active' : 'seg-idle'}`;
    });

    let visible = agendaPool.slice();
    if (state.agendaFilter === 'pending') visible = visible.filter((t) => !t.completed);
    if (state.agendaFilter === 'done') visible = visible.filter((t) => t.completed);
    visible = sortTaskList(visible, today);

    const agendaEl = document.getElementById('agenda-list');
    if (!visible.length) {
      agendaEl.innerHTML = `<div class="py-8 text-center">${emptyStateSvg()}<p class="text-xs text-muted">No tasks today</p><button type="button" onclick="switchTab('plan')" class="mt-2 text-xs font-bold text-accent hover:underline">+ Plan Day</button></div>`;
    } else {
      agendaEl.innerHTML = visible.map((t) => taskRowHtml(t, false)).join('');
    }

    // Buckets are viewed in the Breaks tab (not My Day)

    // Activity Log + 24h Day Timeline (Today or Yesterday toggle + catch-up prompt)
    const yesterday = getTodayKey(-1);
    const viewDate = logViewMode === 'yesterday' ? yesterday : today;
    const viewLogs = viewDate === today ? todayLogs : state.logs.filter((l) => l.date === viewDate);
    const totalView = viewLogs.reduce((s, l) => s + l.minutes, 0);
    const leftView = Math.max(0, 1440 - totalView);
    const totalTodayMin = todayLogs.reduce((s, l) => s + l.minutes, 0);
    const logCardTotalEl = document.getElementById('log-card-total-row');
    if (logCardTotalEl) {
      logCardTotalEl.textContent = `Total logged today: ${fmtMin(totalTodayMin)}${totalTodayMin >= 1440 ? ' · full' : ` · ${fmtMin(1440 - totalTodayMin)} left`}`;
    }

    const lvToday = document.getElementById('log-view-today');
    const lvYest = document.getElementById('log-view-yesterday');
    if (lvToday) lvToday.className = `px-2 py-0.5 rounded-md whitespace-nowrap ${logViewMode === 'today' ? 'seg-active' : 'seg-idle'}`;
    if (lvYest) lvYest.className = `px-2 py-0.5 rounded-md whitespace-nowrap ${logViewMode === 'yesterday' ? 'seg-active' : 'seg-idle'}`;

    const yLogsMin = state.logs.filter((l) => l.date === yesterday).reduce((s, l) => s + l.minutes, 0);
    const catchupBar = document.getElementById('log-catchup-bar');
    const catchupText = document.getElementById('log-catchup-text');
    const showCatchup = state.logs.length > 0 && yLogsMin < 1440;
    if (catchupBar && catchupText) {
      catchupBar.classList.toggle('hidden', !showCatchup);
      if (showCatchup) {
        catchupText.textContent = yLogsMin > 0
          ? `Yesterday: ${fmtMin(yLogsMin)} / 24h`
          : 'Yesterday has no logged time yet';
      }
    }

    document.getElementById('log-total-label').textContent = `${fmtMin(totalView)} / 24h${totalView >= 1440 ? ' · full' : ` · ${fmtMin(leftView)} left`}`;
    const taskMap = Object.fromEntries([...state.tasks, ...state.archivedTasks].map((t) => [t.id, t.title]));

    const timelineBarEl = document.getElementById('day-timeline-bar');
    if (timelineBarEl) {
      const denom = Math.max(1440, totalView);
      timelineBarEl.innerHTML = viewLogs.length
        ? viewLogs.map((l) => {
            const c = getCat(l.categoryId);
            const w = Math.max(1.2, (l.minutes / denom) * 100);
            const isStepLog = Boolean(l.autoFromStep && l.stepId);
            const baseLabel = isStepLog
              ? String(l.note || '')
              : (l.taskId && taskMap[l.taskId] ? String(taskMap[l.taskId]) : (l.breakLabel ? String(l.breakLabel) : ''));
            const noteLabel = !isStepLog && l.note && l.note !== baseLabel ? String(l.note) : '';
            const tagLabel = Array.isArray(l.tags) && l.tags.length ? l.tags.map((tg) => displayTagName(tg)).join(', ') : '';
            const detailJoined = [baseLabel, noteLabel, tagLabel].filter(Boolean).join(' · ');
            const tLabel = detailJoined ? ` · ${detailJoined}` : '';
            const cap = `${c.name}${tLabel} · ${fmtMin(l.minutes)}`;
            return `<button type="button" data-cap="${esc(cap)}" onmouseenter="setReadout('day-timeline-readout', this.dataset.cap)" onclick="setReadout('day-timeline-readout', this.dataset.cap)" class="h-full shrink-0 transition-opacity hover:opacity-85 focus:outline-none border-r border-black/15 last:border-r-0" style="width:${w}%; background:${c.color};" aria-label="${esc(cap)}" title="${esc(cap)}"></button>`;
          }).join('')
        : '';
      const defaultCap = viewLogs.length
        ? (totalView >= 1440 ? `All 24h accounted for${logViewMode === 'yesterday' ? ' (Yesterday)' : ''}` : `${fmtMin(totalView)} logged · ${fmtMin(leftView)} unlogged of 24h`)
        : `24h open · tap Log Time to fill ${logViewMode === 'yesterday' ? 'yesterday' : 'your day'}`;
      setReadout('day-timeline-readout', defaultCap);
    }

    const logEl = document.getElementById('today-log-list');
    logEl.innerHTML = viewLogs.length ? `<div class="relative pl-4 space-y-1.5">
      ${viewLogs.map((l, idx) => {
        const c = getCat(l.categoryId);
        const isStepLog = Boolean(l.autoFromStep && l.stepId);
        const primaryDetail = isStepLog
          ? String(l.note || '')
          : (l.taskId && taskMap[l.taskId] ? String(taskMap[l.taskId]) : (l.breakLabel ? String(l.breakLabel) : ''));
        const secondaryNote = !isStepLog && l.note && l.note !== primaryDetail ? String(l.note) : '';
        const tagChips = Array.isArray(l.tags) && l.tags.length
          ? `<div class="text-[10.5px] font-normal text-tag leading-snug break-words mt-0.5">${l.tags.map((tg) => esc(displayTagName(tg))).join(' · ')}</div>`
          : '';
        const isFirst = idx === 0;
        const isLast = idx === viewLogs.length - 1;
        return `
          <div class="relative flex items-center justify-between gap-2 text-xs min-h-[38px] py-1.5 px-2.5 rounded-lg app-subtle">
            ${!isLast ? `<span class="absolute -left-[12px] top-1/2 -bottom-3 w-[2px] rounded-full opacity-40" style="background:${c.color};"></span>` : ''}
            <span class="absolute -left-[15px] top-1/2 -translate-y-1/2 w-2 h-2 rounded-full ring-2" style="background:${c.color}; --tw-ring-color: var(--bg-surface);"></span>
            <div class="min-w-0 flex-1 flex flex-col justify-center">
              <div class="font-semibold text-primary leading-tight truncate">${esc(c.name)}</div>
              ${primaryDetail ? `<div class="text-[11px] font-normal text-secondary leading-snug break-words mt-0.5">${esc(primaryDetail)}</div>` : ''}
              ${secondaryNote ? `<div class="text-[10.5px] font-normal text-secondary/85 leading-snug break-words mt-0.5">${esc(secondaryNote)}</div>` : ''}
              ${tagChips}
            </div>
            <div class="flex items-center gap-0.5 shrink-0">
              <span class="font-mono font-semibold tabular-nums text-secondary mr-1">${fmtMin(l.minutes)}</span>
              <button type="button" onclick="openEditLogModal('${l.id}')" aria-label="Edit log" title="Edit" class="min-h-[24px] min-w-[24px] rounded flex items-center justify-center text-muted hover:text-primary"><i data-lucide="pencil" class="w-3 h-3"></i></button>
              <button type="button" onclick="moveLog('${l.id}', -1)" ${isFirst ? 'disabled' : ''} aria-label="Move up" title="Move up" class="min-h-[24px] min-w-[24px] rounded flex items-center justify-center ${isFirst ? 'opacity-25 cursor-not-allowed text-muted' : 'text-muted hover:text-primary'}"><i data-lucide="chevron-up" class="w-3.5 h-3.5"></i></button>
              <button type="button" onclick="moveLog('${l.id}', 1)" ${isLast ? 'disabled' : ''} aria-label="Move down" title="Move down" class="min-h-[24px] min-w-[24px] rounded flex items-center justify-center ${isLast ? 'opacity-25 cursor-not-allowed text-muted' : 'text-muted hover:text-primary'}"><i data-lucide="chevron-down" class="w-3.5 h-3.5"></i></button>
              <button type="button" onclick="deleteLog('${l.id}')" aria-label="Delete log" title="Delete" class="min-h-[24px] min-w-[24px] rounded text-muted hover:text-rose-500 flex items-center justify-center"><i data-lucide="x" class="w-3.5 h-3.5"></i></button>
            </div>
          </div>
        `;
      }).join('')}
    </div>` : `<p class="py-4 text-center text-xs text-muted">${logViewMode === 'yesterday' ? 'No logs for yesterday' : 'No logs yet'}</p>`;

    refreshIcons();
  }

  function renderTimer() {
    if (!document.getElementById('focus-cat-bar')) return;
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
    const catTasks = sortTaskList(state.tasks.filter((x) => x.categoryId === activeCat.id && x.date <= today), today);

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
              <button type="button" onclick="openEditTaskModal('${x.id}')" aria-label="Edit task" class="text-muted hover:text-primary"><i data-lucide="pencil" class="w-3.5 h-3.5"></i></button>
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
          <input type="checkbox" ${s.done ? 'checked' : ''} onchange="toggleStep('${linked.id}', '${s.id}')" class="app-checkbox w-3.5 h-3.5 shrink-0" />
          <span class="flex-1 min-w-0 truncate ${s.done ? 'line-through text-muted' : 'text-secondary'}">${esc(s.text)}</span>
          ${s.done && s.loggedMinutes > 0 ? `<span class="text-[10px] font-mono tabular-nums text-muted shrink-0">${fmtMin(s.loggedMinutes)}</span>` : ''}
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

  function renderEditBucketDropdown() {
    const lbl = document.getElementById('edit-bucket-label');
    const menu = document.getElementById('edit-bucket-menu');
    const buckets = state.buckets.filter((b) => !b.claimed || editTaskBucketIds.includes(b.id));
    const validIds = new Set(buckets.map((b) => b.id));
    editTaskBucketIds = editTaskBucketIds.filter((id) => validIds.has(id));
    if (lbl) {
      lbl.textContent = formatBucketSelectionLabel(editTaskBucketIds, buckets);
      lbl.className = `truncate ${editTaskBucketIds.length ? 'text-primary' : 'text-secondary'}`;
    }
    if (menu) {
      const clearBtn = editTaskBucketIds.length
        ? `<button type="button" onclick="pickEditTaskBucket('')" class="w-full min-h-[34px] px-3 rounded-lg text-xs font-semibold text-muted hover:text-rose-500 hover:bg-slate-500/10 flex items-center justify-between gap-2 text-left"><span>Clear buckets</span><i data-lucide="x" class="w-3.5 h-3.5 shrink-0"></i></button>`
        : '';
      const rows = buckets.length
        ? buckets.map((b) => {
            const on = editTaskBucketIds.includes(b.id);
            return `<button type="button" role="option" aria-selected="${on}" data-bucket-id="${esc(b.id)}" onclick="pickEditTaskBucket(this.dataset.bucketId)" class="w-full min-h-[36px] px-3 rounded-lg text-xs font-semibold flex items-center justify-between gap-2 text-left transition-colors ${on ? 'nav-btn-active' : 'text-secondary hover:text-primary hover:bg-slate-500/10'}"><span class="truncate">${esc(b.name)}</span><span class="flex items-center gap-1.5 shrink-0"><span class="text-[10px] font-mono text-muted">${esc(b.breakMinutes)}m</span>${on ? '<i data-lucide="check" class="w-3.5 h-3.5 shrink-0"></i>' : ''}</span></button>`;
          }).join('')
        : `<div class="px-3 py-2 text-xs text-muted text-center">No active buckets</div>`;
      menu.innerHTML = clearBtn + rows;
    }
  }

  function toggleEditBucketMenu(e) {
    if (e) e.stopPropagation();
    const menu = document.getElementById('edit-bucket-menu');
    const btn = document.getElementById('edit-bucket-btn');
    if (!menu) return;
    const willOpen = menu.classList.contains('hidden');
    closeCustomMenus();
    if (willOpen) {
      renderEditBucketDropdown();
      menu.classList.remove('hidden');
      if (btn) btn.setAttribute('aria-expanded', 'true');
      refreshIcons();
    }
    AudioFX.click();
  }

  function pickEditTaskBucket(bucketId) {
    if (!bucketId) {
      editTaskBucketIds = [];
    } else if (editTaskBucketIds.includes(bucketId)) {
      editTaskBucketIds = editTaskBucketIds.filter((id) => id !== bucketId);
    } else {
      editTaskBucketIds = [...editTaskBucketIds, bucketId];
    }
    renderEditBucketDropdown();
    refreshIcons();
    AudioFX.click();
  }

  function renderEditTaskSteps() {
    const listEl = document.getElementById('edit-task-steps-list');
    if (!listEl) return;
    if (!editTaskSteps.length) {
      listEl.innerHTML = `<div class="text-[11px] text-muted py-1">No steps yet</div>`;
      return;
    }
    listEl.innerHTML = editTaskSteps.map((s, idx) => `
      <div class="flex items-center gap-1.5">
        <span class="w-4 h-4 rounded border flex items-center justify-center shrink-0 ${s.done ? 'bg-emerald-500 border-emerald-500 text-white' : 'border-slate-400/50'}">${s.done ? '<i data-lucide="check" class="w-3 h-3"></i>' : ''}</span>
        <input type="text" maxlength="80" value="${esc(s.text)}" onchange="updateEditTaskStepText(${idx}, this.value)" class="app-input flex-1 min-w-0 min-h-[32px] px-2.5 rounded-lg text-xs ${s.done ? 'line-through text-muted' : ''}" />
        <button type="button" onclick="removeEditTaskStep(${idx})" aria-label="Remove step" class="min-h-[30px] min-w-[30px] rounded-lg text-muted hover:text-rose-500 flex items-center justify-center shrink-0"><i data-lucide="x" class="w-3.5 h-3.5"></i></button>
      </div>
    `).join('');
    refreshIcons();
  }

  function addEditTaskStep() {
    const inp = document.getElementById('edit-task-new-step');
    const txt = (inp?.value || '').trim();
    if (!txt) return;
    editTaskSteps.push({ id: uid('s'), text: txt, done: false });
    inp.value = '';
    AudioFX.click();
    renderEditTaskSteps();
    inp.focus();
  }

  function updateEditTaskStepText(idx, val) {
    if (!editTaskSteps[idx]) return;
    const txt = String(val || '').trim();
    if (txt) editTaskSteps[idx].text = txt;
  }

  function removeEditTaskStep(idx) {
    editTaskSteps.splice(idx, 1);
    AudioFX.click();
    renderEditTaskSteps();
  }

  function openEditTaskModal(taskId) {
    const t = state.tasks.find((x) => x.id === taskId);
    if (!t) return;
    editTaskCatId = t.categoryId || state.categories[0].id;
    editTaskImportant = t.priority === 'important';
    editTaskBucketIds = getTaskBucketIds(t);
    editTaskSteps = Array.isArray(t.steps) ? t.steps.map((s) => ({ ...s })) : [];
    AudioFX.click();
    const catChips = state.categories.map((c) => {
      const active = c.id === editTaskCatId;
      return `<button type="button" data-ecat="${esc(c.id)}" onclick="pickEditTaskCat(this.dataset.ecat)" class="edit-cat-chip px-2.5 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-all ${active ? 'text-white shadow-sm' : 'app-subtle text-secondary hover:text-primary'}" style="${active ? `background:${c.color};` : ''}"><span class="w-2 h-2 rounded-full shrink-0" style="background:${active ? '#ffffff' : c.color}"></span>${esc(c.name)}</button>`;
    }).join('');
    const editBkLabel = formatBucketSelectionLabel(editTaskBucketIds, state.buckets);

    const sameDayOpen = !t.completed ? sortTaskList(state.tasks.filter((x) => x.date === t.date && !x.completed)) : [];
    const posIdx = sameDayOpen.findIndex((x) => x.id === t.id);
    const reorderBtns = (!t.completed && sameDayOpen.length > 1) ? `
      <div class="flex items-center gap-1 shrink-0">
        <button type="button" onclick="moveTaskOrder('${t.id}', -1); openEditTaskModal('${t.id}')" ${posIdx <= 0 ? 'disabled' : ''} aria-label="Move up" title="Move up" class="min-h-[30px] min-w-[30px] rounded-lg app-subtle flex items-center justify-center ${posIdx <= 0 ? 'opacity-30 cursor-not-allowed text-muted' : 'text-secondary hover:text-primary'}"><i data-lucide="arrow-up" class="w-3.5 h-3.5"></i></button>
        <button type="button" onclick="moveTaskOrder('${t.id}', 1); openEditTaskModal('${t.id}')" ${posIdx >= sameDayOpen.length - 1 ? 'disabled' : ''} aria-label="Move down" title="Move down" class="min-h-[30px] min-w-[30px] rounded-lg app-subtle flex items-center justify-center ${posIdx >= sameDayOpen.length - 1 ? 'opacity-30 cursor-not-allowed text-muted' : 'text-secondary hover:text-primary'}"><i data-lucide="arrow-down" class="w-3.5 h-3.5"></i></button>
      </div>
    ` : '';

    openModal(`
      <form onsubmit="handleSaveTaskEdit(event, '${t.id}')" class="space-y-4">
        <div class="flex items-center justify-between gap-2 pr-9">
          <h3 class="text-lg font-bold">Edit Task</h3>
          ${reorderBtns}
        </div>
        <input id="edit-task-title" type="text" required maxlength="80" value="${esc(t.title)}" class="app-input w-full min-h-[44px] px-3.5 rounded-xl text-sm font-medium" />
        <div class="space-y-1.5">
          <div class="text-xs font-semibold text-muted">Category</div>
          <div class="flex flex-wrap gap-1.5">${catChips}</div>
        </div>
        <div class="grid grid-cols-2 gap-2.5">
          <label class="space-y-1">
            <span class="block text-xs font-semibold text-muted">Date</span>
            <input id="edit-task-date" type="date" value="${esc(t.date)}" class="app-input w-full min-h-[40px] px-3 rounded-xl text-xs font-mono" />
          </label>
          <label class="space-y-1">
            <span class="block text-xs font-semibold text-muted">Est. Minutes</span>
            <input id="edit-task-est" type="number" min="5" max="480" step="5" value="${t.estimatedMinutes || 25}" class="app-input w-full min-h-[40px] px-3 rounded-xl text-xs font-mono text-center" />
          </label>
        </div>
        <div class="space-y-1.5">
          <span class="block text-xs font-semibold text-muted">Steps</span>
          <div id="edit-task-steps-list" class="space-y-1.5 max-h-36 overflow-y-auto"></div>
          <div class="flex items-center gap-1.5">
            <input id="edit-task-new-step" type="text" maxlength="80" placeholder="Add a step..." onkeydown="if(event.key==='Enter'){event.preventDefault();addEditTaskStep();}" class="app-input flex-1 min-w-0 min-h-[34px] px-2.5 rounded-lg text-xs" />
            <button type="button" onclick="addEditTaskStep()" class="min-h-[34px] px-3 rounded-lg app-subtle text-xs font-semibold text-accent hover:opacity-90 shrink-0">Add</button>
          </div>
        </div>
        <div class="space-y-1">
          <span class="block text-xs font-semibold text-muted">Reward Buckets (multi-select)</span>
          <div class="relative w-full min-w-0">
            <button type="button" id="edit-bucket-btn" onclick="toggleEditBucketMenu(event)" aria-haspopup="listbox" aria-expanded="false" class="app-input w-full min-h-[40px] px-3 rounded-xl text-xs font-semibold flex items-center justify-between gap-2 text-left">
              <span id="edit-bucket-label" class="truncate ${editTaskBucketIds.length ? 'text-primary' : 'text-secondary'}">${esc(editBkLabel)}</span>
              <i data-lucide="chevron-down" class="w-4 h-4 text-muted shrink-0"></i>
            </button>
            <div id="edit-bucket-menu" role="listbox" class="hidden custom-dd-menu absolute left-0 right-0 top-full mt-1.5 z-50 rounded-xl p-1.5 max-h-48 overflow-y-auto space-y-0.5"></div>
          </div>
        </div>
        <div class="flex items-center">
          <button type="button" id="edit-important-btn" onclick="toggleEditTaskImportant()" class="min-h-[40px] px-3 rounded-xl text-xs font-semibold flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-colors ${editTaskImportant ? 'bg-amber-500/20 text-amber-500 ring-1 ring-amber-500/40' : 'app-subtle text-secondary hover:text-primary'}">
            <i id="edit-important-icon" data-lucide="star" class="w-3.5 h-3.5 ${editTaskImportant ? 'fill-amber-500 text-amber-500' : ''}"></i>
            <span>Important</span>
          </button>
        </div>
        <div class="flex gap-2">
          <button type="submit" class="flex-1 min-h-[44px] rounded-xl text-sm font-medium text-white" style="background: linear-gradient(135deg, var(--accent), var(--accent-2));">Save</button>
          <button type="button" onclick="closeModal()" class="min-h-[44px] px-4 rounded-xl app-subtle text-xs font-semibold text-secondary">Cancel</button>
        </div>
      </form>
    `);
    renderEditTaskSteps();
  }

  function toggleEditTaskImportant() {
    editTaskImportant = !editTaskImportant;
    const btn = document.getElementById('edit-important-btn');
    const icon = document.getElementById('edit-important-icon');
    if (btn) btn.className = `min-h-[40px] px-3 rounded-xl text-xs font-semibold flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-colors ${editTaskImportant ? 'bg-amber-500/20 text-amber-500 ring-1 ring-amber-500/40' : 'app-subtle text-secondary hover:text-primary'}`;
    if (icon) icon.setAttribute('class', `w-3.5 h-3.5 ${editTaskImportant ? 'fill-amber-500 text-amber-500' : ''}`);
    AudioFX.click();
  }

  function pickEditTaskCat(catId) {
    editTaskCatId = catId;
    document.querySelectorAll('.edit-cat-chip').forEach((btn) => {
      const id = btn.dataset.ecat;
      const c = getCat(id);
      const active = id === editTaskCatId;
      btn.className = `edit-cat-chip px-2.5 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-all ${active ? 'text-white shadow-sm' : 'app-subtle text-secondary hover:text-primary'}`;
      btn.style.background = active ? c.color : '';
      const dot = btn.querySelector('span');
      if (dot) dot.style.background = active ? '#ffffff' : c.color;
    });
    AudioFX.click();
  }

  function handleSaveTaskEdit(e, taskId) {
    e.preventDefault();
    const t = state.tasks.find((x) => x.id === taskId);
    if (!t) return;
    const title = document.getElementById('edit-task-title').value.trim();
    if (!title) return;
    t.title = title;
    t.categoryId = editTaskCatId || t.categoryId;
    const newDate = document.getElementById('edit-task-date').value;
    if (newDate && newDate !== t.date) {
      recordTaskMovedFrom(t, t.date, newDate);
      t.date = newDate;
    }
    const pendingStepTxt = (document.getElementById('edit-task-new-step')?.value || '').trim();
    if (pendingStepTxt) editTaskSteps.push({ id: uid('s'), text: pendingStepTxt, done: false });
    t.steps = editTaskSteps.filter((s) => s && String(s.text || '').trim()).map((s) => ({ ...s, text: String(s.text).trim() }));
    if (t.completed && t.steps.some((s) => !s.done)) {
      t.completed = false;
      t.completedAt = null;
    }
    t.estimatedMinutes = Math.max(5, Math.min(480, parseInt(document.getElementById('edit-task-est').value, 10) || 25));
    setTaskBucketIds(t, editTaskBucketIds);
    t.priority = editTaskImportant ? 'important' : 'normal';
    saveState();
    closeModal();
    AudioFX.click();
    renderAll();
    showToast('Task updated', '', null, 1800, 'success');
  }

  function openAddStepFor(taskId) {
    stepInputOpen.add(taskId);
    renderAll();
    setTimeout(() => document.getElementById(`inline-step-${taskId}`)?.focus(), 40);
  }

  function sortTaskList(arr, todayKey = getTodayKey(0)) {
    return arr.slice().sort((a, b) => {
      if (Number(a.completed) !== Number(b.completed)) return Number(a.completed) - Number(b.completed);
      const aOrd = typeof a.sortOrder === 'number' ? a.sortOrder : Number.MAX_SAFE_INTEGER;
      const bOrd = typeof b.sortOrder === 'number' ? b.sortOrder : Number.MAX_SAFE_INTEGER;
      if (aOrd !== bOrd) return aOrd - bOrd;
      const aOver = a.date < todayKey ? 0 : 1;
      const bOver = b.date < todayKey ? 0 : 1;
      if (aOver !== bOver) return aOver - bOver;
      return a.date.localeCompare(b.date);
    });
  }

  function ensureDateTaskOrder(dateKey) {
    const group = sortTaskList(state.tasks.filter((t) => t.date === dateKey && !t.completed));
    group.forEach((t, i) => { t.sortOrder = i; });
    return group;
  }

  function onTaskRowDragOver(e, targetId) {
    if (!draggedTaskId || draggedTaskId === targetId) return;
    e.preventDefault();
    if (e.dataTransfer) e.dataTransfer.dropEffect = 'move';
    e.currentTarget.style.borderTop = '2px solid var(--accent)';
  }

  function onTaskRowDragLeave(e) {
    e.currentTarget.style.borderTop = '';
  }

  function onTaskRowDrop(e, targetId) {
    e.currentTarget.style.borderTop = '';
    const srcId = draggedTaskId || e.dataTransfer?.getData('text/plain');
    if (!srcId || srcId === targetId) return;
    const src = state.tasks.find((t) => t.id === srcId);
    const dst = state.tasks.find((t) => t.id === targetId);
    if (!src || !dst || src.date !== dst.date || src.completed || dst.completed) return;
    e.preventDefault();
    e.stopPropagation();
    const ordered = ensureDateTaskOrder(src.date);
    const fromIdx = ordered.findIndex((t) => t.id === srcId);
    const toIdx = ordered.findIndex((t) => t.id === targetId);
    if (fromIdx === -1 || toIdx === -1) return;
    const [moved] = ordered.splice(fromIdx, 1);
    ordered.splice(toIdx, 0, moved);
    ordered.forEach((t, i) => { t.sortOrder = i; });
    saveState();
    AudioFX.click();
    renderAll();
  }

  function moveTaskOrder(taskId, dir) {
    const t = state.tasks.find((x) => x.id === taskId);
    if (!t || t.completed) return;
    const ordered = ensureDateTaskOrder(t.date);
    const idx = ordered.findIndex((x) => x.id === taskId);
    if (idx === -1) return;
    const nextIdx = Math.max(0, Math.min(ordered.length - 1, idx + dir));
    if (nextIdx === idx) return;
    const [moved] = ordered.splice(idx, 1);
    ordered.splice(nextIdx, 0, moved);
    ordered.forEach((x, i) => { x.sortOrder = i; });
    saveState();
    AudioFX.click();
    renderAll();
  }

  function taskRowHtml(t, isPlan = false) {
    const c = getCat(t.categoryId);
    const assignedBuckets = getTaskBucketIds(t).map((id) => state.buckets.find((x) => x.id === id)).filter(Boolean);
    const steps = Array.isArray(t.steps) ? t.steps : [];
    const doneSteps = steps.filter((s) => s.done).length;
    const est = t.estimatedMinutes || 25;
    const logged = t.loggedMinutes || 0;
    const pct = Math.min(100, Math.round((logged / est) * 100));
    const isImp = t.priority === 'important';

    const isOverdue = !isPlan && !t.completed && t.date < getTodayKey(0);
    const meta = [
      `<span style="color:${c.color}" class="font-semibold">${esc(c.name)}</span>`,
      `<span class="font-mono tabular-nums">${logged}/${est}m</span>`
    ];
    if (isImp) meta.unshift(`<span class="inline-flex items-center gap-0.5 text-amber-500 font-semibold"><i data-lucide="star" class="w-3 h-3 fill-amber-500"></i>Important</span>`);
    if (isOverdue) meta.unshift(`<span class="text-rose-500 font-semibold">Overdue</span>`);
    assignedBuckets.forEach((b) => meta.push(esc(b.name)));
    if (t.miniReward) meta.push(`<span class="inline-flex items-center gap-0.5 text-emerald-500 font-medium"><i data-lucide="gift" class="w-3 h-3"></i>${esc(t.miniReward)}</span>`);
    if (steps.length) meta.push(`<span class="font-mono tabular-nums">${doneSteps}/${steps.length} steps</span>`);

    // Steps ALWAYS visible by default (no chevron arrow needed!)
    const showInput = stepInputOpen.has(t.id);
    const stepsHtml = (steps.length || showInput) ? `
      <div class="pl-8 pt-2 pb-1 space-y-1.5">
        ${steps.map((s) => `
          <label class="flex items-center gap-2 text-xs cursor-pointer">
            <input type="checkbox" ${s.done ? 'checked' : ''} onchange="toggleStep('${t.id}', '${s.id}')" class="app-checkbox w-4 h-4 shrink-0" />
            <span class="break-words flex-1 min-w-0 ${s.done ? 'line-through text-muted' : 'text-secondary'}">${esc(s.text)}</span>
            ${s.done && s.loggedMinutes > 0 ? `<span class="text-[10px] font-mono tabular-nums text-muted shrink-0">${fmtMin(s.loggedMinutes)}</span>` : ''}
          </label>
        `).join('')}
        ${showInput ? `
          <form onsubmit="addInlineStep(event, '${t.id}')" class="flex gap-1.5 pt-1">
            <input id="inline-step-${t.id}" type="text" maxlength="60" placeholder="Add step..." class="app-input flex-1 min-h-[32px] px-2.5 rounded-lg text-xs" />
            <button type="submit" class="min-h-[32px] px-2.5 rounded-lg app-subtle text-xs font-semibold text-primary">+</button>
          </form>
        ` : `
          <button type="button" onclick="openAddStepFor('${t.id}')" class="text-[11px] font-semibold text-muted hover:text-accent pt-0.5">+ Step</button>
        `}
      </div>
    ` : '';

    return `
      <div class="py-3 ${t.completed ? 'opacity-60' : 'drag-task'}" draggable="${!t.completed}" ondragstart="onTaskDragStart(event, '${t.id}')" ondragend="onTaskDragEnd(event)" ondragover="onTaskRowDragOver(event, '${t.id}')" ondragleave="onTaskRowDragLeave(event)" ondrop="onTaskRowDrop(event, '${t.id}')">
        <div class="flex items-start justify-between gap-2.5">
          <div class="flex items-start gap-2.5 min-w-0 flex-1">
            <button type="button" onclick="toggleTaskDone('${t.id}')" aria-label="Toggle done" class="mt-0.5 w-6 h-6 rounded-lg border flex items-center justify-center shrink-0 transition-colors ${t.completed ? 'bg-emerald-500 border-emerald-500 text-white check-pop' : 'border-slate-400/50 hover:border-emerald-500'}">
              ${t.completed ? '<i data-lucide="check" class="w-3.5 h-3.5"></i>' : ''}
            </button>
            <div class="min-w-0 flex-1">
              <div class="text-sm font-semibold break-words leading-snug ${t.completed ? 'line-through text-muted' : 'text-primary'}">${esc(t.title)}</div>
              <div class="text-xs text-muted mt-1 flex flex-wrap items-center gap-x-1.5 gap-y-0.5">${meta.join(' <span aria-hidden="true">·</span> ')}</div>
              ${logged > 0 ? `<div class="w-28 h-1 rounded-full overflow-hidden mt-1.5 app-subtle"><div class="h-full rounded-full" style="width:${pct}%; background:${c.color};"></div></div>` : ''}
            </div>
          </div>
          <div class="flex items-center gap-0.5 shrink-0 pt-0.5">
            <button type="button" onclick="openEditTaskModal('${t.id}')" aria-label="Edit task" title="Edit" class="min-h-[32px] min-w-[32px] rounded-lg text-muted hover:text-primary flex items-center justify-center"><i data-lucide="pencil" class="w-3.5 h-3.5"></i></button>
            <button type="button" onclick="deleteTask('${t.id}')" aria-label="Delete" title="Delete" class="min-h-[32px] min-w-[32px] rounded-lg text-muted hover:text-rose-500 flex items-center justify-center"><i data-lucide="trash-2" class="w-3.5 h-3.5"></i></button>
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
    const isRest = isRestDay(state.planDate);
    document.getElementById('plan-date-heading').textContent = formatShortDate(state.planDate) + (isRest ? ' · Rest' : '');
    const restBtn = document.getElementById('plan-rest-toggle');
    const restLbl = document.getElementById('plan-rest-label');
    if (restBtn) {
      restBtn.className = `min-h-[36px] px-3 rounded-lg text-xs font-semibold flex items-center gap-1.5 whitespace-nowrap transition-colors ${isRest ? 'bg-amber-500/20 text-amber-500 ring-1 ring-amber-500/40' : 'app-subtle text-secondary hover:text-primary'}`;
    }
    if (restLbl) restLbl.textContent = isRest ? 'Rest Day On' : 'Rest Day';

    // Date scroller
    document.getElementById('plan-date-scroller').innerHTML = Array.from({ length: 7 }, (_, i) => {
      const k = getTodayKey(i);
      const d = parseDateKey(k);
      const on = state.planDate === k;
      const rest = isRestDay(k);
      const cnt = state.tasks.filter((t) => t.date === k && !t.completed).length;
      return `
        <button type="button" onclick="setPlanDate('${k}')" class="min-w-[58px] min-h-[54px] px-2 py-1 rounded-xl flex flex-col items-center justify-center shrink-0 transition-colors ${on ? 'text-white' : 'app-subtle text-secondary hover:text-primary'}" style="${on ? 'background: linear-gradient(135deg, var(--accent), var(--accent-2));' : ''}">
          <span class="text-[10px] font-medium opacity-85">${i === 0 ? 'Today' : d.toLocaleDateString(undefined, { weekday: 'short' })}</span>
          <span class="font-mono text-sm font-bold tabular-nums">${d.getDate()}</span>
          <span class="text-[10px] font-mono leading-none">${rest ? 'Rest' : cnt ? cnt : '&nbsp;'}</span>
        </button>
      `;
    }).join('');

    renderPlanCatChips();
    renderPlanImportantBtn();
    renderPlanBucketDropdown();

    renderDraftSteps();

    // Tasks for selected date (with total estimated time beside task count, completed sunk to bottom)
    const list = sortTaskList(state.tasks.filter((t) => t.date === state.planDate), today);
    const totalPlanEst = list.reduce((s, t) => s + (t.estimatedMinutes || 0), 0);
    document.getElementById('plan-list-title').textContent = formatShortDate(state.planDate);
    document.getElementById('plan-list-count').textContent = list.length ? `${list.length} · ${fmtMin(totalPlanEst)}` : '0';

    // Non-blocking notice if today's open estimated tasks exceed remaining time today
    const estNoteEl = document.getElementById('plan-est-note');
    if (estNoteEl) {
      const minsLeftToday = Math.max(0, 1440 - getNowParts().minsNow);
      const openEstMin = list.filter((t) => !t.completed).reduce((s, t) => s + (t.estimatedMinutes || 0), 0);
      if (state.planDate === today && !isRestDay(today) && openEstMin > minsLeftToday && openEstMin > 0) {
        estNoteEl.textContent = `Open tasks (${fmtMin(openEstMin)}) exceed remaining ${fmtMin(minsLeftToday)} today. You can still plan freely and roll unfinished ones tomorrow.`;
        estNoteEl.classList.remove('hidden');
      } else {
        estNoteEl.classList.add('hidden');
      }
    }

    document.getElementById('plan-tasks-list').innerHTML = list.length
      ? list.map((t) => taskRowHtml(t, true)).join('')
      : `<p class="py-5 text-center text-xs text-muted">Nothing planned</p>`;

    // Upcoming (only dates after the currently selected planDate; stats aligned top-right so titles flow full width)
    const upcomingAnchor = state.planDate > today ? state.planDate : today;
    const byDate = {};
    state.tasks.filter((t) => t.date > upcomingAnchor && !t.completed).forEach((t) => {
      (byDate[t.date] ||= []).push(t);
    });
    const keys = Object.keys(byDate).sort();
    document.getElementById('upcoming-list').innerHTML = keys.length ? keys.slice(0, 8).map((dk) => {
      const arr = byDate[dk];
      const sumEst = arr.reduce((s, x) => s + (x.estimatedMinutes || 0), 0);
      return `
        <button type="button" onclick="setPlanDate('${dk}')" class="w-full py-2.5 text-left hover:opacity-80 space-y-0.5">
          <div class="flex items-baseline justify-between gap-2">
            <div class="text-sm font-semibold">${formatShortDate(dk)}</div>
            <span class="text-xs font-mono font-bold tabular-nums text-secondary shrink-0 whitespace-nowrap">${arr.length} · ${fmtMin(sumEst)}</span>
          </div>
          <div class="text-xs text-muted break-words leading-snug w-full">${arr.map((x) => esc(x.title)).join(', ')}</div>
        </button>
      `;
    }).join('') : `<p class="py-3 text-xs text-muted">No upcoming tasks</p>`;

    // Weekly limits editor with per-category custom alert note button
    document.getElementById('weekly-limits-editor').innerHTML = state.categories.map((c) => {
      const hasNote = catHasCustomAlerts(c);
      return `
        <div class="py-2.5 space-y-1.5">
          <div class="flex items-center justify-between gap-2 text-xs">
            <span class="font-semibold flex items-center gap-2 min-w-0"><span class="w-2.5 h-2.5 rounded-full shrink-0" style="background:${c.color}"></span><span class="truncate">${esc(c.name)}</span></span>
            <button type="button" onclick="openCatLimitNotesModal('${c.id}')" class="px-2 py-0.5 rounded-md text-[11px] font-semibold flex items-center gap-1 shrink-0 ${hasNote ? 'bg-indigo-500/15 text-accent' : 'app-subtle text-muted hover:text-primary'}">
              <i data-lucide="message-square" class="w-3 h-3"></i>
              <span>${hasNote ? 'Alerts set' : 'Alerts'}</span>
            </button>
          </div>
          <div class="grid grid-cols-3 gap-2">
            <div><label class="block text-[10px] text-muted mb-0.5">Target h</label><input type="number" min="0" max="120" value="${c.targetH}" onchange="updateCatLimit('${c.id}','targetH',this.value)" class="app-input w-full min-h-[32px] px-2 rounded-lg text-xs font-mono" /></div>
            <div><label class="block text-[10px] text-muted mb-0.5">Min h</label><input type="number" min="0" max="120" value="${c.lowerH}" onchange="updateCatLimit('${c.id}','lowerH',this.value)" class="app-input w-full min-h-[32px] px-2 rounded-lg text-xs font-mono" /></div>
            <div><label class="block text-[10px] text-muted mb-0.5">Max h</label><input type="number" min="0" max="120" value="${c.upperH}" onchange="updateCatLimit('${c.id}','upperH',this.value)" class="app-input w-full min-h-[32px] px-2 rounded-lg text-xs font-mono" /></div>
          </div>
        </div>
      `;
    }).join('');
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

  function setStatsTaskFilter(f) {
    statsTaskFilter = f === 'important' ? 'important' : 'all';
    AudioFX.click();
    renderStats();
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
        const dt = allTasks.filter((t) => taskAssignedOnDate(t, k));
        return { label: parseDateKey(k).toLocaleDateString(undefined, { weekday: 'short' }), actual, capMin: 1440, assigned: dt.length, done: dt.filter((t) => taskDoneOnDate(t, k)).length };
      });
    }

    if (gran === 'weekly') {
      const todayD = parseDateKey(getTodayKey(0)).getDay();
      const elapsedDow = todayD === 0 ? 7 : todayD;
      return Array.from({ length: 4 }, (_, i) => {
        const w = 3 - i;
        const wk = new Set(getWeekKeys(getTodayKey(-w * 7)));
        const inWk = (dk) => wk.has(dk);
        const days = w === 0 ? elapsedDow : 7;
        const actual = {};
        cats.forEach((c) => { actual[c.id] = 0; });
        state.logs.filter((l) => wk.has(l.date) && actual[l.categoryId] !== undefined)
          .forEach((l) => { actual[l.categoryId] += l.minutes; });
        const wt = allTasks.filter((t) => taskAssignedInScope(t, inWk));
        return { label: w === 0 ? 'Now' : `W-${w}`, actual, days, capMin: days * 1440, assigned: wt.length, done: wt.filter((t) => taskDoneInScope(t, inWk)).length };
      });
    }

    const nowP = getNowParts();
    const curYM = `${nowP.year}-${String(nowP.month).padStart(2, '0')}`;
    return Array.from({ length: 4 }, (_, i) => {
      const md = new Date(nowP.year, (nowP.month - 1) - (3 - i), 1);
      const ym = `${md.getFullYear()}-${String(md.getMonth() + 1).padStart(2, '0')}`;
      const inM = (dk) => dk.startsWith(ym);
      const daysInMonth = new Date(md.getFullYear(), md.getMonth() + 1, 0).getDate();
      const days = ym === curYM ? Math.max(1, nowP.day) : daysInMonth;
      const actual = {};
      cats.forEach((c) => { actual[c.id] = 0; });
      state.logs.filter((l) => l.date.startsWith(ym) && actual[l.categoryId] !== undefined)
        .forEach((l) => { actual[l.categoryId] += l.minutes; });
      const mt = allTasks.filter((t) => taskAssignedInScope(t, inM));
      return { label: md.toLocaleDateString(undefined, { month: 'short' }), actual, days, capMin: days * 1440, assigned: mt.length, done: mt.filter((t) => taskDoneInScope(t, inM)).length };
    });
  }

  function renderStats() {
    ['daily', 'weekly', 'monthly'].forEach((g) => {
      document.getElementById(`gran-${g}`).className = `px-3 py-1.5 rounded-lg whitespace-nowrap ${state.statsGran === g ? 'seg-active' : 'seg-idle'}`;
    });
    const focusOnlyEl = document.getElementById('stats-focus-only');
    if (focusOnlyEl) focusOnlyEl.checked = Boolean(state.statsFocusOnly);

    const hiddenMap = (state.hiddenStats && typeof state.hiddenStats === 'object') ? state.hiddenStats : {};
    STATS_SECTIONS.forEach((s) => {
      const el = document.getElementById(s.id);
      if (el) el.classList.toggle('hidden', Boolean(hiddenMap[s.key]));
    });
    const ongoingDiv = document.getElementById('stats-ongoing-divider');
    if (ongoingDiv) ongoingDiv.classList.toggle('hidden', STATS_SECTIONS.filter((s) => s.ongoing).every((s) => hiddenMap[s.key]));
    const allHiddenEmpty = document.getElementById('stats-all-hidden-empty');
    if (allHiddenEmpty) allHiddenEmpty.classList.toggle('hidden', !STATS_SECTIONS.every((s) => hiddenMap[s.key]));

    const today = getTodayKey(0);
    const cats = state.categories;
    const allTasks = getAllHistoricalTasks();
    const wkSet = new Set(getWeekKeys());
    const catIdSet = new Set(cats.map((c) => c.id));
    const focusIdSet = new Set(getFocusCats().map((c) => c.id));

    const nowP = getNowParts();
    const curYM = `${nowP.year}-${String(nowP.month).padStart(2, '0')}`;

    const inScope = (dateKey) => state.statsGran === 'daily'
      ? dateKey === today
      : state.statsGran === 'weekly'
        ? wkSet.has(dateKey)
        : dateKey.startsWith(curYM);

    const scopeDays = state.statsGran === 'daily' ? 1 : state.statsGran === 'weekly' ? 7 : Math.max(1, nowP.day);
    const scopedLogs = state.logs.filter((l) => catIdSet.has(l.categoryId) && inScope(l.date));
    const totalMin = scopedLogs.reduce((s, l) => s + l.minutes, 0);

    const scopedTasks = allTasks.filter((t) => taskAssignedInScope(t, inScope));
    const doneCnt = scopedTasks.filter((t) => taskDoneInScope(t, inScope)).length;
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
    document.getElementById('kpi-logged-label').textContent = scopeLabel;
    document.getElementById('kpi-logged').textContent = fmtMin(totalMin);
    const deltaEl = document.getElementById('kpi-logged-delta');
    if (state.statsGran === 'daily') {
      if (totalMin >= 1440) {
        deltaEl.textContent = '24h full';
        deltaEl.className = 'text-[11px] font-mono tabular-nums text-emerald-500 mt-0.5 min-h-[16px]';
      } else {
        deltaEl.textContent = `${fmtMin(1440 - totalMin)} left of 24h`;
        deltaEl.className = 'text-[11px] font-mono tabular-nums text-muted mt-0.5 min-h-[16px]';
      }
    } else {
      deltaEl.textContent = `${fmtMin(Math.round(totalMin / scopeDays))}/d avg`;
      deltaEl.className = 'text-[11px] font-mono tabular-nums text-muted mt-0.5 min-h-[16px]';
    }

    document.getElementById('kpi-done').textContent = `${doneCnt} / ${scopedTasks.length}`;
    document.getElementById('kpi-rate').textContent = `${rate}% rate`;

    // Time Logged Stacked Bar Chart — strictly proportional to full 24h days
    let chartFilter = state.chartCatFilter || 'all';
    if (chartFilter !== 'all' && chartFilter !== 'focus' && !cats.some((c) => c.id === chartFilter)) {
      chartFilter = 'all';
      state.chartCatFilter = 'all';
    }
    const chartCats = chartFilter === 'all'
      ? cats
      : chartFilter === 'focus'
        ? cats.filter((c) => focusIdSet.has(c.id))
        : cats.filter((c) => c.id === chartFilter);
    const buckets = buildBuckets(chartCats, allTasks);

    const legendChips = [
      `<button type="button" onclick="toggleChartCat('all')" class="px-2.5 py-1 rounded-lg text-[11px] font-semibold transition-all whitespace-nowrap ${chartFilter === 'all' ? 'seg-active' : 'app-subtle text-secondary hover:text-primary'}">All</button>`,
      `<button type="button" onclick="toggleChartCat('focus')" class="px-2.5 py-1 rounded-lg text-[11px] font-semibold transition-all whitespace-nowrap ${chartFilter === 'focus' ? 'text-white shadow-sm' : 'app-subtle text-secondary hover:text-primary'}" ${chartFilter === 'focus' ? 'style="background:#0ea5e9;"' : ''}>Focus</button>`,
      ...cats.map((c) => {
        const active = chartFilter === c.id;
        return `<button type="button" data-cc="${esc(c.id)}" onclick="toggleChartCat(this.dataset.cc)" class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[11px] font-semibold transition-all whitespace-nowrap ${active ? 'text-white shadow-sm' : 'app-subtle text-secondary hover:text-primary'}" ${active ? `style="background:${c.color};"` : ''}><span class="w-2 h-2 rounded-sm shrink-0" style="background:${active ? '#ffffff' : c.color}"></span>${esc(c.name)}</button>`;
      })
    ];
    document.getElementById('stacked-legend').innerHTML = legendChips.join('');

    const isPct = state.statsGran === 'weekly' || state.statsGran === 'monthly';
    const maxMin = Math.max(...buckets.map((b) => b.capMin || 1440));
    const stackedEl = document.getElementById('stacked-chart');
    stackedEl.innerHTML = `
      <div class="relative flex-1 flex flex-col pt-3">
        <div class="relative flex items-stretch gap-2" style="height: 210px;">
          <div class="flex flex-col justify-between text-[10px] font-mono tabular-nums text-muted pr-1 shrink-0 select-none text-right min-w-[38px] leading-none">
            <span>${isPct ? '100%' : fmtHr(maxMin)}</span>
            <span>${isPct ? '50%' : fmtHr(maxMin / 2)}</span>
            <span>${isPct ? '0%' : '0h'}</span>
          </div>
          <div class="relative flex-1 flex items-end justify-between gap-2 sm:gap-4 px-1 border-b app-divider" style="height: 210px;">
            ${buckets.map((b) => {
              const capDenom = b.capMin || maxMin;
              const actTotal = chartCats.reduce((s, c) => s + (b.actual[c.id] || 0), 0);
              const capH = isPct ? 100 : Math.min(100, (capDenom / maxMin) * 100);
              const rawPct = capDenom > 0 && actTotal > 0 ? (actTotal / capDenom) * 100 : 0;
              const barH = Math.min(100, rawPct);
              const pctLbl = rawPct > 0 && rawPct < 1 ? '<1%' : `${Math.round(rawPct)}%`;
              const unlogged = Math.max(0, capDenom - actTotal);
              const segs = chartCats.map((c) => {
                const v = b.actual[c.id] || 0;
                if (!v || !actTotal) return '';
                return `<div style="height:${(v / actTotal) * 100}%; background:${c.color};" title="${esc(c.name)}: ${fmtMin(v)}"></div>`;
              }).join('');
              const details = chartCats.filter((c) => (b.actual[c.id] || 0) > 0).map((c) => `${c.name} ${fmtMin(b.actual[c.id])}`).join(' · ');
              const caption = actTotal > 0
                ? (isPct
                    ? `${b.label} · Avg ${pctLbl}/day (${fmtMin(actTotal)} across ${b.days || 1}d)${details ? ` · ${details}` : ''}`
                    : `${b.label} · ${fmtMin(actTotal)} / ${fmtHr(b.capMin)}${unlogged > 0 ? ` (${fmtMin(unlogged)} unlogged)` : ' · full'}${details ? ` · ${details}` : ''}`)
                : (isPct ? `${b.label} · Avg 0%/day (0m across ${b.days || 1}d)` : `${b.label} · 0m / ${fmtHr(b.capMin)} logged`);
              const labelInside = barH >= 86;
              const barValTxt = isPct ? pctLbl : fmtHr(actTotal);
              return `
                <button type="button" data-cap="${esc(caption)}" onmouseenter="setReadout('stacked-readout', this.dataset.cap)" onclick="setReadout('stacked-readout', this.dataset.cap)" class="flex-1 h-full flex flex-col items-center justify-end group focus:outline-none">
                  <div class="relative w-full max-w-[44px] flex items-end rounded-t-lg overflow-hidden" style="height:${capH}%; background-color: color-mix(in srgb, var(--bg-subtle) 55%, transparent);">
                    ${actTotal > 0 ? `<div class="relative w-full rounded-t-md overflow-hidden flex flex-col-reverse bar-grow shadow-sm" style="height:${barH}%; min-height:2px;">${segs}</div>` : ''}
                    ${actTotal > 0 ? `<span class="absolute left-0 right-0 text-center text-[10px] font-mono tabular-nums leading-none pointer-events-none ${labelInside ? 'top-1.5 text-white drop-shadow' : 'text-muted group-hover:text-primary'}" style="${labelInside ? '' : `bottom: calc(${barH}% + 4px);`}">${barValTxt}</span>` : ''}
                  </div>
                </button>
              `;
            }).join('')}
          </div>
        </div>
        <div class="flex items-center gap-2 pt-2">
          <span class="min-w-[38px] pr-1 shrink-0"></span>
          <div class="flex-1 flex items-center justify-between gap-2 sm:gap-4 px-1">
            ${buckets.map((b) => `<span class="flex-1 text-center text-[11px] font-semibold text-muted truncate">${esc(b.label)}</span>`).join('')}
          </div>
        </div>
      </div>
    `;

    // 28-Day Consistency Heatmap (Focus tags ONLY; measured by time logged, not tasks done)
    const focusCatsForHm = getFocusCats();
    let hmFilter = state.heatmapFilter || 'focus';
    if (hmFilter !== 'focus' && !focusCatsForHm.some((c) => c.id === hmFilter)) {
      hmFilter = 'focus';
      state.heatmapFilter = 'focus';
    }
    const focusHmColor = '#0ea5e9';
    const hmCatsEl = document.getElementById('heatmap-filters');
    if (hmCatsEl) {
      const chips = [
        { id: 'focus', label: 'Focus', color: focusHmColor },
        ...focusCatsForHm.map((c) => ({ id: c.id, label: c.name, color: c.color }))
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

    const hmTagWord = hmFilter === 'focus' ? 'focus' : 'logged';
    const hmEl = document.getElementById('stats-heatmap');
    const hmDays = Array.from({ length: 28 }, (_, i) => {
      const k = getTodayKey(i - 27);
      const min = state.logs.filter((l) => l.date === k && hmMatchCat(l.categoryId)).reduce((s, l) => s + l.minutes, 0);
      const lvl = min >= 180 ? 4 : min >= 90 ? 3 : min >= 40 ? 2 : min > 0 ? 1 : 0;
      const dayLbl = parseDateKey(k).toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
      const lbl = `${dayLbl} · ${fmtMin(min)} ${hmTagWord}`;
      return `<button type="button" data-cap="${esc(lbl)}" onmouseenter="setReadout('heatmap-readout', this.dataset.cap)" onclick="setReadout('heatmap-readout', this.dataset.cap)" style="${hmStyleFor(lvl)}${k === today ? ` box-shadow: inset 0 0 0 2px ${hmColor};` : ''}" class="hm-cell aspect-square rounded-lg focus:outline-none" title="${esc(lbl)}" aria-label="${esc(lbl)}"></button>`;
    });
    hmEl.innerHTML = hmDays.join('');
    const todayMinHm = state.logs.filter((l) => l.date === today && hmMatchCat(l.categoryId)).reduce((s, l) => s + l.minutes, 0);
    setReadout('heatmap-readout', `Today · ${fmtMin(todayMinHm)} ${hmTagWord}`);

    // Tasks Completed vs Assigned Daily Comparison Chart (Last 7 days including Today, live updating)
    const tfAllBtn = document.getElementById('stats-tf-all');
    const tfImpBtn = document.getElementById('stats-tf-important');
    if (tfAllBtn) tfAllBtn.className = `px-2.5 py-1 rounded-md whitespace-nowrap ${statsTaskFilter === 'all' ? 'seg-active' : 'seg-idle'}`;
    if (tfImpBtn) tfImpBtn.className = `px-2.5 py-1 rounded-md whitespace-nowrap ${statsTaskFilter === 'important' ? 'seg-active' : 'seg-idle'}`;

    const tasksChartEl = document.getElementById('stats-tasks-chart');
    if (tasksChartEl) {
      const days = Array.from({ length: 7 }, (_, i) => {
        const dk = getTodayKey(i - 6);
        const dayTasks = allTasks.filter((t) =>
          taskAssignedOnDate(t, dk) && (statsTaskFilter === 'important' ? t.priority === 'important' : true)
        );
        const assigned = dayTasks.length;
        const done = dayTasks.filter((t) => taskDoneOnDate(t, dk)).length;
        const dObj = parseDateKey(dk);
        const isTodayBar = dk === today;
        return {
          dk,
          shortLabel: isTodayBar ? 'Today' : dObj.toLocaleDateString(undefined, { weekday: 'short' }),
          fullLabel: isTodayBar ? 'Today' : dObj.toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' }),
          assigned,
          done
        };
      });
      const maxTasks = Math.max(1, ...days.map((d) => d.assigned));

      tasksChartEl.innerHTML = `
        <div class="relative flex flex-col pt-2">
          <div class="relative flex items-stretch gap-2" style="height: 112px;">
            <div class="flex flex-col justify-between text-[10px] font-mono tabular-nums text-muted pr-1 shrink-0 select-none text-right min-w-[20px] leading-none">
              <span>${maxTasks}</span>
              <span>0</span>
            </div>
            <div class="relative flex-1 flex items-end justify-between gap-2 sm:gap-3 px-1 border-b app-divider" style="height: 112px;">
              ${days.map((d) => {
                const trackH = d.assigned > 0 ? Math.max(10, (d.assigned / maxTasks) * 100) : 0;
                const fillH = d.assigned > 0 && d.done > 0 ? (d.done / d.assigned) * 100 : 0;
                const cap = d.assigned > 0
                  ? `${d.fullLabel} · ${d.done} of ${d.assigned} completed`
                  : `${d.fullLabel} · No ${statsTaskFilter === 'important' ? 'important ' : ''}tasks assigned`;
                const countText = d.assigned > 0 ? `${d.done}/${d.assigned}` : '';
                return `
                  <button type="button" data-cap="${esc(cap)}" onmouseenter="setReadout('stats-tasks-readout', this.dataset.cap)" onclick="setReadout('stats-tasks-readout', this.dataset.cap)" class="flex-1 h-full flex flex-col items-center justify-end group focus:outline-none">
                    ${countText ? `<span class="text-[10px] font-mono tabular-nums mb-1 leading-none text-muted group-hover:text-primary">${countText}</span>` : ''}
                    ${d.assigned > 0
                      ? `<div class="relative w-full max-w-[38px] rounded-t-md overflow-hidden border app-divider flex items-end" style="height:${Math.min(82, trackH)}%; background-color: var(--bg-subtle);">
                          ${d.done > 0 ? `<div class="w-full bg-emerald-500 bar-grow" style="height:${fillH}%;"></div>` : ''}
                        </div>`
                      : `<div class="w-full max-w-[38px] h-[2px] rounded-full app-subtle opacity-60"></div>`}
                  </button>
                `;
              }).join('')}
            </div>
          </div>
          <div class="flex items-center gap-2 pt-2">
            <span class="min-w-[20px] pr-1 shrink-0"></span>
            <div class="flex-1 flex items-center justify-between gap-2 sm:gap-3 px-1">
              ${days.map((d) => `<span class="flex-1 text-center text-[11px] font-semibold text-muted truncate">${esc(d.shortLabel)}</span>`).join('')}
            </div>
          </div>
        </div>
      `;
      const lastD = days[days.length - 1];
      const defText = lastD.assigned > 0
        ? `${lastD.fullLabel} · ${lastD.done} of ${lastD.assigned} completed`
        : `${lastD.fullLabel} · No ${statsTaskFilter === 'important' ? 'important ' : ''}tasks assigned`;
      setReadout('stats-tasks-readout', defText);

      // Trend feedback when past 7 days completion rate is under 50%
      const totalAssigned = days.reduce((s, d) => s + d.assigned, 0);
      const totalDone = days.reduce((s, d) => s + d.done, 0);
      const fbEl = document.getElementById('stats-tasks-feedback');
      if (fbEl) {
        if (totalAssigned > 0 && (totalDone / totalAssigned) < 0.5) {
          const pct = Math.round((totalDone / totalAssigned) * 100);
          fbEl.className = 'alert-card alert-warn rounded-2xl px-3.5 py-3 flex items-center gap-3';
          fbEl.innerHTML = `
            <div class="w-8 h-8 rounded-xl bg-amber-500/15 text-amber-500 flex items-center justify-center shrink-0">
              <i data-lucide="trending-down" class="w-4 h-4"></i>
            </div>
            <div class="min-w-0 flex-1">
              <div class="flex flex-wrap items-center gap-x-2 gap-y-0.5">
                <span class="text-xs font-bold text-primary">Below 50% this week</span>
                <span class="text-[11px] font-mono tabular-nums font-semibold text-amber-500">${pct}% · ${totalDone}/${totalAssigned}</span>
              </div>
              <div class="text-xs text-secondary mt-0.5">Try a smaller daily list or start your first task earlier.</div>
            </div>
          `;
        } else {
          fbEl.className = 'hidden';
          fbEl.innerHTML = '';
        }
      }
    }

    // Category Breakdown & Weekly Pace Table — shared grid columns so every progress bar matches width and expands for the longest text
    const limRows = evalLimits().filter((r) => r.hasAnyLimit);
    document.getElementById('stats-limits-list').innerHTML = limRows.length ? `
      <div class="overflow-x-auto">
        <div class="grid gap-x-3 sm:gap-x-5 items-center text-xs" style="grid-template-columns: minmax(96px, 1fr) auto max-content;">
          <div class="pb-2 text-[11px] font-semibold text-muted">Category</div>
          <div class="pb-2 text-[11px] font-semibold text-muted text-right whitespace-nowrap">Logged</div>
          <div class="pb-2 pl-5 sm:pl-9 text-[11px] font-semibold text-muted text-right whitespace-nowrap">Weekly Pace</div>
          ${limRows.map((r, i) => {
            const pMin = state.logs.filter((l) => l.categoryId === r.cat.id && inScope(l.date)).reduce((s, l) => s + l.minutes, 0);
            const denom = Math.max(r.denomH || 0, r.actualH > 0 && r.status === 'exceeded' ? r.actualH : 1, 1);
            const pct = Math.min(100, (r.actualH / denom) * 100);
            const tone = r.status === 'exceeded' ? 'text-rose-500'
              : (r.status === 'approaching' || r.status === 'behind') ? 'text-amber-500'
              : r.status === 'below' ? 'text-sky-500'
              : 'text-emerald-500';
            const barCol = r.status === 'exceeded' ? '#f43f5e' : (r.status === 'approaching' ? '#f59e0b' : r.cat.color);
            return `
              ${i > 0 ? `<div class="col-span-3 border-t app-divider"></div>` : ''}
              <div class="py-3 flex items-center gap-2 min-w-0">
                <span class="w-2.5 h-2.5 rounded-full shrink-0" style="background:${r.cat.color}"></span>
                <span class="font-semibold truncate">${esc(r.cat.name)}</span>
              </div>
              <div class="py-3 text-right font-mono tabular-nums font-semibold text-primary whitespace-nowrap">${fmtMin(pMin)}<span class="block text-[10px] font-normal text-muted">${fmtMin(Math.round(pMin / scopeDays))}/d</span></div>
              <div class="py-3 pl-5 sm:pl-9 space-y-1.5 w-full min-w-[148px]">
                <div class="flex items-center justify-end gap-2 text-[10.5px] sm:text-[11px] whitespace-nowrap leading-none">
                  <span class="font-semibold ${tone}">${esc(r.statusLabel)}</span>
                  <span class="font-mono tabular-nums text-muted text-right">${esc(r.paceText)}</span>
                </div>
                <div class="w-full h-1.5 rounded-full app-subtle overflow-hidden">
                  <div class="h-full rounded-full transition-all duration-300" style="width:${pct}%; background:${barCol};"></div>
                </div>
              </div>
            `;
          }).join('')}
        </div>
      </div>
    ` : `<p class="py-5 text-center text-xs text-muted">Set a target, min, or max in Plan → Weekly Limits to track pace here.</p>`;

    // Time Split — Proportional Rectangle Area Chart (Treemap)
    const sliceData = cats.map((c) => ({
      c,
      min: scopedLogs.filter((l) => l.categoryId === c.id).reduce((s, l) => s + l.minutes, 0)
    })).filter((x) => x.min > 0).sort((a, b) => b.min - a.min);
    const grand = sliceData.reduce((s, x) => s + x.min, 0);
    const splitTotalEl = document.getElementById('stats-split-total');
    if (splitTotalEl) splitTotalEl.textContent = grand > 0 ? fmtHr(grand) : '0h';

    const treemapEl = document.getElementById('stats-treemap');
    const treemapReadoutEl = document.getElementById('stats-treemap-readout');
    const splitSummaryEl = document.getElementById('stats-split-summary');

    if (treemapEl) {
      if (!grand || !sliceData.length) {
        treemapEl.innerHTML = `<p class="text-xs text-muted py-8 text-center">No time logged in this period</p>`;
        if (treemapReadoutEl) treemapReadoutEl.textContent = '';
      } else {
        const rects = [];
        const layout = (items, x, y, w, h) => {
          if (!items.length) return;
          if (items.length === 1) {
            rects.push({ ...items[0], x, y, w, h });
            return;
          }
          const sum = items.reduce((s, it) => s + it.min, 0);
          let acc = 0;
          let split = 1;
          let bestDiff = Infinity;
          for (let i = 0; i < items.length - 1; i++) {
            acc += items[i].min;
            const diff = Math.abs(acc - sum / 2);
            if (diff < bestDiff) {
              bestDiff = diff;
              split = i + 1;
            }
          }
          const leftItems = items.slice(0, split);
          const rightItems = items.slice(split);
          const leftSum = leftItems.reduce((s, it) => s + it.min, 0);
          const ratio = sum > 0 ? leftSum / sum : 0.5;
          if (w >= h) {
            const lw = w * ratio;
            layout(leftItems, x, y, lw, h);
            layout(rightItems, x + lw, y, w - lw, h);
          } else {
            const lh = h * ratio;
            layout(leftItems, x, y, w, lh);
            layout(rightItems, x, y + lh, w, h - lh);
          }
        };
        layout(sliceData, 0, 0, 100, 100);

        const tiles = rects.map((r) => {
          const pct = Math.round((r.min / grand) * 100);
          const cap = `${r.c.name} · ${fmtMin(r.min)} (${pct}%)`;
          return `
            <button type="button" data-cap="${esc(cap)}" onmouseenter="setReadout('stats-treemap-readout', this.dataset.cap)" onclick="setReadout('stats-treemap-readout', this.dataset.cap)" aria-label="${esc(cap)}" title="${esc(cap)}" class="absolute p-[2px] focus:outline-none group" style="left:${r.x.toFixed(2)}%; top:${r.y.toFixed(2)}%; width:${r.w.toFixed(2)}%; height:${r.h.toFixed(2)}%;">
              <div class="w-full h-full rounded-lg transition-all group-hover:brightness-110" style="background-color:${r.c.color};"></div>
            </button>
          `;
        }).join('');

        treemapEl.innerHTML = `<div class="relative w-full h-[210px] sm:h-[230px]">${tiles}</div>`;
        if (treemapReadoutEl) treemapReadoutEl.textContent = 'Tap or hover a rectangle to inspect';
      }
    }

    if (splitSummaryEl) {
      splitSummaryEl.innerHTML = grand > 0
        ? sliceData.map((x) => `
            <span class="inline-flex items-center gap-1.5 whitespace-nowrap">
              <span class="w-2.5 h-2.5 rounded-full shrink-0" style="background:${x.c.color}"></span>
              <span class="text-secondary font-medium">${esc(x.c.name)}</span>
              <span class="font-mono tabular-nums text-muted">${Math.round((x.min / grand) * 100)}%</span>
            </span>
          `).join('')
        : `<span class="text-muted">No share breakdown yet</span>`;
    }
    renderTrackedTrends();
    renderTrackedTags();
  }

  // ==================== STATS: TRACKED CATEGORY TREND LINE CHARTS ====================
  function openTrackCategoryModal() {
    AudioFX.click();
    const tracked = new Set(state.trackedCatIds || []);
    const avail = state.categories.filter((c) => !tracked.has(c.id));
    if (!avail.length) {
      showToast('All categories are already tracked', '', null, 2000);
      return;
    }
    openModal(`
      <div class="space-y-4">
        <h3 class="text-lg font-bold pr-8">Track Category Trend</h3>
        <p class="text-xs text-secondary leading-relaxed">Pin any category to watch its daily hours as a line chart against your daily target.</p>
        <div class="space-y-2">
          ${avail.map((c) => `
            <button type="button" onclick="addTrackedCategory('${c.id}')" class="w-full px-3.5 py-2.5 rounded-xl app-subtle hover:opacity-90 flex items-center justify-between gap-2 text-left">
              <span class="flex items-center gap-2.5 text-sm font-semibold">
                <span class="w-3 h-3 rounded-full shrink-0" style="background:${c.color}"></span>
                <span>${esc(c.name)}</span>
              </span>
              <span class="text-xs font-semibold text-accent">+ Track</span>
            </button>
          `).join('')}
        </div>
      </div>
    `);
  }

  function addTrackedCategory(catId) {
    if (!Array.isArray(state.trackedCatIds)) state.trackedCatIds = [];
    if (!state.trackedCatIds.includes(catId)) state.trackedCatIds.push(catId);
    if (state.trackedTargets[catId] === undefined) {
      const cat = getCat(catId);
      state.trackedTargets[catId] = cat.targetH > 0 ? Number((cat.targetH / 7).toFixed(1)) : 2;
    }
    if (!state.trackedPeriods[catId]) state.trackedPeriods[catId] = '7d';
    saveState();
    closeModal();
    AudioFX.click();
    renderStats();
  }

  function removeTrackedCategory(catId) {
    state.trackedCatIds = (state.trackedCatIds || []).filter((id) => id !== catId);
    saveState();
    AudioFX.click();
    renderStats();
  }

  function setTrackedPeriod(catId, period) {
    if (!state.trackedPeriods) state.trackedPeriods = {};
    state.trackedPeriods[catId] = period === '30d' ? '30d' : '7d';
    saveState();
    AudioFX.click();
    renderStats();
  }

  function setTrackedTarget(catId, raw) {
    if (!state.trackedTargets) state.trackedTargets = {};
    state.trackedTargets[catId] = Math.max(0, Math.min(24, Number(raw) || 0));
    saveState();
    renderStats();
  }

  function renderTrackedTrends() {
    const wrap = document.getElementById('tracked-trends-list');
    if (!wrap) return;
    const validIds = (state.trackedCatIds || []).filter((id) => state.categories.some((c) => c.id === id));
    if (validIds.length !== (state.trackedCatIds || []).length) state.trackedCatIds = validIds;

    if (!validIds.length) {
      wrap.innerHTML = `<div class="app-surface rounded-2xl p-5 text-center text-xs text-muted">Pin a category like Sleep or Study to track daily trends against a target line.</div>`;
      return;
    }

    wrap.innerHTML = validIds.map((catId) => {
      const c = getCat(catId);
      const period = state.trackedPeriods?.[catId] === '30d' ? '30d' : '7d';
      const days = period === '30d' ? 30 : 7;
      const targetH = Number(state.trackedTargets?.[catId] ?? 0);

      const pts = Array.from({ length: days }, (_, i) => {
        const dk = getTodayKey(i - (days - 1));
        const min = state.logs.filter((l) => l.date === dk && l.categoryId === catId).reduce((s, l) => s + l.minutes, 0);
        return {
          dk,
          min,
          hrs: min / 60,
          label: parseDateKey(dk).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })
        };
      });

      const maxVal = Math.max(targetH > 0 ? targetH * 1.25 : 2, ...pts.map((p) => p.hrs), 1);
      const W = 520, H = 156;
      const padL = 34, padR = 12, padT = 14, padB = 26;
      const chartW = W - padL - padR;
      const chartH = H - padT - padB;
      const xOf = (i) => padL + (days <= 1 ? chartW / 2 : (i / (days - 1)) * chartW);
      const yOf = (h) => padT + chartH - (Math.min(maxVal, h) / maxVal) * chartH;

      const linePath = pts.map((p, i) => `${i === 0 ? 'M' : 'L'} ${xOf(i).toFixed(1)} ${yOf(p.hrs).toFixed(1)}`).join(' ');
      const areaPath = `${linePath} L ${xOf(days - 1).toFixed(1)} ${(padT + chartH).toFixed(1)} L ${xOf(0).toFixed(1)} ${(padT + chartH).toFixed(1)} Z`;

      const targetLineSvg = targetH > 0 ? `
        <line x1="${padL}" y1="${yOf(targetH).toFixed(1)}" x2="${W - padR}" y2="${yOf(targetH).toFixed(1)}" stroke="#f59e0b" stroke-width="1.6" stroke-dasharray="5 4" />
        <text x="${W - padR}" y="${Math.max(10, yOf(targetH) - 4).toFixed(1)}" text-anchor="end" fill="#f59e0b" font-size="9.5" font-weight="700" font-family="JetBrains Mono, monospace">Target ${targetH}h</text>
      ` : '';

      const dotsSvg = pts.map((p, i) => {
        const cap = `${p.label} · ${fmtMin(p.min)}${targetH > 0 ? ` / ${targetH}h target` : ''}`;
        const r = period === '30d' ? (p.min > 0 ? 3.2 : 2) : 4.2;
        return `<circle cx="${xOf(i).toFixed(1)}" cy="${yOf(p.hrs).toFixed(1)}" r="${r}" fill="${p.min > 0 ? c.color : 'var(--bg-subtle)'}" stroke="${c.color}" stroke-width="1.5" class="cursor-pointer" data-cap="${esc(cap)}" onmouseenter="setReadout('trend-readout-${c.id}', this.dataset.cap)" onclick="setReadout('trend-readout-${c.id}', this.dataset.cap)"><title>${esc(cap)}</title></circle>`;
      }).join('');

      const avgMin = Math.round(pts.reduce((s, p) => s + p.min, 0) / days);
      const firstLbl = pts[0].label;
      const midLbl = pts[Math.floor(days / 2)].label;
      const lastLbl = 'Today';

      return `
        <div class="app-surface rounded-2xl p-4 sm:p-5 space-y-3 min-w-0">
          <div class="flex flex-wrap items-center justify-between gap-2 pb-2 border-b app-divider">
            <div class="flex items-center gap-2 min-w-0">
              <span class="w-2.5 h-2.5 rounded-full shrink-0" style="background:${c.color}"></span>
              <div class="flex items-baseline gap-2 min-w-0">
                <span class="text-sm font-bold leading-5 truncate">${esc(c.name)}</span>
                <span class="text-xs font-medium leading-5 tabular-nums text-muted whitespace-nowrap shrink-0">avg ${fmtMin(avgMin)}/d</span>
              </div>
            </div>
            <div class="flex items-center gap-2 shrink-0">
              <label class="flex items-center gap-1 text-[11px] text-muted">
                <span>Goal</span>
                <input type="number" min="0" max="24" step="0.5" value="${targetH}" onchange="setTrackedTarget('${c.id}', this.value)" aria-label="Daily target hours for ${esc(c.name)}" class="app-input w-14 min-h-[28px] px-1.5 rounded-lg text-[11px] font-mono text-center text-primary" />
                <span>h</span>
              </label>
              <div class="flex items-center gap-0.5 p-0.5 rounded-lg app-subtle text-[11px] font-semibold">
                <button type="button" onclick="setTrackedPeriod('${c.id}','7d')" class="px-2 py-0.5 rounded-md ${period === '7d' ? 'seg-active' : 'seg-idle'}">7D</button>
                <button type="button" onclick="setTrackedPeriod('${c.id}','30d')" class="px-2 py-0.5 rounded-md ${period === '30d' ? 'seg-active' : 'seg-idle'}">30D</button>
              </div>
              <button type="button" onclick="removeTrackedCategory('${c.id}')" aria-label="Remove tracked category" class="min-h-[28px] min-w-[28px] rounded-lg text-muted hover:text-rose-500 flex items-center justify-center"><i data-lucide="x" class="w-3.5 h-3.5"></i></button>
            </div>
          </div>
          <div class="w-full overflow-hidden">
            <svg viewBox="0 0 ${W} ${H}" class="w-full h-auto block" role="img" aria-label="${esc(c.name)} trend chart">
              <line x1="${padL}" y1="${padT}" x2="${W - padR}" y2="${padT}" stroke="var(--grid-line)" stroke-width="1" />
              <line x1="${padL}" y1="${(padT + chartH / 2).toFixed(1)}" x2="${W - padR}" y2="${(padT + chartH / 2).toFixed(1)}" stroke="var(--grid-line)" stroke-width="1" />
              <line x1="${padL}" y1="${padT + chartH}" x2="${W - padR}" y2="${padT + chartH}" stroke="var(--border)" stroke-width="1" />
              <text x="${padL - 6}" y="${padT + 4}" text-anchor="end" fill="var(--text-muted)" font-size="9.5" font-family="JetBrains Mono, monospace">${maxVal.toFixed(1)}h</text>
              <text x="${padL - 6}" y="${(padT + chartH / 2 + 3).toFixed(1)}" text-anchor="end" fill="var(--text-muted)" font-size="9.5" font-family="JetBrains Mono, monospace">${(maxVal / 2).toFixed(1)}h</text>
              <text x="${padL - 6}" y="${padT + chartH + 3}" text-anchor="end" fill="var(--text-muted)" font-size="9.5" font-family="JetBrains Mono, monospace">0h</text>
              <path d="${areaPath}" fill="${c.color}" fill-opacity="0.14" />
              <path d="${linePath}" fill="none" stroke="${c.color}" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" />
              ${targetLineSvg}
              ${dotsSvg}
              <text x="${padL}" y="${H - 6}" text-anchor="start" fill="var(--text-muted)" font-size="9.5" font-family="JetBrains Mono, monospace">${firstLbl}</text>
              <text x="${padL + chartW / 2}" y="${H - 6}" text-anchor="middle" fill="var(--text-muted)" font-size="9.5" font-family="JetBrains Mono, monospace">${midLbl}</text>
              <text x="${W - padR}" y="${H - 6}" text-anchor="end" fill="var(--text-muted)" font-size="9.5" font-family="JetBrains Mono, monospace">${lastLbl}</text>
            </svg>
          </div>
          <div id="trend-readout-${c.id}" class="text-[11px] font-mono tabular-nums text-muted min-h-[15px]">Hover or tap any point · Today ${fmtMin(pts[pts.length - 1].min)}</div>
        </div>
      `;
    }).join('');
    refreshIcons();
  }

  // ==================== TAGS & TRACKED TAG CHARTS ====================
  function cleanTagLabel(raw) {
    return String(raw || '').trim().replace(/^#+/, '').replace(/\s+/g, ' ').slice(0, 28);
  }

  function normalizeTagName(raw) {
    return cleanTagLabel(raw).toLowerCase();
  }

  function displayTagName(raw) {
    const def = getTagDef(raw);
    const label = cleanTagLabel((def && def.label) || raw);
    if (!label) return '';
    return label === label.toLowerCase() ? label.charAt(0).toUpperCase() + label.slice(1) : label;
  }

  function parseTagsInput(raw) {
    const seen = new Set();
    const out = [];
    String(raw || '').split(',').forEach((item) => {
      const label = cleanTagLabel(item);
      const key = label.toLowerCase();
      if (!key || seen.has(key)) return;
      seen.add(key);
      out.push(label);
    });
    return out.slice(0, 8);
  }

  function getTagDef(tagName) {
    const key = normalizeTagName(tagName);
    if (!Array.isArray(state.tagDefs)) state.tagDefs = [];
    return state.tagDefs.find((d) => normalizeTagName(d.name) === key) || null;
  }

  function ensureTagDefExists(tagName) {
    const label = cleanTagLabel(tagName);
    const key = label.toLowerCase();
    if (!key) return null;
    if (!Array.isArray(state.tagDefs)) state.tagDefs = [];
    let def = state.tagDefs.find((d) => normalizeTagName(d.name) === key);
    if (!def) {
      const col = PALETTE[(state.tagDefs.length + 3) % PALETTE.length];
      def = { name: key, label, color: col, watch: false, demoteMsg: '' };
      state.tagDefs.push(def);
    } else if (label !== label.toLowerCase() && (!def.label || def.label === def.label.toLowerCase())) {
      def.label = label;
    } else if (!def.label) {
      def.label = label;
    }
    return def;
  }

  function getAllKnownTags() {
    const set = new Set();
    (state.tagDefs || []).forEach((d) => { if (d && d.name) set.add(normalizeTagName(d.name)); });
    state.logs.forEach((l) => {
      if (Array.isArray(l.tags)) l.tags.forEach((tg) => { const n = normalizeTagName(tg); if (n) set.add(n); });
    });
    return [...set].filter(Boolean).sort();
  }

  function getSuggestedTags() {
    const dismissed = new Set(Array.isArray(state.dismissedTagSuggestions) ? state.dismissedTagSuggestions.map((x) => normalizeTagName(x)) : []);
    return getAllKnownTags().filter((tg) => !dismissed.has(tg));
  }

  function deleteTagSuggestion(tagName, inputId) {
    const key = normalizeTagName(tagName);
    if (!key) return;
    if (!Array.isArray(state.dismissedTagSuggestions)) state.dismissedTagSuggestions = [];
    if (!state.dismissedTagSuggestions.includes(key)) state.dismissedTagSuggestions.push(key);
    saveState();
    AudioFX.click();
    const wrap = document.getElementById(`tag-chips-${inputId}`);
    if (wrap) {
      wrap.outerHTML = renderTagSuggestionChipsHtml(inputId);
      refreshIcons();
    }
  }

  function renderTagSuggestionChipsHtml(inputId) {
    const suggested = getSuggestedTags();
    if (!suggested.length) return `<div id="tag-chips-${inputId}" class="hidden"></div>`;
    return `
      <div id="tag-chips-${inputId}" class="flex flex-wrap gap-1 pt-1">
        ${suggested.slice(0, 12).map((tg) => {
          const td = getTagDef(tg);
          const isWatch = td && (td.watch || td.demoteMsg);
          const shown = displayTagName(tg);
          return `<span class="inline-flex items-center rounded-md app-subtle text-[11px] font-medium overflow-hidden"><button type="button" data-inp="${inputId}" data-tag="${esc(shown)}" onclick="toggleTagChipInInput(this.dataset.inp, this.dataset.tag)" class="pl-2 pr-1 py-0.5 ${isWatch ? 'text-rose-500' : 'text-secondary'} hover:text-primary">${esc(shown)}</button><button type="button" data-inp="${inputId}" data-tag="${esc(shown)}" onclick="deleteTagSuggestion(this.dataset.tag, this.dataset.inp)" aria-label="Delete suggestion ${esc(shown)}" title="Remove suggestion" class="pr-1.5 pl-0.5 py-0.5 text-muted hover:text-rose-500 flex items-center justify-center"><i data-lucide="x" class="w-3 h-3"></i></button></span>`;
        }).join('')}
      </div>
    `;
  }

  function tagPickerHtml(inputId, selectedTags = []) {
    const val = selectedTags.map((tg) => displayTagName(tg)).join(', ');
    return `
      <div class="space-y-1">
        <label for="${inputId}" class="block text-xs font-medium text-muted">Tags (optional, comma-separated)</label>
        <input id="${inputId}" type="text" maxlength="120" value="${esc(val)}" placeholder="e.g. Doomscrolling, Reading" class="app-input w-full min-h-[38px] px-3 rounded-xl text-xs" />
        ${renderTagSuggestionChipsHtml(inputId)}
      </div>
    `;
  }

  function toggleTagChipInInput(inputId, tagName) {
    const inp = document.getElementById(inputId);
    if (!inp) return;
    const cur = parseTagsInput(inp.value);
    const key = normalizeTagName(tagName);
    const exists = cur.some((x) => normalizeTagName(x) === key);
    const next = exists ? cur.filter((x) => normalizeTagName(x) !== key) : [...cur, cleanTagLabel(tagName)];
    inp.value = next.join(', ');
    AudioFX.click();
  }

  function maybeShowTagDemoteModal(tags, dateKey) {
    const hit = (tags || []).map((tg) => getTagDef(tg)).find((d) => d && (d.watch || (d.demoteMsg && d.demoteMsg.trim())));
    if (!hit) return false;
    const hitKey = normalizeTagName(hit.name);
    const hitLabel = displayTagName(hit.name);
    const today = dateKey || getTodayKey(0);
    const wkSet = new Set(getWeekKeys(today));
    const tagLogsToday = state.logs.filter((l) => l.date === today && Array.isArray(l.tags) && l.tags.some((tg) => normalizeTagName(tg) === hitKey));
    const tagLogsWk = state.logs.filter((l) => wkSet.has(l.date) && Array.isArray(l.tags) && l.tags.some((tg) => normalizeTagName(tg) === hitKey));
    const todayMin = tagLogsToday.reduce((s, l) => s + l.minutes, 0);
    const wkMin = tagLogsWk.reduce((s, l) => s + l.minutes, 0);
    const msg = (hit.demoteMsg || '').trim() || `You logged ${hitLabel}. Pause and ask if this is worth repeating today.`;

    AudioFX.warn();
    openModal(`
      <div class="space-y-4 py-1 text-center">
        <div class="w-12 h-12 rounded-2xl bg-rose-500/12 text-rose-500 flex items-center justify-center mx-auto">
          <i data-lucide="alert-triangle" class="w-6 h-6"></i>
        </div>
        <div>
          <div class="text-xs font-semibold text-rose-500">${esc(hitLabel)} · Habit check</div>
          <h3 class="text-lg font-bold mt-1 leading-snug">${esc(msg)}</h3>
        </div>
        <div class="grid grid-cols-2 gap-2.5 text-left">
          <div class="rounded-xl p-3 app-subtle">
            <div class="text-[11px] text-muted">Today</div>
            <div class="text-sm font-bold font-mono tabular-nums mt-0.5">${tagLogsToday.length}× · ${fmtMin(todayMin)}</div>
          </div>
          <div class="rounded-xl p-3 app-subtle">
            <div class="text-[11px] text-muted">This week</div>
            <div class="text-sm font-bold font-mono tabular-nums mt-0.5">${tagLogsWk.length}× · ${fmtMin(wkMin)}</div>
          </div>
        </div>
        <button type="button" onclick="closeModal()" class="w-full min-h-[42px] rounded-xl text-sm font-semibold text-white bg-rose-500 hover:bg-rose-400">Got it</button>
      </div>
    `);
    return true;
  }

  function openTrackTagModal() {
    AudioFX.click();
    const tracked = new Set((state.trackedTags || []).map(normalizeTagName));
    const avail = getAllKnownTags().filter((tg) => !tracked.has(tg));
    const availRows = avail.map((tg) => {
      const td = getTagDef(tg);
      const col = td?.color || '#f43f5e';
      const shown = displayTagName(tg);
      return `
        <button type="button" data-tag="${esc(shown)}" onclick="addTrackedTag(this.dataset.tag)" class="w-full px-3.5 py-2.5 rounded-xl app-subtle hover:opacity-90 flex items-center justify-between gap-2 text-left">
          <span class="inline-flex items-center gap-2 text-sm font-semibold leading-none">
            <span class="w-2.5 h-2.5 rounded-full shrink-0" style="background:${col}"></span>
            <span>${esc(shown)}</span>
            ${td?.watch ? '<span class="text-[10px] font-semibold text-rose-500">watch</span>' : ''}
          </span>
          <span class="text-xs font-semibold text-accent">+ Track</span>
        </button>
      `;
    }).join('');
    openModal(`
      <div class="space-y-4">
        <div class="pr-8">
          <h3 class="text-lg font-bold">Track Tag</h3>
          <p class="text-xs text-secondary mt-0.5 leading-relaxed">Monitor specific habits as a long-term heatmap separate from your category bars. Add a feedback message to discourage habits when logged.</p>
        </div>
        <form onsubmit="handleAddTrackedTagSubmit(event)" class="space-y-2.5 p-3 rounded-xl app-subtle">
          <input id="new-track-tag-name" type="text" required maxlength="28" placeholder="Tag name (e.g. Doomscrolling)" class="app-input w-full min-h-[38px] px-3 rounded-lg text-xs font-semibold" />
          <label class="flex items-center gap-2 text-xs text-secondary cursor-pointer">
            <input id="new-track-tag-watch" type="checkbox" class="app-checkbox w-4 h-4 shrink-0" />
            <span>Show negative feedback when logged</span>
          </label>
          <input id="new-track-tag-msg" type="text" maxlength="100" placeholder="Custom message (optional)" class="app-input w-full min-h-[36px] px-3 rounded-lg text-xs" />
          <button type="submit" class="w-full min-h-[38px] rounded-lg text-xs font-semibold text-white" style="background: linear-gradient(135deg, var(--accent), var(--accent-2));">Add & Track Tag</button>
        </form>
        ${avail.length ? `<div class="space-y-1.5"><div class="text-[11px] font-semibold text-muted">Existing tags</div><div class="space-y-1.5 max-h-44 overflow-y-auto">${availRows}</div></div>` : ''}
      </div>
    `);
  }

  function handleAddTrackedTagSubmit(e) {
    e.preventDefault();
    const label = cleanTagLabel(document.getElementById('new-track-tag-name')?.value || '');
    if (!label) return;
    const watch = Boolean(document.getElementById('new-track-tag-watch')?.checked);
    const demoteMsg = (document.getElementById('new-track-tag-msg')?.value || '').trim();
    const def = ensureTagDefExists(label);
    if (def) {
      def.label = label;
      def.watch = watch || Boolean(demoteMsg);
      def.demoteMsg = demoteMsg;
      if (def.watch) def.color = '#f43f5e';
    }
    addTrackedTag(label);
  }

  function addTrackedTag(rawTag) {
    const label = cleanTagLabel(rawTag);
    const tag = label.toLowerCase();
    if (!tag) return;
    ensureTagDefExists(label);
    if (!Array.isArray(state.trackedTags)) state.trackedTags = [];
    if (!state.trackedTags.some((t) => normalizeTagName(t) === tag)) state.trackedTags.push(tag);
    if (!state.trackedTagPeriods) state.trackedTagPeriods = {};
    state.trackedTagPeriods[tag] = '24w';
    saveState();
    closeModal();
    AudioFX.click();
    renderStats();
  }

  function removeTrackedTag(tag) {
    const key = normalizeTagName(tag);
    state.trackedTags = (state.trackedTags || []).filter((t) => normalizeTagName(t) !== key);
    saveState();
    AudioFX.click();
    renderStats();
  }

  function setTrackedTagPeriod(tag) {
    const key = normalizeTagName(tag);
    if (!state.trackedTagPeriods) state.trackedTagPeriods = {};
    state.trackedTagPeriods[key] = '24w';
    saveState();
    AudioFX.click();
    renderStats();
  }

  function openEditTagDefModal(rawTag) {
    const tag = normalizeTagName(rawTag);
    const def = ensureTagDefExists(rawTag);
    if (!def) return;
    const shown = displayTagName(tag);
    AudioFX.click();
    openModal(`
      <form onsubmit="handleSaveTagDef(event, '${esc(tag)}')" class="space-y-4">
        <h3 class="text-lg font-bold pr-8">Edit ${esc(shown)}</h3>
        <label class="block space-y-1">
          <span class="block text-xs font-semibold text-muted">Display name</span>
          <input id="edit-tag-label" type="text" maxlength="28" value="${esc(shown)}" class="app-input w-full min-h-[38px] px-3 rounded-xl text-xs font-semibold" />
        </label>
        <label class="flex items-center gap-2.5 text-sm font-medium cursor-pointer">
          <input id="edit-tag-watch" type="checkbox" ${def.watch ? 'checked' : ''} class="app-checkbox w-4 h-4 shrink-0" />
          <span>Show negative feedback when logged</span>
        </label>
        <label class="block space-y-1">
          <span class="block text-xs font-semibold text-muted">Negative feedback message</span>
          <input id="edit-tag-msg" type="text" maxlength="100" value="${esc(def.demoteMsg || '')}" placeholder="e.g. Close the feed and protect your momentum" class="app-input w-full min-h-[40px] px-3 rounded-xl text-xs" />
        </label>
        <div class="flex gap-2">
          <button type="submit" class="flex-1 min-h-[42px] rounded-xl text-sm font-medium text-white" style="background: linear-gradient(135deg, var(--accent), var(--accent-2));">Save</button>
          <button type="button" onclick="closeModal()" class="min-h-[42px] px-4 rounded-xl app-subtle text-xs font-semibold text-secondary">Cancel</button>
        </div>
      </form>
    `);
  }

  function handleSaveTagDef(e, rawTag) {
    e.preventDefault();
    const def = ensureTagDefExists(rawTag);
    if (!def) return;
    const newLabel = cleanTagLabel(document.getElementById('edit-tag-label')?.value || '');
    if (newLabel && normalizeTagName(newLabel) === normalizeTagName(def.name)) {
      def.label = newLabel;
    }
    const watch = Boolean(document.getElementById('edit-tag-watch')?.checked);
    const msg = (document.getElementById('edit-tag-msg')?.value || '').trim();
    def.watch = watch || Boolean(msg);
    def.demoteMsg = msg;
    if (def.watch && def.color === '#6366f1') def.color = '#f43f5e';
    saveState();
    closeModal();
    AudioFX.click();
    renderAll();
    showToast(`Updated ${displayTagName(def.name)}`, '', null, 1800, 'success');
  }

  function renderTrackedTags() {
    const wrap = document.getElementById('tracked-tags-list');
    if (!wrap) return;
    const tags = (state.trackedTags || []).map(normalizeTagName).filter(Boolean);
    if (!tags.length) {
      wrap.innerHTML = '';
      return;
    }
    wrap.innerHTML = tags.map((tag) => {
      const def = ensureTagDefExists(tag);
      const shown = displayTagName(tag);
      const weeks = 24;
      const days = weeks * 7;
      const cellColor = def.watch ? '#f43f5e' : (def.color || '#6366f1');

      const pts = Array.from({ length: days }, (_, i) => {
        const dk = getTodayKey(i - (days - 1));
        const dayLogs = state.logs.filter((l) => l.date === dk && Array.isArray(l.tags) && l.tags.some((tg) => normalizeTagName(tg) === tag));
        return {
          dk,
          count: dayLogs.length,
          min: dayLogs.reduce((s, l) => s + l.minutes, 0),
          label: parseDateKey(dk).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })
        };
      });

      const totalMin = pts.reduce((s, p) => s + p.min, 0);
      const totalCnt = pts.reduce((s, p) => s + p.count, 0);
      const activeDays = pts.filter((p) => p.min > 0).length;
      const maxMin = Math.max(30, ...pts.map((p) => p.min));
      const safeId = tag.replace(/[^a-z0-9]/g, '_');

      // Group into columns of 7 days (GitHub-style long-term activity heatmap)
      const colsHtml = Array.from({ length: weeks }, (_, w) => {
        const slice = pts.slice(w * 7, w * 7 + 7);
        return `<div class="flex flex-col gap-1 flex-1 min-w-0">${slice.map((p) => {
          let bg = 'var(--bg-subtle)';
          if (p.min > 0) {
            const ratio = p.min / maxMin;
            const pct = ratio <= 0.25 ? 30 : ratio <= 0.55 ? 55 : ratio <= 0.8 ? 78 : 100;
            bg = `color-mix(in srgb, ${cellColor} ${pct}%, var(--bg-subtle))`;
          }
          const cap = `${p.label} · ${p.count}× · ${fmtMin(p.min)}`;
          return `<button type="button" data-cap="${esc(cap)}" onmouseenter="setReadout('tag-readout-${safeId}', this.dataset.cap)" onclick="setReadout('tag-readout-${safeId}', this.dataset.cap)" title="${esc(cap)}" aria-label="${esc(cap)}" class="w-full aspect-square rounded-[4px] transition-transform hover:scale-110 focus:outline-none" style="background:${bg};"></button>`;
        }).join('')}</div>`;
      }).join('');

      const firstLbl = pts[0].label;
      const lastLbl = 'Today';
      const todayPt = pts[pts.length - 1];
      return `
        <div class="app-surface rounded-2xl p-4 sm:p-5 space-y-3 min-w-0">
          <div class="flex flex-wrap items-center justify-between gap-2 pb-2.5 border-b app-divider">
            <div class="flex items-center gap-2 min-w-0">
              <span class="w-2.5 h-2.5 rounded-full shrink-0" style="background:${cellColor}"></span>
              <div class="flex items-baseline gap-2 min-w-0">
                <span class="text-sm font-bold leading-5 truncate">${esc(shown)}</span>
                <span class="text-xs font-medium leading-5 tabular-nums text-muted whitespace-nowrap shrink-0">${totalCnt}× · ${fmtMin(totalMin)}</span>
              </div>
            </div>
            <div class="flex items-center gap-1.5 shrink-0">
              <span class="h-7 inline-flex items-center px-2 rounded-lg app-subtle text-[10px] font-mono font-semibold text-muted leading-none">24W</span>
              <button type="button" data-tag="${esc(tag)}" onclick="openEditTagDefModal(this.dataset.tag)" aria-label="Edit feedback message" title="Edit feedback" class="min-h-[28px] min-w-[28px] rounded-lg app-subtle text-muted hover:text-primary flex items-center justify-center"><i data-lucide="pencil" class="w-3 h-3"></i></button>
              <button type="button" data-tag="${esc(tag)}" onclick="removeTrackedTag(this.dataset.tag)" aria-label="Remove tracked tag" class="min-h-[28px] min-w-[28px] rounded-lg text-muted hover:text-rose-500 flex items-center justify-center"><i data-lucide="x" class="w-3.5 h-3.5"></i></button>
            </div>
          </div>
          ${def.demoteMsg ? `<div class="alert-card ${def.watch ? 'alert-danger' : 'alert-warn'} rounded-xl px-3 py-2 text-xs text-primary leading-snug">${esc(def.demoteMsg)}</div>` : ''}
          <div class="flex items-center gap-1 overflow-x-auto pb-0.5">${colsHtml}</div>
          <div class="flex items-center justify-between gap-2 text-[10px] font-mono text-muted">
            <span class="shrink-0">${firstLbl}</span>
            <span id="tag-readout-${safeId}" class="text-[11px] tabular-nums text-secondary truncate text-center">${activeDays}/${days} days · Today ${todayPt.count}× · ${fmtMin(todayPt.min)}</span>
            <span class="shrink-0">${lastLbl}</span>
          </div>
        </div>
      `;
    }).join('');
    refreshIcons();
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

    const pauseInfo = getActiveBreakPause();
    const pauseBannerHtml = isUpcoming && pauseInfo ? `
      <div class="limit-alert-card limit-alert-card-danger px-3.5 py-2.5 mb-2.5 flex items-center gap-3">
        <span class="w-4 h-4 inline-flex items-center justify-center shrink-0 text-rose-500">
          <i data-lucide="pause-circle" class="w-4 h-4 block"></i>
        </span>
        <div class="min-w-0 flex-1 space-y-0.5">
          <div class="flex items-center justify-between gap-2 min-h-[18px]">
            <span class="text-sm font-semibold text-primary truncate leading-none">Breaks paused</span>
            <span class="text-[11px] font-mono font-medium text-rose-500 whitespace-nowrap leading-none">Resets tomorrow</span>
          </div>
          <p class="text-xs text-secondary leading-snug break-words">${esc(pauseInfo.summary)}. Claiming breaks unlocks automatically tomorrow.</p>
        </div>
      </div>
    ` : '';

    document.getElementById('earned-breaks-list').innerHTML = pauseBannerHtml + (filtered.length ? filtered.map((b) => {
      const members = state.tasks.filter((t) => taskInBucket(t, b.id));
      const done = members.filter((t) => t.completed).length;
      const left = members.length - done;
      const pct = members.length ? Math.round((done / members.length) * 100) : 0;
      const claimedDateLabel = b.claimedAt
        ? new Date(b.claimedAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric', timeZone: getActiveTimeZone() })
        : '';
      const hasCustomGroup = !isLegacyAutoBucketName(b);
      const hasActualDiff = !isUpcoming && Number(b.actualBreakMinutes) > 0 && Number(b.actualBreakMinutes) !== Number(b.breakMinutes);
      const durLabel = hasActualDiff
        ? `${fmtMin(b.actualBreakMinutes)}`
        : `${fmtMin(b.breakMinutes)}`;
      const subtitleText = isUpcoming
        ? [hasCustomGroup ? b.name : '', members.length ? (b.unlocked ? (pauseInfo ? 'Paused until tomorrow' : 'Ready to claim') : `${left} task${left === 1 ? '' : 's'} left`) : ''].filter(Boolean).join(' · ')
        : [claimedDateLabel ? `Claimed · ${claimedDateLabel}` : 'Claimed', hasActualDiff ? `${fmtMin(b.breakMinutes)} allotted` : ''].filter(Boolean).join(' · ');
      const tasksHtml = isUpcoming
        ? (members.length ? `<div class="space-y-1.5 pt-1">${members.map((m) => `
          <div class="flex items-center justify-between gap-2 text-xs">
            <button type="button" onclick="toggleTaskDone('${m.id}')" class="flex-1 min-w-0 flex items-center gap-2 text-left py-0.5 hover:opacity-85">
              <span class="w-4 h-4 rounded border flex items-center justify-center shrink-0 ${m.completed ? 'bg-emerald-500 border-emerald-500 text-white check-pop' : 'border-slate-400/50'}">${m.completed ? '<i data-lucide="check" class="w-3 h-3"></i>' : ''}</span>
              <span class="truncate ${m.completed ? 'line-through text-muted' : 'text-primary font-medium'}">${esc(m.title)}</span>
            </button>
            <button type="button" onclick="removeTaskFromBucket('${m.id}', '${b.id}')" aria-label="Remove task" class="text-muted hover:text-rose-500 p-0.5 shrink-0"><i data-lucide="x" class="w-3.5 h-3.5"></i></button>
          </div>
        `).join('')}</div>` : `<div class="text-xs text-muted pt-0.5">No tasks assigned yet</div>`)
        : '';

      return `
        <div class="app-subtle rounded-xl p-4 space-y-3">
          <div class="flex items-start justify-between gap-2">
            <div class="min-w-0 flex-1">
              <div class="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
                <span class="text-sm font-bold break-words leading-snug text-primary">${esc(b.breakName)}</span>
                <span class="text-xs font-mono text-muted shrink-0">${esc(durLabel)}</span>
              </div>
              ${subtitleText ? `<div class="text-xs ${isUpcoming ? (b.unlocked ? (pauseInfo ? 'text-rose-500 font-medium' : 'text-emerald-500 font-semibold') : 'text-muted') : 'text-emerald-500 font-medium'} mt-0.5 break-words">${esc(subtitleText)}</div>` : ''}
            </div>
            <div class="flex items-center gap-0.5 shrink-0">
              <button type="button" onclick="openEditBucketModal('${b.id}')" aria-label="Edit break" title="Edit" class="min-h-[32px] min-w-[32px] rounded-lg text-muted hover:text-primary flex items-center justify-center"><i data-lucide="pencil" class="w-3.5 h-3.5"></i></button>
              <button type="button" onclick="deleteBucket('${b.id}')" aria-label="Delete reward" title="Delete" class="min-h-[32px] min-w-[32px] rounded-lg text-muted hover:text-rose-500 flex items-center justify-center"><i data-lucide="trash-2" class="w-3.5 h-3.5"></i></button>
            </div>
          </div>
          ${isUpcoming ? `<div class="w-full h-1.5 rounded-full overflow-hidden" style="background: var(--bg-surface);"><div class="h-full rounded-full transition-all duration-300" style="width:${pct}%; background:${b.unlocked ? (pauseInfo ? '#f43f5e' : '#10b981') : 'var(--accent)'};"></div></div>` : ''}
          ${tasksHtml}
          ${isUpcoming ? `
            <div class="flex flex-wrap items-center gap-2 pt-2.5 border-t app-divider">
              <button type="button" onclick="openAssignTasksToBucketModal('${b.id}')" class="min-h-[36px] px-3 rounded-lg text-xs font-semibold text-accent hover:opacity-85 whitespace-nowrap" style="background: var(--bg-surface);">+ Tasks</button>
              ${b.unlocked ? (pauseInfo
                ? `<button type="button" disabled class="min-h-[36px] px-3.5 rounded-lg text-xs font-semibold text-muted opacity-65 cursor-not-allowed whitespace-nowrap" style="background: var(--bg-surface);">Paused until tomorrow</button>`
                : `<button type="button" onclick="openLogBreakModal('${b.id}')" class="min-h-[36px] px-3.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold whitespace-nowrap">Claim Break</button>`)
              : ''}
            </div>
          ` : ''}
        </div>
      `;
    }).join('') : `<div class="py-8 text-center">${emptyStateSvg()}<p class="text-xs text-muted">${isUpcoming ? 'Add a break reward to link tasks and earn it' : 'No claimed breaks yet'}</p></div>`);

    const timeTabsWrap = document.getElementById('reward-time-tabs');
    if (timeTabsWrap) {
      const curM = Number(document.getElementById('reward-break-mins')?.value) || 15;
      timeTabsWrap.innerHTML = breakTimeTabsHtml('reward-break-mins', curM, 'reward-time-tabs');
    }

    const presetWrap = document.getElementById('reward-quick-presets');
    if (presetWrap) {
      const names = getUniqueBreakPresetNames();
      presetWrap.innerHTML = names.length ? names.map((name) => `
        <span class="inline-flex items-center rounded-lg app-subtle text-xs font-medium overflow-hidden">
          <button type="button" data-name="${esc(name)}" onclick="fillRewardForm(this.dataset.name)" class="pl-2.5 pr-1 py-1 text-secondary hover:text-primary whitespace-nowrap">${esc(name)}</button>
          <button type="button" data-name="${esc(name)}" onclick="deleteBreakPresetByName(this.dataset.name)" aria-label="Delete suggestion ${esc(name)}" title="Remove suggestion" class="pr-2 pl-0.5 py-1 text-muted hover:text-rose-500 flex items-center justify-center"><i data-lucide="x" class="w-3 h-3"></i></button>
        </span>
      `).join('') : `<span class="text-[11px] text-muted">No saved suggestions yet</span>`;
    }
    refreshIcons();
  }

  function fillRewardForm(name) {
    const nEl = document.getElementById('reward-break-name');
    if (nEl) nEl.value = name;
    AudioFX.click();
  }

  function handleAddRewardFromPage(e) {
    e.preventDefault();
    const breakName = document.getElementById('reward-break-name').value.trim();
    const breakMinutes = Math.max(1, Math.min(180, parseInt(document.getElementById('reward-break-mins').value, 10) || 15));
    if (!breakName) return;
    const bId = uid('b');
    state.buckets.unshift({
      id: bId,
      name: breakName,
      breakName,
      breakMinutes,
      date: getTodayKey(0),
      unlocked: false,
      claimed: false
    });
    touchBreakPreset(breakName, breakMinutes);
    document.getElementById('reward-break-name').value = '';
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
        <div class="text-xs text-muted">Tasks can belong to multiple reward buckets at once.</div>
        <div class="space-y-1.5 max-h-64 overflow-y-auto pr-1">
          ${openTasks.length ? openTasks.map((t) => {
            const inThis = taskInBucket(t, b.id);
            const otherCount = getTaskBucketIds(t).filter((id) => id !== b.id).length;
            return `
              <button type="button" onclick="toggleTaskBucket('${t.id}', '${b.id}'); openAssignTasksToBucketModal('${b.id}');" class="w-full px-3 py-2.5 rounded-xl flex items-center justify-between gap-2 text-left ${inThis ? 'nav-btn-active' : 'app-subtle'}">
                <span class="min-w-0">
                  <span class="block text-xs font-semibold truncate">${esc(t.title)}</span>
                  ${otherCount > 0 ? `<span class="block text-[10px] text-muted">Also in ${otherCount} other bucket${otherCount === 1 ? '' : 's'}</span>` : ''}
                </span>
                <span class="text-[11px] font-mono shrink-0">${inThis ? 'Added ✓' : '+ Add'}</span>
              </button>
            `;
          }).join('') : `<p class="text-xs text-muted py-4 text-center">No open tasks. Add tasks in Plan first.</p>`}
        </div>
        <button type="button" onclick="closeModal()" class="w-full min-h-[40px] rounded-xl text-xs font-medium text-white" style="background: linear-gradient(135deg, var(--accent), var(--accent-2));">Done</button>
      </div>
    `);
  }

  // ==================== SETTINGS, BACKUP & DEMO MODE ====================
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
          <div class="py-3 flex items-center justify-between gap-3">
            <div class="min-w-0">
              <div class="text-sm font-medium">Hourly Log Reminder</div>
              <div class="text-[11px] text-muted mt-0.5 leading-snug">${typeof Notification !== 'undefined' && Notification.permission === 'denied' ? 'Browser notifications blocked · in-app alert only' : 'Reminds you every hour while the app is open'}</div>
            </div>
            <button type="button" onclick="toggleHourlyReminder()" class="w-11 h-6 rounded-full p-0.5 shrink-0 transition-colors ${state.hourlyReminderEnabled ? 'bg-emerald-500' : 'bg-slate-400'}">
              <div class="w-5 h-5 rounded-full bg-white transition-transform ${state.hourlyReminderEnabled ? 'translate-x-5' : ''}"></div>
            </button>
          </div>
          <div class="py-3 flex items-center justify-between gap-3">
            <div class="min-w-0">
              <div class="text-sm font-medium">Personal Motivation</div>
              <div class="text-[11px] text-muted mt-0.5 leading-snug">${esc(getMotivationSettingsSummary())}</div>
            </div>
            <div class="flex items-center gap-1.5 shrink-0">
              <button type="button" onclick="showMotivationPopup()" class="min-h-[32px] px-2.5 rounded-lg app-subtle text-xs font-semibold text-accent hover:opacity-90 whitespace-nowrap">Play Now</button>
              <button type="button" onclick="openMotivationModal()" class="min-h-[32px] px-2.5 rounded-lg app-subtle text-xs font-semibold text-secondary hover:text-primary whitespace-nowrap">Manage</button>
            </div>
          </div>
          <div class="py-3 flex items-center justify-between gap-3">
            <span class="text-sm font-medium">Daily Focus Goal (h)</span>
            <input type="number" min="0" max="16" step="0.5" value="${state.dailyFocusTargetH ?? 4}" onchange="setDailyFocusTarget(this.value)" class="app-input w-20 min-h-[36px] px-2 rounded-lg text-xs font-mono text-center" />
          </div>
          <div class="py-3 space-y-2">
            <div class="flex items-center justify-between gap-3">
              <div class="min-w-0">
                <div class="text-sm font-medium">Time Zone</div>
                <div id="settings-tz-clock" class="text-[11px] font-mono text-muted mt-0.5 whitespace-nowrap">${esc(formatLiveClock())}</div>
              </div>
              <div id="tz-dd-wrap" class="relative shrink-0">
                <button type="button" id="tz-dd-btn" onclick="toggleTzMenu()" aria-haspopup="listbox" aria-expanded="false" class="app-input min-h-[36px] max-w-[168px] px-2.5 rounded-lg text-xs font-medium flex items-center gap-1.5 whitespace-nowrap">
                  <span class="truncate">${esc(getTimeZoneDisplayName(state.timeZone || ''))}</span>
                  <i data-lucide="chevron-down" class="w-3.5 h-3.5 text-muted shrink-0"></i>
                </button>
                <div id="tz-dd-menu" role="listbox" class="hidden custom-dd-menu absolute right-0 top-full mt-1.5 z-50 w-64 rounded-xl p-1.5 space-y-1">
                  <input id="tz-search-input" type="text" oninput="filterTzOptions(this.value)" placeholder="Search city or zone…" class="app-input w-full min-h-[34px] px-2.5 rounded-lg text-xs" />
                  <div id="tz-dd-list" class="max-h-48 overflow-y-auto space-y-0.5"></div>
                </div>
              </div>
            </div>
          </div>
        </div>
        <div class="space-y-2 pt-1 border-t app-divider">
          <div class="text-xs font-semibold text-muted pt-1">Data Backup</div>
          <div class="grid grid-cols-2 gap-2">
            <button type="button" onclick="exportJsonData()" class="min-h-[40px] rounded-xl app-subtle text-xs font-bold flex items-center justify-center gap-1.5">
              <i data-lucide="download" class="w-3.5 h-3.5"></i><span>Export JSON</span>
            </button>
            <button type="button" onclick="triggerImportJson()" class="min-h-[40px] rounded-xl app-subtle text-xs font-bold flex items-center justify-center gap-1.5">
              <i data-lucide="upload" class="w-3.5 h-3.5"></i><span>Import JSON</span>
            </button>
          </div>
        </div>
        <div class="grid grid-cols-2 gap-2 pt-1">
          ${state.isDemo
            ? `<button type="button" onclick="exitDemoMode()" class="min-h-[40px] rounded-xl bg-sky-500 text-white text-xs font-bold">Exit Demo Mode</button>`
            : `<button type="button" onclick="enterDemoMode()" class="min-h-[40px] rounded-xl app-subtle text-xs font-bold">Demo Mode</button>`}
          <button type="button" onclick="confirmResetAll()" class="min-h-[40px] rounded-xl bg-rose-500/15 text-rose-500 text-xs font-bold">Reset Data</button>
        </div>
      </div>
    `);
  }

  function exportJsonData() {
    try {
      const payload = JSON.stringify({ ...state, exportedAt: new Date().toISOString(), app: 'Cadence' }, null, 2);
      const blob = new Blob([payload], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `cadence-backup-${getTodayKey(0)}.json`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
      AudioFX.click();
      showToast('Backup exported', '', null, 2000);
    } catch (err) {
      console.error('Export failed:', err);
      showToast('Could not export backup', '', null, 2500);
    }
  }

  function triggerImportJson() {
    const inp = document.getElementById('import-json-input');
    if (inp) {
      inp.value = '';
      inp.click();
    }
  }

  function handleImportJson(e) {
    const file = e.target.files && e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result || ''));
        if (!parsed || typeof parsed !== 'object' || !Array.isArray(parsed.categories) || !Array.isArray(parsed.logs) || !Array.isArray(parsed.tasks)) {
          showToast('Invalid backup file', '', null, 2600);
          return;
        }
        const base = createDefaultState();
        const merged = { ...base, ...parsed, timer: { ...base.timer, ...(parsed.timer || {}) }, isDemo: false };
        if (merged.categories.length === 0) merged.categories = base.categories;
        merged.categories = merged.categories.map((c) => ({ ...c, type: c && c.type === 'balance' ? 'balance' : (c && c.type === 'obligation' ? 'obligation' : 'focus') }));
        if (!Array.isArray(merged.archivedTasks)) merged.archivedTasks = [];
        if (!Array.isArray(merged.buckets)) merged.buckets = [];
        if (!Array.isArray(merged.breakPresets)) merged.breakPresets = [];
        if (typeof merged.statsFocusOnly !== 'boolean') merged.statsFocusOnly = false;
        merged.statsIncludeBalance = !merged.statsFocusOnly;
        if (!merged.hiddenStats || typeof merged.hiddenStats !== 'object') merged.hiddenStats = {};
        if (!Array.isArray(merged.recentCategoryIds)) merged.recentCategoryIds = merged.categories.map((c) => c.id).slice(0, 6);
        const validBk = new Set(merged.buckets.map((b) => b.id));
        const normBk = (t) => {
          const list = Array.isArray(t.bucketIds) ? t.bucketIds.slice() : (t.bucketId ? [t.bucketId] : []);
          const clean = [...new Set(list.filter((id) => id && validBk.has(id)))];
          t.bucketIds = clean;
          t.bucketId = clean[0] || '';
        };
        merged.tasks.forEach(normBk);
        merged.archivedTasks.forEach(normBk);
        stopTimerLoop();
        localStorage.removeItem(DEMO_BACKUP_KEY);
        state = merged;
        saveState();
        closeModal();
        AudioFX.click();
        renderAll();
        showToast('Backup imported', '', null, 2200);
      } catch (err) {
        console.error('Import failed:', err);
        showToast('Could not read JSON file', '', null, 2600);
      }
    };
    reader.readAsText(file);
  }

  function renderTzMenuOptions(query = '') {
    const listEl = document.getElementById('tz-dd-list');
    if (!listEl) return;
    const q = String(query || '').trim().toLowerCase();
    const cur = state.timeZone || '';
    const opts = getAllTimeZoneOptions().filter((o) => !q || o.search.includes(q)).slice(0, 60);
    if (!opts.length) {
      listEl.innerHTML = `<div class="px-2.5 py-2 text-xs text-muted text-center">No matching time zone</div>`;
      return;
    }
    listEl.innerHTML = opts.map((o) => {
      const selected = o.id === cur;
      const off = o.offset || (o.id ? formatTimeZoneOffset(o.id) : '');
      return `
        <button type="button" role="option" aria-selected="${selected}" onclick="pickTimeZone('${esc(o.id)}')" class="w-full px-2.5 py-2 rounded-lg text-left text-xs flex items-center justify-between gap-2 transition-colors ${selected ? 'bg-indigo-500/15 text-accent font-semibold' : 'text-primary hover:bg-white/5'}">
          <span class="truncate">${esc(o.label)}</span>
          <span class="text-[10px] font-mono text-muted shrink-0">${esc(off)}</span>
        </button>
      `;
    }).join('');
  }

  function toggleTzMenu() {
    const menu = document.getElementById('tz-dd-menu');
    const btn = document.getElementById('tz-dd-btn');
    if (!menu) return;
    const opening = menu.classList.contains('hidden');
    closeCustomMenus();
    if (opening) {
      renderTzMenuOptions('');
      const inp = document.getElementById('tz-search-input');
      if (inp) inp.value = '';
      menu.classList.remove('hidden');
      if (btn) btn.setAttribute('aria-expanded', 'true');
      setTimeout(() => { if (inp) inp.focus(); }, 20);
    } else if (btn) {
      btn.setAttribute('aria-expanded', 'false');
    }
  }

  function filterTzOptions(query) {
    renderTzMenuOptions(query);
  }

  function pickTimeZone(tz) {
    const clean = tz && isValidTimeZone(tz) ? tz : '';
    const prevToday = getTodayKey(0);
    state.timeZone = clean;
    const newToday = getTodayKey(0);
    lastObservedDay = newToday;
    if (state.planDate === prevToday) state.planDate = newToday;
    saveState();
    runAutoDailyFlush();
    closeCustomMenus();
    AudioFX.click();
    renderAll();
    openSettingsModal();
    showToast(`Time zone: ${getTimeZoneDisplayName(clean)}`, '', null, 2200, 'info');
  }

  function checkDayRollover() {
    const nowDay = getTodayKey(0);
    if (nowDay !== lastObservedDay) {
      const prev = lastObservedDay;
      lastObservedDay = nowDay;
      if (state.planDate === prev) state.planDate = nowDay;
      runAutoDailyFlush();
      renderAll();
    }
    const clockEl = document.getElementById('settings-tz-clock');
    if (clockEl) clockEl.textContent = formatLiveClock();
  }

  function toggleTheme() { state.darkTheme = !state.darkTheme; saveState(); applyTheme(); openSettingsModal(); }
  function toggleSound() { state.soundEnabled = !state.soundEnabled; saveState(); openSettingsModal(); }
  function toggleHourlyReminder() {
    state.hourlyReminderEnabled = !state.hourlyReminderEnabled;
    if (state.hourlyReminderEnabled) {
      state.lastHourlyReminderAt = Date.now();
      if (typeof Notification !== 'undefined' && Notification.permission === 'default') {
        try {
          Notification.requestPermission().then(() => {
            openSettingsModal();
          }).catch(() => {});
        } catch (_) {}
      }
      showToast('Hourly log reminders on', '', null, 2200, 'success');
    } else {
      showToast('Hourly log reminders off', '', null, 1800);
    }
    saveState();
    openSettingsModal();
  }
  function sendHourlyReminder() {
    state.lastHourlyReminderAt = Date.now();
    saveState();
    if (typeof Notification !== 'undefined' && Notification.permission === 'granted') {
      try {
        const n = new Notification('Time to log your hour', {
          body: 'Tap to record what you spent the last hour on.',
          tag: 'cadence-hourly-log'
        });
        n.onclick = () => {
          try { window.focus(); } catch (_) {}
          openLogTimeModal(60);
          n.close();
        };
      } catch (_) {}
    }
    AudioFX.click();
    showToast('Time to log your last hour', 'Log Time', () => openLogTimeModal(60), 12000, 'info');
  }
  function checkHourlyReminder() {
    if (!state.hourlyReminderEnabled) return;
    if (state.timer && state.timer.running && !state.timer.paused) return;
    const now = Date.now();
    const lastLogAt = state.logs.reduce((mx, l) => Math.max(mx, Number(l.createdAt) || 0), 0);
    const refAt = Math.max(Number(state.lastHourlyReminderAt) || 0, lastLogAt);
    if (!refAt) {
      state.lastHourlyReminderAt = now;
      saveState();
      return;
    }
    if (now - refAt >= 60 * 60 * 1000) {
      sendHourlyReminder();
    }
  }
  function setPomoMins(v) { state.pomoMinutes = Math.max(5, Math.min(90, parseInt(v, 10) || 25)); saveState(); renderTimer(); }
  function applyTheme() { document.documentElement.classList.toggle('dark', Boolean(state.darkTheme)); }

  function enterDemoMode() {
    if (!state.isDemo) {
      try {
        localStorage.setItem(DEMO_BACKUP_KEY, JSON.stringify(state));
      } catch (err) {
        console.error('Demo backup failed:', err);
      }
    }
    stopTimerLoop();
    const fresh = createDefaultState();
    const t0 = getTodayKey(0);
    fresh.darkTheme = state.darkTheme;
    fresh.soundEnabled = state.soundEnabled;
    fresh.isDemo = true;
    fresh.statsIncludeBalance = true;
    fresh.streak = 6;
    fresh.lastActiveDate = t0;
    fresh.categories = [
      { id: 'study', name: 'Study', color: '#6366f1', type: 'focus', targetH: 14, lowerH: 10, upperH: 22, minMsg: 'Try to protect a study block before Sunday ends.' },
      { id: 'work', name: 'Work', color: '#0ea5e9', type: 'focus', targetH: 20, lowerH: 12, upperH: 3, maxMsg: 'Take a breather · work hours passed your cap.' },
      { id: 'research', name: 'Research', color: '#10b981', type: 'focus', targetH: 8, lowerH: 5, upperH: 14 },
      { id: 'sleep', name: 'Sleep', color: '#a855f7', type: 'balance', targetH: 56, lowerH: 49, upperH: 63 },
      { id: 'life', name: 'Rest & Fun', color: '#f97316', type: 'balance', targetH: 18, lowerH: 10, upperH: 28 }
    ];
    fresh.recentCategoryIds = ['study', 'work', 'research', 'sleep', 'life'];
    fresh.trackedCatIds = ['sleep'];
    fresh.trackedTargets = { sleep: 8 };
    fresh.trackedPeriods = { sleep: '7d' };
    fresh.logs = [
      { id: 'dl1', date: t0, categoryId: 'sleep', minutes: 450, taskId: '', createdAt: Date.now() - 28800000 },
      { id: 'dl2', date: t0, categoryId: 'study', minutes: 50, taskId: 't1', autoFromTask: true, createdAt: Date.now() - 10800000 },
      { id: 'dl3', date: t0, categoryId: 'research', minutes: 45, taskId: 't2', autoFromTask: true, createdAt: Date.now() - 7200000 },
      { id: 'dl4', date: t0, categoryId: 'work', minutes: 240, taskId: '', createdAt: Date.now() - 3600000 },
      { id: 'dl5', date: getTodayKey(-1), categoryId: 'study', minutes: 120, taskId: '', createdAt: Date.now() - 86400000 },
      { id: 'dl6', date: getTodayKey(-1), categoryId: 'work', minutes: 180, taskId: '', createdAt: Date.now() - 86400000 },
      { id: 'dl7', date: getTodayKey(-1), categoryId: 'life', minutes: 120, taskId: '', createdAt: Date.now() - 86400000 },
      { id: 'dls1', date: getTodayKey(-1), categoryId: 'sleep', minutes: 480, taskId: '', createdAt: Date.now() - 86400000 },
      { id: 'dls2', date: getTodayKey(-2), categoryId: 'sleep', minutes: 420, taskId: '', createdAt: Date.now() - 172800000 },
      { id: 'dl8', date: getTodayKey(-2), categoryId: 'research', minutes: 150, taskId: '', createdAt: Date.now() - 172800000 },
      { id: 'dl8b', date: getTodayKey(-2), categoryId: 'study', minutes: 90, taskId: '', createdAt: Date.now() - 172800000 },
      { id: 'dl8c', date: getTodayKey(-2), categoryId: 'life', minutes: 180, taskId: '', createdAt: Date.now() - 172800000 },
      { id: 'dls3', date: getTodayKey(-3), categoryId: 'sleep', minutes: 495, taskId: '', createdAt: Date.now() - 259200000 },
      { id: 'dl9', date: getTodayKey(-3), categoryId: 'work', minutes: 240, taskId: '', createdAt: Date.now() - 259200000 },
      { id: 'dl9b', date: getTodayKey(-3), categoryId: 'research', minutes: 75, taskId: '', createdAt: Date.now() - 259200000 },
      { id: 'dl9c', date: getTodayKey(-3), categoryId: 'life', minutes: 150, taskId: '', createdAt: Date.now() - 259200000 },
      { id: 'dls4', date: getTodayKey(-4), categoryId: 'sleep', minutes: 440, taskId: '', createdAt: Date.now() - 345600000 },
      { id: 'dl10', date: getTodayKey(-4), categoryId: 'study', minutes: 150, taskId: '', createdAt: Date.now() - 345600000 },
      { id: 'dl10b', date: getTodayKey(-4), categoryId: 'work', minutes: 180, taskId: '', createdAt: Date.now() - 345600000 },
      { id: 'dl10c', date: getTodayKey(-4), categoryId: 'life', minutes: 90, taskId: '', createdAt: Date.now() - 345600000 },
      { id: 'dls5', date: getTodayKey(-5), categoryId: 'sleep', minutes: 510, taskId: '', createdAt: Date.now() - 432000000 },
      { id: 'dl11', date: getTodayKey(-5), categoryId: 'research', minutes: 120, taskId: '', createdAt: Date.now() - 432000000 },
      { id: 'dl11b', date: getTodayKey(-5), categoryId: 'study', minutes: 90, taskId: '', createdAt: Date.now() - 432000000 },
      { id: 'dl11c', date: getTodayKey(-5), categoryId: 'life', minutes: 180, taskId: '', createdAt: Date.now() - 432000000 },
      { id: 'dls6', date: getTodayKey(-6), categoryId: 'sleep', minutes: 460, taskId: '', createdAt: Date.now() - 518400000 },
      { id: 'dl12', date: getTodayKey(-7), categoryId: 'study', minutes: 120, taskId: '', createdAt: Date.now() - 604800000 },
      { id: 'dl13', date: getTodayKey(-8), categoryId: 'work', minutes: 165, taskId: '', createdAt: Date.now() - 691200000 },
      { id: 'dl14', date: getTodayKey(-10), categoryId: 'research', minutes: 90, taskId: '', createdAt: Date.now() - 864000000 },
      { id: 'dl15', date: getTodayKey(-12), categoryId: 'study', minutes: 110, taskId: '', createdAt: Date.now() - 1036800000 },
      { id: 'dl16', date: getTodayKey(-15), categoryId: 'work', minutes: 195, taskId: '', createdAt: Date.now() - 1296000000 },
      { id: 'dl17', date: getTodayKey(-18), categoryId: 'study', minutes: 85, taskId: '', createdAt: Date.now() - 1555200000 },
      { id: 'dl18', date: getTodayKey(-21), categoryId: 'research', minutes: 120, taskId: '', createdAt: Date.now() - 1814400000 },
      { id: 'dl19', date: getTodayKey(-24), categoryId: 'work', minutes: 140, taskId: '', createdAt: Date.now() - 2073600000 }
    ];
    fresh.archivedTasks = [
      { id: 'a1', title: 'Draft Intro', categoryId: 'research', date: getTodayKey(-1), completed: true, estimatedMinutes: 45, loggedMinutes: 45, steps: [] },
      { id: 'a2', title: 'API Spec', categoryId: 'work', date: getTodayKey(-1), completed: true, estimatedMinutes: 60, loggedMinutes: 65, steps: [] },
      { id: 'a3', title: 'Review Notes', categoryId: 'study', date: getTodayKey(-2), completed: true, estimatedMinutes: 40, loggedMinutes: 35, steps: [] },
      { id: 'a4', title: 'Read Paper 4', categoryId: 'research', date: getTodayKey(-3), completed: true, estimatedMinutes: 60, loggedMinutes: 55, steps: [] },
      { id: 'a5', title: 'Sprint Cleanup', categoryId: 'work', date: getTodayKey(-4), completed: false, estimatedMinutes: 30, loggedMinutes: 15, steps: [] }
    ];
    const t1 = fresh.tasks.find((x) => x.id === 't1');
    const t2 = fresh.tasks.find((x) => x.id === 't2');
    if (t1) { t1.completed = true; t1.completedAt = Date.now() - 10800000; t1.loggedMinutes = 50; t1.priority = 'important'; }
    if (t2) { t2.completed = true; t2.completedAt = Date.now() - 7200000; t2.loggedMinutes = 45; }
    state = fresh;
    saveState();
    closeModal();
    renderAll();
    showToast('Demo Mode active', 'Exit', exitDemoMode, 4000);
  }

  function exitDemoMode() {
    stopTimerLoop();
    try {
      const backup = localStorage.getItem(DEMO_BACKUP_KEY);
      if (backup) {
        const parsed = JSON.parse(backup);
        state = { ...createDefaultState(), ...parsed, isDemo: false };
        localStorage.removeItem(DEMO_BACKUP_KEY);
      } else {
        state.isDemo = false;
        state = createDefaultState();
      }
    } catch (err) {
      console.error('Demo exit error:', err);
      state = createDefaultState();
    }
    saveState();
    closeModal();
    AudioFX.click();
    renderAll();
    showToast('Exited Demo Mode', '', null, 2200);
  }

  function confirmResetAll() {
    AudioFX.click();
    openModal(`
      <div class="space-y-4 text-center py-1">
        <div class="w-12 h-12 rounded-2xl bg-rose-500/15 text-rose-500 flex items-center justify-center mx-auto">
          <i data-lucide="alert-triangle" class="w-6 h-6"></i>
        </div>
        <div>
          <h3 class="text-lg font-bold">Reset all data?</h3>
          <p class="text-xs text-secondary mt-1.5 leading-relaxed">This clears all tasks, logs, rewards, and custom categories. Export a JSON backup first if you want to save them.</p>
        </div>
        <div class="flex flex-col gap-2">
          <button type="button" onclick="resetAll()" class="w-full min-h-[42px] rounded-xl bg-rose-500 hover:bg-rose-400 text-white text-sm font-bold">Yes, Reset Everything</button>
          <button type="button" onclick="closeModal()" class="w-full min-h-[40px] rounded-xl app-subtle text-xs font-semibold text-secondary">Cancel</button>
        </div>
      </div>
    `);
  }

  function resetAll() {
    stopTimerLoop();
    const dark = state.darkTheme;
    const sound = state.soundEnabled;
    const hourly = state.hourlyReminderEnabled;
    localStorage.removeItem(DEMO_BACKUP_KEY);
    state = createDefaultState();
    state.darkTheme = dark;
    state.soundEnabled = sound;
    state.hourlyReminderEnabled = hourly;
    state.logs = [];
    state.archivedTasks = [];
    saveState();
    closeModal();
    renderAll();
    showToast('All data reset', '', null, 2200);
  }

  function renderAll() {
    applyTheme();
    const demoBanner = document.getElementById('demo-mode-banner');
    if (demoBanner) demoBanner.classList.toggle('hidden', !state.isDemo);
    renderDay();
    renderPlan();
    renderStats();
    renderRewards();
    refreshIcons();
  }

  Object.assign(window, {
    switchTab, openLimitsModal, openCategoriesModal, openSettingsModal,
    openNewBucketModal, fillBucketPreset, handleAddBucket, openEditBucketModal, fillEditBucketPreset, handleSaveBucketEdit, deleteBucket,
    setBreakInputMins, syncBreakTimeTabs,
    assignTaskToBucket, addTaskToBucket, removeTaskFromBucket, toggleTaskBucket,
    openAssignBucketModal, openAssignTasksToBucketModal, startBreakFromBucket, claimBreak,
    openLogBreakModal, toggleBreakLogTime, setBreakLogDate, updateBreakLogSplit, nudgeBreakLogSplit, addBreakLogSplit, removeBreakLogSplit, handleLogBreakSubmit, claimBreakWithoutLogging,
    handleAddRewardFromPage, fillRewardForm, handleAddBreakPreset, deleteBreakPreset, deleteBreakPresetByName,
    handleAddCategory, setNewCatType, openColorPickerModal, pickCategoryColor, renameCategory, toggleCategoryType, cycleCategoryColor, deleteCategory,
    onTaskDragStart, onTaskDragEnd, onTaskRowDragOver, onTaskRowDragLeave, onTaskRowDrop, moveTaskOrder, onBucketDragOver, onBucketDragLeave, onBucketDrop,
    flushCompleted, undoFlush, setAgendaFilter, setPlanDate, setPlanEst, pickPlanCategory,
    togglePlanBucketMenu, pickPlanBucket, toggleEditBucketMenu, pickEditTaskBucket,
    setPlanNewCatType, updatePlanNewCatHint, togglePlanNewCatRow, createPlanInlineCategory,
    toggleRestDay, togglePlanImportant, openCatLimitNotesModal, saveCatLimitNotes,
    addCatAlertMsgRow, clearCatAlertMsgRow, removeCatAlertMsgRow, updateCatAlertUrlHint, openLimitAlertPopup,
    dismissDailyBanner, dismissMaxBanner, dismissInactiveAlert, openEndOfWeekAlertModal, openAddStepFor,
    openDailyGoalModal, handleSaveDailyGoal, setDailyFocusTarget, dismissEndOfDayAlert,
    openEditTaskModal, pickEditTaskCat, toggleEditTaskImportant, handleSaveTaskEdit,
    addEditTaskStep, updateEditTaskStepText, removeEditTaskStep,
    openEditLogModal, pickEditLogCat, handleSaveLogEdit, setEditLogTime, nudgeEditLogTime,
    toggleEditSplitPanel, pickEditSplitCat, setEditSplitMins, updateEditSplitPreview, handleSplitLog,
    openCompleteTaskModal, pickCompleteCat, setCompleteTime, nudgeCompleteTime, handleCompleteTaskSubmit, finishTaskCompletion,
    openStepCompleteModal, pickStepCat, setStepTime, nudgeStepTime, handleStepCompleteSubmit, finishStepCompletion,
    addDraftStep, removeDraftStep, handleAddTask, toggleTaskDone, openPendingStepsModal, removePendingStep, toggleStep, addInlineStep,
    toggleExpand, deleteTask, moveTaskToToday, moveAllOverdueToToday, updateCatLimit,
    toggleTimerPanel, setTimerMode, selectFocusCat, selectFocusTask, startTaskNow, toggleTimer, finishTimer, resetTimer,
    openLogTimeModal, setLogModalDate, fillLogRemaining, setLogViewDay, pickLogCat, handleLogTimeSubmit,
    quickLogFocus, logBalance, openCustomBalanceModal, handleCustomBalanceLog, undoLastLog, deleteLog, moveLog,
    setStatsGran, setStatsTaskFilter, toggleStatsAll, toggleStatsFocusOnly, toggleChartCat, setHeatmapFilter, setReadout, setRewardFilter,
    openStatsCustomizeModal, toggleStatSection, showAllStatSections,
    openTrackCategoryModal, addTrackedCategory, removeTrackedCategory, setTrackedPeriod, setTrackedTarget,
    openTrackTagModal, handleAddTrackedTagSubmit, addTrackedTag, removeTrackedTag, setTrackedTagPeriod,
    openEditTagDefModal, handleSaveTagDef, toggleTagChipInInput, deleteTagSuggestion,
    openMotivationModal, addMotivationMessage, openEditMotivationMessageModal, saveMotivationMessageEdit, deleteMotivationMessage, toggleMotivationMsgAuto,
    setMotivationSchedule, setMotivationDailyTime, setMotivationCustomMode, setMotivationIntervalVal, setMotivationIntervalUnit,
    addMotivationCustomTime, removeMotivationCustomTime, setMotivationPlayOrder, toggleMotivationSpeak,
    openEditMotivationMediaModal, updateMotivationUrlHint, handleSaveMotivationMedia, deleteMotivationMedia, toggleMotivationMediaAuto, playMotivationMediaModal,
    showMotivationPopup, replayMotivationAudio,
    startRecovery5m, snoozeSlacking, toggleTheme, toggleSound, toggleHourlyReminder, setPomoMins,
    toggleTzMenu, filterTzOptions, pickTimeZone, getTodayKey,
    exportJsonData, triggerImportJson, handleImportJson, enterDemoMode, exitDemoMode, confirmResetAll, resetAll,
    closeModal, handleModalBackdrop, hideToast, hideDopaminePop
  });

  // ==================== PERSONAL MOTIVATION, VOICE & EMBEDDED AUDIO ====================
  try {
    if (typeof indexedDB !== 'undefined') indexedDB.deleteDatabase('cadence_motivation_audio');
  } catch (_) {}

  function stopMotivationAudio() {
    try {
      if (typeof speechSynthesis !== 'undefined') speechSynthesis.cancel();
    } catch (_) {}
  }

  function pickCalmHumanVoice() {
    if (typeof speechSynthesis === 'undefined') return null;
    const voices = speechSynthesis.getVoices() || [];
    if (!voices.length) return null;
    const enVoices = voices.filter((v) => /^en\b/i.test(v.lang || ''));
    const pool = enVoices.length ? enVoices : voices;
    const preferred = [
      'google uk english male', 'daniel', 'oliver', 'arthur', 'aaron',
      'matthew', 'ryan', 'andrew', 'brian', 'george', 'david', 'guy',
      'christopher', 'james', 'thomas', 'alex', 'rishi', 'nathan', 'adam'
    ];
    const avoid = /(espeak|compact|zarvox|albert|bad news|bahh|bells|boing|bubbles|cellos|deranged|good news|hysterical|pipe organ|trinoids|whisper|wobble|junior|kathy|princess|superstar|fred)/i;
    let best = null;
    let bestScore = -999;
    pool.forEach((v) => {
      const name = String(v.name || '').toLowerCase();
      let score = 0;
      if (avoid.test(name)) score -= 100;
      if (/(natural|neural|premium|enhanced|studio|online)/i.test(name)) score += 30;
      if (/en[-_]gb/i.test(v.lang || '')) score += 6;
      else if (/en[-_]us/i.test(v.lang || '')) score += 4;
      const pIdx = preferred.findIndex((p) => name.includes(p));
      if (pIdx !== -1) score += 28 - Math.min(20, pIdx);
      if (v.localService === false) score += 4;
      if (score > bestScore) { bestScore = score; best = v; }
    });
    return best;
  }

  if (typeof speechSynthesis !== 'undefined') {
    try { speechSynthesis.getVoices(); } catch (_) {}
  }

  function playMotivationFeedback(text) {
    stopMotivationAudio();
    const cleanText = String(text || '').trim();
    if (!cleanText) return;
    if (state.motivationSpeak && typeof speechSynthesis !== 'undefined' && typeof SpeechSynthesisUtterance !== 'undefined') {
      const speakNow = () => {
        try {
          const u = new SpeechSynthesisUtterance(cleanText);
          const v = pickCalmHumanVoice();
          if (v) u.voice = v;
          u.rate = 0.88;
          u.pitch = 0.88;
          speechSynthesis.speak(u);
        } catch (_) {}
      };
      const existing = speechSynthesis.getVoices() || [];
      if (existing.length) {
        speakNow();
      } else {
        let done = false;
        const fire = () => { if (done) return; done = true; speakNow(); };
        speechSynthesis.addEventListener('voiceschanged', fire, { once: true });
        setTimeout(fire, 220);
      }
    }
  }

  function replayMotivationAudio(msg) {
    playMotivationFeedback(msg);
  }

  function extractCandidateMediaUrl(raw) {
    let s = String(raw || '').trim();
    if (!s) return '';
    // Allow pasting full <iframe> embed snippets from YouTube, SoundCloud, or Spotify
    const srcMatch = s.match(/src=["']([^"']+)["']/i);
    if (srcMatch && srcMatch[1]) {
      s = srcMatch[1].trim();
    } else {
      // Allow pasting share text that includes a URL somewhere inside
      const urlMatch = s.match(/https?:\/\/[^\s"'<>]+/i);
      if (urlMatch && urlMatch[0]) {
        s = urlMatch[0].trim();
      } else if (/^(?:www\.|m\.|on\.|open\.|music\.|w\.)?(?:youtube\.com|youtu\.be|soundcloud\.com|snd\.click|spotify\.com)\//i.test(s)) {
        s = `https://${s}`;
      }
    }
    return s;
  }

  function parseMotivationMediaUrl(raw) {
    const extracted = extractCandidateMediaUrl(raw);
    if (!extracted) return null;
    let u;
    try {
      u = new URL(extracted);
    } catch (_) {
      return null;
    }
    if (u.protocol !== 'https:' && u.protocol !== 'http:') return null;
    let host = u.hostname.toLowerCase().replace(/^www\./, '');
    let path = u.pathname || '';

    // SoundCloud player embed URL (unwrap its inner url=... param)
    if (host === 'w.soundcloud.com' && u.searchParams.get('url')) {
      const inner = u.searchParams.get('url');
      if (inner && /^https?:\/\/(?:www\.|m\.|api\.)?soundcloud\.com\//i.test(inner)) {
        try {
          u = new URL(inner);
          host = u.hostname.toLowerCase().replace(/^www\./, '');
          path = u.pathname || '';
        } catch (_) {
          return null;
        }
      } else {
        return null;
      }
    }

    // YouTube videos, shorts, music, or playlists
    if (host === 'youtu.be') {
      const vid = path.slice(1).split('/')[0];
      if (/^[a-zA-Z0-9_-]{6,20}$/.test(vid)) {
        const list = u.searchParams.get('list');
        const listQ = list && /^[a-zA-Z0-9_-]{6,64}$/.test(list) ? `?list=${encodeURIComponent(list)}` : '';
        return {
          provider: 'youtube',
          label: 'YouTube',
          isPlaylist: Boolean(listQ),
          needsResolve: false,
          safeUrl: u.href,
          embedUrl: `https://www.youtube-nocookie.com/embed/${encodeURIComponent(vid)}${listQ}`
        };
      }
      return null;
    }
    if (host === 'youtube.com' || host === 'm.youtube.com' || host === 'music.youtube.com' || host === 'youtube-nocookie.com') {
      const list = u.searchParams.get('list');
      const vid = u.searchParams.get('v')
        || (path.startsWith('/shorts/') ? path.slice(8).split('/')[0] : '')
        || (path.startsWith('/embed/') && !path.startsWith('/embed/videoseries') ? path.slice(7).split('/')[0] : '');
      if (vid && /^[a-zA-Z0-9_-]{6,20}$/.test(vid)) {
        const listQ = list && /^[a-zA-Z0-9_-]{6,64}$/.test(list) ? `?list=${encodeURIComponent(list)}` : '';
        return {
          provider: 'youtube',
          label: 'YouTube',
          isPlaylist: Boolean(listQ),
          needsResolve: false,
          safeUrl: u.href,
          embedUrl: `https://www.youtube-nocookie.com/embed/${encodeURIComponent(vid)}${listQ}`
        };
      }
      if (list && /^[a-zA-Z0-9_-]{6,64}$/.test(list)) {
        return {
          provider: 'youtube',
          label: 'YouTube Playlist',
          isPlaylist: true,
          needsResolve: false,
          safeUrl: u.href,
          embedUrl: `https://www.youtube-nocookie.com/embed/videoseries?list=${encodeURIComponent(list)}`
        };
      }
      return null;
    }

    // SoundCloud tracks, playlists/sets, short share links, or api.soundcloud.com embed URLs
    if (host === 'soundcloud.com' || host === 'm.soundcloud.com' || host === 'on.soundcloud.com' || host === 'snd.click' || host === 'api.soundcloud.com') {
      const isPlaylist = /\/sets\//i.test(path) || /\/playlists\//i.test(path);
      const needsResolve = host === 'on.soundcloud.com' || host === 'm.soundcloud.com' || host === 'snd.click';
      const cleanUrl = host === 'api.soundcloud.com' ? u.href : `${u.origin}${u.pathname}`;
      return {
        provider: 'soundcloud',
        label: isPlaylist ? 'SoundCloud Playlist' : (needsResolve ? 'SoundCloud (short link)' : 'SoundCloud'),
        isPlaylist,
        needsResolve,
        safeUrl: cleanUrl,
        embedUrl: `https://w.soundcloud.com/player/?url=${encodeURIComponent(cleanUrl)}&color=%236366f1&auto_play=false&hide_related=true&show_comments=false&show_user=true&show_reposts=false&show_teaser=false`
      };
    }

    // Spotify tracks, episodes, playlists, shows, albums
    if (host === 'open.spotify.com') {
      const m = path.match(/^\/(?:intl-[a-z]{2}(?:-[a-z]{2})?\/)?(?:embed\/)?(track|playlist|episode|show|album)\/([a-zA-Z0-9]{10,40})/);
      if (m) {
        const kind = m[1];
        const sid = m[2];
        const isPlaylist = kind === 'playlist' || kind === 'show' || kind === 'album';
        return {
          provider: 'spotify',
          label: `Spotify ${kind.charAt(0).toUpperCase()}${kind.slice(1)}`,
          isPlaylist,
          needsResolve: false,
          safeUrl: `https://open.spotify.com/${kind}/${sid}`,
          embedUrl: `https://open.spotify.com/embed/${kind}/${sid}?utm_source=generator&theme=0`
        };
      }
      return null;
    }

    return null;
  }

  function renderMotivationEmbedHtml(item, autoplay = false) {
    const parsed = parseMotivationMediaUrl(item && item.url);
    if (!parsed) return '';
    const loadAttr = autoplay ? '' : ' loading="lazy"';
    if (parsed.provider === 'youtube') {
      const sep = parsed.embedUrl.includes('?') ? '&' : '?';
      const src = autoplay ? `${parsed.embedUrl}${sep}autoplay=1&playsinline=1` : parsed.embedUrl;
      return `
        <div class="w-full overflow-hidden rounded-xl bg-black/90 aspect-video border app-divider">
          <iframe src="${esc(src)}" title="${esc(item.title || parsed.label)}" class="w-full h-full border-0" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen${loadAttr} referrerpolicy="strict-origin-when-cross-origin"></iframe>
        </div>
      `;
    }
    if (parsed.provider === 'soundcloud') {
      const h = parsed.isPlaylist ? 300 : 166;
      const src = autoplay ? parsed.embedUrl.replace('auto_play=false', 'auto_play=true') : parsed.embedUrl;
      return `
        <div class="w-full overflow-hidden rounded-xl border app-divider" style="height:${h}px;">
          <iframe src="${esc(src)}" title="${esc(item.title || parsed.label)}" class="w-full h-full border-0" allow="autoplay"${loadAttr} scrolling="no"></iframe>
        </div>
      `;
    }
    if (parsed.provider === 'spotify') {
      const h = parsed.isPlaylist ? 352 : 152;
      return `
        <div class="w-full overflow-hidden rounded-xl border app-divider" style="height:${h}px;">
          <iframe src="${esc(parsed.embedUrl)}" title="${esc(item.title || parsed.label)}" class="w-full h-full border-0" allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"${loadAttr}></iframe>
        </div>
      `;
    }
    return '';
  }

  function fmtTime24To12(hhmm) {
    const m = String(hhmm || '').match(/^(\d{1,2}):(\d{2})$/);
    if (!m) return String(hhmm || '');
    const h = parseInt(m[1], 10);
    const min = m[2];
    const ap = h >= 12 ? 'PM' : 'AM';
    const h12 = h % 12 || 12;
    return `${h12}:${min} ${ap}`;
  }

  function timeToMins(hhmm) {
    const m = String(hhmm || '').match(/^(\d{1,2}):(\d{2})$/);
    if (!m) return null;
    const h = parseInt(m[1], 10);
    const min = parseInt(m[2], 10);
    if (h < 0 || h > 23 || min < 0 || min > 59) return null;
    return h * 60 + min;
  }

  function getActiveMotivationPool() {
    const disabled = new Set(Array.isArray(state.motivationDisabledMsgs) ? state.motivationDisabledMsgs : []);
    const activeMsgs = (state.motivationMessages || []).filter((m) => String(m || '').trim() && !disabled.has(m));
    const activeMedia = (state.motivationMedia || []).filter((x) => x && x.autoEnabled !== false && parseMotivationMediaUrl(x.url));
    return { activeMsgs, activeMedia };
  }

  function getMotivationSettingsSummary() {
    const mediaCount = (state.motivationMedia || []).filter((x) => x && parseMotivationMediaUrl(x.url)).length;
    const msgCount = (state.motivationMessages || []).filter((m) => String(m || '').trim()).length;
    const parts = [];
    if (mediaCount > 0) parts.push(`${mediaCount} audio`);
    if (msgCount > 0) parts.push(`${msgCount} ${msgCount === 1 ? 'message' : 'messages'}`);
    if (!parts.length) parts.push('0 messages');

    const mode = state.motivationSchedule || 'daily';
    let sched = 'Manual only';
    if (mode === '2h') {
      sched = 'Every 2h';
    } else if (mode === 'daily') {
      sched = state.motivationDailyTime ? `Daily at ${fmtTime24To12(state.motivationDailyTime)}` : 'Once daily';
    } else if (mode === 'custom') {
      if (state.motivationCustomMode === 'times') {
        const times = Array.isArray(state.motivationCustomTimes) ? state.motivationCustomTimes : [];
        sched = times.length === 1 ? `Daily at ${fmtTime24To12(times[0])}` : times.length > 1 ? `${times.length} times daily` : 'Custom times';
      } else {
        const val = Math.max(1, Number(state.motivationIntervalVal) || 90);
        sched = state.motivationIntervalUnit === 'hr' ? `Every ${val}h` : `Every ${fmtMin(val)}`;
      }
    }
    return `${parts.join(' · ')} · ${sched}`;
  }

  function renderMotivationSchedulePanel() {
    const mode = state.motivationSchedule || 'daily';
    const { activeMsgs, activeMedia } = getActiveMotivationPool();
    const parts = [];
    if (activeMedia.length) parts.push(`${activeMedia.length} audio ${activeMedia.length === 1 ? 'link' : 'links'}`);
    if (activeMsgs.length) parts.push(`${activeMsgs.length} ${activeMsgs.length === 1 ? 'reminder' : 'reminders'}`);
    const poolSummary = parts.length
      ? `${state.motivationPlayOrder === 'order' ? 'In order' : 'Random'} from ${parts.join(' · ')}`
      : 'No items toggled on for auto reminders yet';

    const orderToggle = `
      <div class="flex items-center justify-between gap-2 pt-2 border-t app-divider">
        <span class="text-[11px] font-medium text-muted">Rotation</span>
        <div class="flex items-center gap-0.5 p-0.5 rounded-lg text-[11px] font-semibold" style="background: var(--bg-surface);">
          <button type="button" onclick="setMotivationPlayOrder('random')" class="px-2 py-0.5 rounded-md ${state.motivationPlayOrder !== 'order' ? 'seg-active' : 'seg-idle'}">Random</button>
          <button type="button" onclick="setMotivationPlayOrder('order')" class="px-2 py-0.5 rounded-md ${state.motivationPlayOrder === 'order' ? 'seg-active' : 'seg-idle'}">In order</button>
        </div>
      </div>
    `;

    if (mode === 'daily') {
      const dt = state.motivationDailyTime || '';
      return `
        <div class="p-3 rounded-xl app-subtle space-y-2.5">
          <div class="flex items-center justify-between gap-3">
            <div class="min-w-0">
              <div class="text-xs font-semibold text-primary">Daily reminder time</div>
              <div class="text-[11px] text-muted">${dt ? `Triggers after ${fmtTime24To12(dt)} once per day` : 'Triggers on first open each day'}</div>
            </div>
            <input type="time" value="${esc(dt)}" onchange="setMotivationDailyTime(this.value)" aria-label="Daily reminder time" class="app-input min-h-[34px] px-2.5 rounded-lg text-xs font-mono text-primary shrink-0" />
          </div>
          ${orderToggle}
          <div class="text-[11px] text-muted/85 leading-snug">${esc(poolSummary)}</div>
        </div>
      `;
    }

    if (mode === '2h') {
      const elapsed = Date.now() - (Number(state.lastMotivationAt) || 0);
      const remMin = Math.max(0, Math.ceil((2 * 60 * 60 * 1000 - elapsed) / 60000));
      const nextText = !state.lastMotivationAt || remMin === 0 ? 'Ready on next check' : `Next in ~${fmtMin(remMin)}`;
      return `
        <div class="p-3 rounded-xl app-subtle space-y-2.5">
          <div class="flex items-center justify-between gap-2">
            <div class="text-xs font-semibold text-primary">Every 2 hours</div>
            <span class="text-[11px] font-medium tabular-nums text-accent">${nextText}</span>
          </div>
          ${orderToggle}
          <div class="text-[11px] text-muted/85 leading-snug">${esc(poolSummary)}</div>
        </div>
      `;
    }

    if (mode === 'custom') {
      const cMode = state.motivationCustomMode === 'times' ? 'times' : 'interval';
      const val = Math.max(1, Number(state.motivationIntervalVal) || 90);
      const unit = state.motivationIntervalUnit === 'hr' ? 'hr' : 'min';
      const times = Array.isArray(state.motivationCustomTimes) ? state.motivationCustomTimes.slice().sort() : [];
      const customBody = cMode === 'interval' ? `
        <div class="flex items-center gap-2">
          <span class="text-xs text-muted shrink-0">Every</span>
          <input type="number" min="1" max="${unit === 'hr' ? 24 : 720}" value="${val}" onchange="setMotivationIntervalVal(this.value)" aria-label="Custom interval value" class="app-input w-20 min-h-[34px] px-2.5 rounded-lg text-xs font-mono text-center text-primary" />
          <div class="flex items-center gap-0.5 p-0.5 rounded-lg text-[11px] font-semibold" style="background: var(--bg-surface);">
            <button type="button" onclick="setMotivationIntervalUnit('min')" class="px-2.5 py-1 rounded-md ${unit === 'min' ? 'seg-active' : 'seg-idle'}">min</button>
            <button type="button" onclick="setMotivationIntervalUnit('hr')" class="px-2.5 py-1 rounded-md ${unit === 'hr' ? 'seg-active' : 'seg-idle'}">hr</button>
          </div>
        </div>
      ` : `
        <div class="space-y-2">
          <form onsubmit="addMotivationCustomTime(event)" class="flex items-center gap-2">
            <input id="mot-custom-time-inp" type="time" required value="12:00" class="app-input flex-1 min-w-0 min-h-[34px] px-2.5 rounded-lg text-xs font-mono text-primary" />
            <button type="submit" class="min-h-[34px] px-3 rounded-lg text-xs font-semibold text-white shrink-0" style="background: linear-gradient(135deg, var(--accent), var(--accent-2));">+ Add</button>
          </form>
          ${times.length ? `<div class="flex flex-wrap gap-1.5">${times.map((t) => `
            <span class="inline-flex items-center gap-1 px-2 py-1 rounded-lg text-[11px] font-medium tabular-nums text-primary" style="background: var(--bg-surface);">
              <span>${esc(fmtTime24To12(t))}</span>
              <button type="button" onclick="removeMotivationCustomTime('${esc(t)}')" aria-label="Remove ${esc(t)}" class="text-muted hover:text-rose-500 flex items-center justify-center"><i data-lucide="x" class="w-3 h-3"></i></button>
            </span>
          `).join('')}</div>` : `<p class="text-[11px] text-muted">Add one or more times above.</p>`}
        </div>
      `;
      return `
        <div class="p-3 rounded-xl app-subtle space-y-2.5">
          <div class="flex items-center gap-0.5 p-0.5 rounded-lg text-[11px] font-semibold" style="background: var(--bg-surface);">
            <button type="button" onclick="setMotivationCustomMode('interval')" class="flex-1 py-1 rounded-md ${cMode === 'interval' ? 'seg-active' : 'seg-idle'}">Every X time</button>
            <button type="button" onclick="setMotivationCustomMode('times')" class="flex-1 py-1 rounded-md ${cMode === 'times' ? 'seg-active' : 'seg-idle'}">Specific times</button>
          </div>
          ${customBody}
          ${orderToggle}
          <div class="text-[11px] text-muted/85 leading-snug">${esc(poolSummary)}</div>
        </div>
      `;
    }

    return `
      <div class="p-3 rounded-xl app-subtle text-[11px] text-muted leading-relaxed">
        No automatic popups. Tap Play on any audio link or reminder below whenever you want a boost.
      </div>
    `;
  }

  function openMotivationModal() {
    AudioFX.click();
    const msgs = Array.isArray(state.motivationMessages) ? state.motivationMessages : [];
    const disabledSet = new Set(Array.isArray(state.motivationDisabledMsgs) ? state.motivationDisabledMsgs : []);
    const media = Array.isArray(state.motivationMedia) ? state.motivationMedia : [];
    const isManualMode = state.motivationSchedule === 'manual';

    const mediaHtml = media.length ? media.map((item) => {
      const parsed = parseMotivationMediaUrl(item.url);
      const badge = parsed ? parsed.label : 'Link';
      const title = item.title || badge;
      const hasTrans = Boolean((item.transcript || '').trim());
      const isAuto = item.autoEnabled !== false;
      return `
        <div class="flex items-center justify-between gap-2 p-2.5 rounded-xl app-subtle ${!isManualMode && !isAuto ? 'opacity-65' : ''}">
          <div class="min-w-0 flex-1">
            <div class="text-xs font-semibold text-primary leading-snug truncate">${esc(title)}</div>
            <div class="text-[11px] text-muted leading-snug truncate">${esc(badge)}${hasTrans ? ' · Transcript' : ''}${!isManualMode && !isAuto ? ' · Manual only' : ''}</div>
          </div>
          <div class="flex items-center gap-0.5 shrink-0">
            ${!isManualMode ? `<button type="button" onclick="toggleMotivationMediaAuto('${esc(item.id)}')" aria-label="${isAuto ? 'Exclude from schedule' : 'Include in schedule'}" title="${isAuto ? 'In auto rotation' : 'Manual only'}" class="min-h-[28px] min-w-[28px] rounded-lg flex items-center justify-center ${isAuto ? 'text-accent' : 'text-muted/60 hover:text-primary'}"><i data-lucide="${isAuto ? 'bell' : 'bell-off'}" class="w-3.5 h-3.5"></i></button>` : ''}
            <button type="button" onclick="playMotivationMediaModal('${esc(item.id)}')" aria-label="Play" title="Play" class="min-h-[28px] min-w-[28px] rounded-lg text-muted hover:text-accent flex items-center justify-center"><i data-lucide="play" class="w-3.5 h-3.5"></i></button>
            <button type="button" onclick="openEditMotivationMediaModal('${esc(item.id)}')" aria-label="Edit" title="Edit" class="min-h-[28px] min-w-[28px] rounded-lg text-muted hover:text-primary flex items-center justify-center"><i data-lucide="pencil" class="w-3 h-3"></i></button>
            <button type="button" onclick="deleteMotivationMedia('${esc(item.id)}')" aria-label="Remove" title="Remove" class="min-h-[28px] min-w-[28px] rounded-lg text-muted hover:text-rose-500 flex items-center justify-center"><i data-lucide="trash-2" class="w-3.5 h-3.5"></i></button>
          </div>
        </div>
      `;
    }).join('') : `<p class="text-[11px] text-muted text-center py-1.5">Add YouTube, SoundCloud, or Spotify tracks or playlists</p>`;

    const listHtml = msgs.length ? msgs.map((m, i) => {
      const isAuto = !disabledSet.has(m);
      return `
      <div class="p-3 rounded-xl app-subtle space-y-2 ${!isManualMode && !isAuto ? 'opacity-65' : ''}">
        <p class="text-xs text-primary leading-relaxed break-words w-full">${esc(m)}</p>
        <div class="flex items-center justify-end gap-1 pt-1.5 border-t app-divider">
          ${!isManualMode ? `<button type="button" onclick="toggleMotivationMsgAuto(${i})" aria-label="${isAuto ? 'Exclude from schedule' : 'Include in schedule'}" title="${isAuto ? 'In auto rotation' : 'Manual only'}" class="min-h-[28px] min-w-[28px] rounded-lg flex items-center justify-center ${isAuto ? 'text-accent' : 'text-muted/60 hover:text-primary'}"><i data-lucide="${isAuto ? 'bell' : 'bell-off'}" class="w-3.5 h-3.5"></i></button>` : ''}
          <button type="button" data-msg="${esc(m)}" onclick="showMotivationPopup(this.dataset.msg)" aria-label="Preview" title="Preview" class="min-h-[28px] min-w-[28px] rounded-lg text-muted hover:text-accent flex items-center justify-center"><i data-lucide="play" class="w-3.5 h-3.5"></i></button>
          <button type="button" onclick="openEditMotivationMessageModal(${i})" aria-label="Edit" title="Edit" class="min-h-[28px] min-w-[28px] rounded-lg text-muted hover:text-primary flex items-center justify-center"><i data-lucide="pencil" class="w-3 h-3"></i></button>
          <button type="button" onclick="deleteMotivationMessage(${i})" aria-label="Remove" title="Remove" class="min-h-[28px] min-w-[28px] rounded-lg text-muted hover:text-rose-500 flex items-center justify-center"><i data-lucide="trash-2" class="w-3.5 h-3.5"></i></button>
        </div>
      </div>
    `;
    }).join('') : `<p class="text-xs text-muted text-center py-2">Add your first personal reminder below</p>`;

    openModal(`
      <div class="space-y-4">
        <div class="flex items-center gap-2 pr-8">
          <button type="button" onclick="openSettingsModal()" aria-label="Back" class="min-h-[34px] min-w-[34px] rounded-xl app-subtle text-secondary hover:text-primary flex items-center justify-center shrink-0">
            <i data-lucide="arrow-left" class="w-4 h-4"></i>
          </button>
          <h3 class="text-lg font-bold">Personal Motivation</h3>
        </div>
        <div class="space-y-2">
          <div class="text-xs font-semibold text-muted">When to remind me</div>
          <div class="grid grid-cols-4 gap-0.5 p-0.5 rounded-xl app-subtle text-[11px] font-semibold">
            <button type="button" onclick="setMotivationSchedule('daily')" class="min-h-[32px] px-1 rounded-lg whitespace-nowrap ${state.motivationSchedule === 'daily' ? 'seg-active' : 'seg-idle'}">Daily</button>
            <button type="button" onclick="setMotivationSchedule('2h')" class="min-h-[32px] px-1 rounded-lg whitespace-nowrap ${state.motivationSchedule === '2h' ? 'seg-active' : 'seg-idle'}">Every 2h</button>
            <button type="button" onclick="setMotivationSchedule('custom')" class="min-h-[32px] px-1 rounded-lg whitespace-nowrap ${state.motivationSchedule === 'custom' ? 'seg-active' : 'seg-idle'}">Custom</button>
            <button type="button" onclick="setMotivationSchedule('manual')" class="min-h-[32px] px-1 rounded-lg whitespace-nowrap ${state.motivationSchedule === 'manual' ? 'seg-active' : 'seg-idle'}">Manual</button>
          </div>
          ${renderMotivationSchedulePanel()}
        </div>
        <div class="flex items-center justify-between gap-3 py-0.5">
          <div class="min-w-0">
            <div class="text-xs font-semibold text-primary">Read text reminders aloud</div>
            <div class="text-[11px] text-muted">Uses your device voice when no clip is playing</div>
          </div>
          <button type="button" onclick="toggleMotivationSpeak()" class="w-11 h-6 rounded-full p-0.5 shrink-0 transition-colors ${state.motivationSpeak ? 'bg-emerald-500' : 'bg-slate-400'}">
            <div class="w-5 h-5 rounded-full bg-white transition-transform ${state.motivationSpeak ? 'translate-x-5' : ''}"></div>
          </button>
        </div>
        <div class="space-y-2 pt-1 border-t app-divider">
          <div class="flex items-center justify-between gap-2 pt-2">
            <div class="min-w-0">
              <div class="text-xs font-semibold text-primary">Saved audio links</div>
              <div class="text-[11px] text-muted">${isManualMode ? 'Tap Play anytime to listen' : 'Tap the bell to choose which ones pop up'}</div>
            </div>
            <button type="button" onclick="openEditMotivationMediaModal('')" class="min-h-[30px] px-2.5 rounded-lg text-xs font-semibold text-white shrink-0" style="background: linear-gradient(135deg, var(--accent), var(--accent-2));">+ Add</button>
          </div>
          <div class="space-y-1.5 max-h-40 overflow-y-auto">${mediaHtml}</div>
        </div>
        <div class="space-y-2 pt-1 border-t app-divider">
          <div class="text-xs font-semibold text-primary pt-2">Written reminders</div>
          <form onsubmit="addMotivationMessage(event)" class="flex gap-2">
            <input id="new-mot-msg" type="text" required maxlength="180" placeholder="Write your own reminder..." class="app-input flex-1 min-w-0 min-h-[38px] px-3 rounded-xl text-xs" />
            <button type="submit" class="min-h-[38px] px-3.5 rounded-xl text-xs font-semibold text-white shrink-0" style="background: linear-gradient(135deg, var(--accent), var(--accent-2));">Add</button>
          </form>
          <div class="space-y-1.5 max-h-40 overflow-y-auto">${listHtml}</div>
        </div>
      </div>
    `);
  }

  function updateMotivationUrlHint(val) {
    const hint = document.getElementById('mot-url-hint');
    if (!hint) return;
    const raw = String(val || '').trim();
    if (!raw) {
      hint.textContent = 'Paste any YouTube, SoundCloud, or Spotify link (or embed code)';
      hint.className = 'block text-[11px] text-muted';
      return;
    }
    const parsed = parseMotivationMediaUrl(raw);
    if (parsed) {
      hint.textContent = parsed.needsResolve
        ? `Detected ${parsed.label} · will expand automatically on save`
        : `Detected ${parsed.label}`;
      hint.className = 'block text-[11px] text-emerald-500 font-medium';
    } else {
      hint.textContent = 'Paste a YouTube, SoundCloud, or Spotify track/playlist link (or embed code)';
      hint.className = 'block text-[11px] text-rose-500';
    }
  }

  function openEditMotivationMediaModal(id = '') {
    AudioFX.click();
    const list = Array.isArray(state.motivationMedia) ? state.motivationMedia : [];
    const existing = id ? list.find((x) => x.id === id) : null;
    openModal(`
      <form onsubmit="handleSaveMotivationMedia(event, '${esc(existing ? existing.id : '')}')" class="space-y-3.5">
        <div class="flex items-center gap-2 pr-8">
          <button type="button" onclick="openMotivationModal()" aria-label="Back" class="min-h-[34px] min-w-[34px] rounded-xl app-subtle text-secondary hover:text-primary flex items-center justify-center shrink-0">
            <i data-lucide="arrow-left" class="w-4 h-4"></i>
          </button>
          <h3 class="text-base font-bold">${existing ? 'Edit audio link' : 'Add audio link'}</h3>
        </div>
        <label class="block space-y-1">
          <span class="block text-xs font-semibold text-muted">Link or embed code</span>
          <input id="mot-media-url" type="text" required value="${esc(existing ? existing.url : '')}" oninput="updateMotivationUrlHint(this.value)" placeholder="Paste YouTube, SoundCloud, or Spotify link" class="app-input w-full min-h-[38px] px-3 rounded-xl text-xs" />
          <span id="mot-url-hint" class="block text-[11px] text-muted">Paste any YouTube, SoundCloud, or Spotify link (or embed code)</span>
        </label>
        <label class="block space-y-1">
          <span class="block text-xs font-semibold text-muted">Title (optional)</span>
          <input id="mot-media-title" type="text" maxlength="80" value="${esc(existing ? (existing.title || '') : '')}" placeholder="e.g. Morning focus speech" class="app-input w-full min-h-[38px] px-3 rounded-xl text-xs" />
        </label>
        <label class="block space-y-1">
          <span class="block text-xs font-semibold text-muted">Transcript or key lines (optional)</span>
          <textarea id="mot-media-transcript" rows="4" maxlength="2000" placeholder="Add lines you want to read while listening..." class="app-input w-full p-3 rounded-xl text-xs leading-relaxed resize-y">${esc(existing ? (existing.transcript || '') : '')}</textarea>
        </label>
        <div class="flex gap-2 pt-1">
          <button type="submit" id="mot-media-save-btn" class="flex-1 min-h-[40px] rounded-xl text-xs font-semibold text-white" style="background: linear-gradient(135deg, var(--accent), var(--accent-2));">${existing ? 'Save changes' : 'Add link'}</button>
          <button type="button" onclick="openMotivationModal()" class="min-h-[40px] px-4 rounded-xl app-subtle text-xs font-semibold text-secondary">Cancel</button>
        </div>
      </form>
    `);
    if (existing) updateMotivationUrlHint(existing.url);
  }

  function handleSaveMotivationMedia(e, existingId = '') {
    e.preventDefault();
    const rawUrl = (document.getElementById('mot-media-url')?.value || '').trim();
    let parsed = parseMotivationMediaUrl(rawUrl);
    if (!parsed) {
      AudioFX.warn();
      updateMotivationUrlHint(rawUrl);
      return;
    }
    if (parsed.needsResolve) {
      const btn = document.getElementById('mot-media-save-btn');
      if (btn) { btn.disabled = true; btn.textContent = 'Checking link...'; }
      return (async () => {
        try {
          const res = await fetch(`/api/resolve-soundcloud?url=${encodeURIComponent(parsed.safeUrl)}`);
          if (res.ok) {
            const data = await res.json();
            const resolved = data && data.url ? parseMotivationMediaUrl(data.url) : null;
            if (resolved) parsed = resolved;
          }
        } catch (_) {}
        if (btn) { btn.disabled = false; btn.textContent = existingId ? 'Save changes' : 'Add link'; }
        saveMotivationMediaRecord(parsed, existingId);
      })();
    }
    saveMotivationMediaRecord(parsed, existingId);
  }

  function saveMotivationMediaRecord(parsed, existingId = '') {
    const title = (document.getElementById('mot-media-title')?.value || '').trim() || parsed.label;
    const transcript = (document.getElementById('mot-media-transcript')?.value || '').trim();
    if (!Array.isArray(state.motivationMedia)) state.motivationMedia = [];
    if (existingId) {
      const idx = state.motivationMedia.findIndex((x) => x.id === existingId);
      if (idx !== -1) {
        const keepAuto = state.motivationMedia[idx].autoEnabled !== false;
        state.motivationMedia[idx] = { id: existingId, title, url: parsed.safeUrl, provider: parsed.provider, transcript, autoEnabled: keepAuto };
      }
    } else {
      state.motivationMedia.unshift({ id: uid('mot'), title, url: parsed.safeUrl, provider: parsed.provider, transcript, autoEnabled: true });
    }
    saveState();
    AudioFX.complete();
    openMotivationModal();
    showToast(existingId ? 'Link updated' : 'Link added', '', null, 1800, 'success');
  }

  function toggleMotivationMediaAuto(id) {
    const item = (state.motivationMedia || []).find((x) => x.id === id);
    if (!item) return;
    item.autoEnabled = item.autoEnabled === false;
    saveState();
    AudioFX.click();
    openMotivationModal();
  }

  function deleteMotivationMedia(id) {
    if (!Array.isArray(state.motivationMedia)) return;
    state.motivationMedia = state.motivationMedia.filter((x) => x.id !== id);
    saveState();
    AudioFX.click();
    openMotivationModal();
  }

  function playMotivationMediaModal(id) {
    const item = (state.motivationMedia || []).find((x) => x.id === id);
    if (!item) return;
    const parsed = parseMotivationMediaUrl(item.url);
    if (!parsed) return;
    AudioFX.click();
    const embedHtml = renderMotivationEmbedHtml(item, true);
    const trans = (item.transcript || '').trim();
    openModal(`
      <div class="space-y-3.5">
        <div class="flex items-center gap-2 pr-8">
          <button type="button" onclick="openMotivationModal()" aria-label="Back" class="min-h-[34px] min-w-[34px] rounded-xl app-subtle text-secondary hover:text-primary flex items-center justify-center shrink-0">
            <i data-lucide="arrow-left" class="w-4 h-4"></i>
          </button>
          <div class="min-w-0">
            <h3 class="text-base font-bold truncate leading-snug">${esc(item.title || parsed.label)}</h3>
            <div class="text-[11px] text-muted leading-none mt-0.5">${esc(parsed.label)}</div>
          </div>
        </div>
        ${embedHtml}
        ${trans ? `<div class="p-3 rounded-xl app-subtle space-y-1 max-h-44 overflow-y-auto"><div class="text-[10px] font-semibold uppercase tracking-wider text-muted">Transcript</div><p class="text-xs text-primary leading-relaxed whitespace-pre-wrap">${esc(trans)}</p></div>` : ''}
        <div class="flex items-center justify-between gap-2">
          <a href="${esc(parsed.safeUrl)}" target="_blank" rel="noopener noreferrer" class="inline-flex items-center gap-1.5 text-xs font-semibold text-accent hover:opacity-80">
            <i data-lucide="external-link" class="w-3.5 h-3.5"></i>
            <span>Open original</span>
          </a>
          <button type="button" onclick="openEditMotivationMediaModal('${esc(item.id)}')" class="min-h-[32px] px-3 rounded-lg app-subtle text-xs font-semibold text-secondary hover:text-primary">Edit</button>
        </div>
      </div>
    `);
  }

  function addMotivationMessage(e) {
    e.preventDefault();
    const inp = document.getElementById('new-mot-msg');
    const txt = (inp?.value || '').trim();
    if (!txt) return;
    if (!Array.isArray(state.motivationMessages)) state.motivationMessages = [];
    state.motivationMessages.unshift(txt);
    saveState();
    AudioFX.click();
    openMotivationModal();
  }

  function openEditMotivationMessageModal(idx) {
    const msgs = Array.isArray(state.motivationMessages) ? state.motivationMessages : [];
    const current = msgs[idx];
    if (current === undefined) return;
    AudioFX.click();
    openModal(`
      <form onsubmit="saveMotivationMessageEdit(event, ${idx})" class="space-y-3.5">
        <div class="flex items-center gap-2 pr-8">
          <button type="button" onclick="openMotivationModal()" aria-label="Back" class="min-h-[34px] min-w-[34px] rounded-xl app-subtle text-secondary hover:text-primary flex items-center justify-center shrink-0">
            <i data-lucide="arrow-left" class="w-4 h-4"></i>
          </button>
          <h3 class="text-base font-bold">Edit reminder</h3>
        </div>
        <textarea id="edit-mot-msg-inp" rows="4" required maxlength="300" class="app-input w-full p-3 rounded-xl text-xs leading-relaxed resize-y">${esc(current)}</textarea>
        <div class="flex gap-2">
          <button type="submit" class="flex-1 min-h-[40px] rounded-xl text-xs font-semibold text-white" style="background: linear-gradient(135deg, var(--accent), var(--accent-2));">Save changes</button>
          <button type="button" onclick="openMotivationModal()" class="min-h-[40px] px-4 rounded-xl app-subtle text-xs font-semibold text-secondary">Cancel</button>
        </div>
      </form>
    `);
    const ta = document.getElementById('edit-mot-msg-inp');
    if (ta) { ta.focus(); ta.setSelectionRange(ta.value.length, ta.value.length); }
  }

  function saveMotivationMessageEdit(e, idx) {
    e.preventDefault();
    if (!Array.isArray(state.motivationMessages) || state.motivationMessages[idx] === undefined) return;
    const next = (document.getElementById('edit-mot-msg-inp')?.value || '').trim();
    if (!next) return;
    const oldMsg = state.motivationMessages[idx];
    state.motivationMessages[idx] = next;
    if (Array.isArray(state.motivationDisabledMsgs)) {
      const pos = state.motivationDisabledMsgs.indexOf(oldMsg);
      if (pos !== -1) state.motivationDisabledMsgs[pos] = next;
    }
    saveState();
    AudioFX.complete();
    openMotivationModal();
    showToast('Reminder updated', '', null, 1600, 'success');
  }

  function deleteMotivationMessage(idx) {
    if (!Array.isArray(state.motivationMessages)) return;
    const removed = state.motivationMessages.splice(idx, 1)[0];
    if (removed && Array.isArray(state.motivationDisabledMsgs)) {
      state.motivationDisabledMsgs = state.motivationDisabledMsgs.filter((m) => m !== removed);
    }
    saveState();
    AudioFX.click();
    openMotivationModal();
  }

  function toggleMotivationMsgAuto(idx) {
    const msg = (state.motivationMessages || [])[idx];
    if (!msg) return;
    if (!Array.isArray(state.motivationDisabledMsgs)) state.motivationDisabledMsgs = [];
    const pos = state.motivationDisabledMsgs.indexOf(msg);
    if (pos === -1) state.motivationDisabledMsgs.push(msg);
    else state.motivationDisabledMsgs.splice(pos, 1);
    saveState();
    AudioFX.click();
    openMotivationModal();
  }

  function setMotivationSchedule(mode) {
    state.motivationSchedule = ['daily', '2h', 'custom', 'manual'].includes(mode) ? mode : 'daily';
    saveState();
    AudioFX.click();
    openMotivationModal();
  }

  function setMotivationDailyTime(val) {
    state.motivationDailyTime = String(val || '').trim();
    saveState();
    AudioFX.click();
    openMotivationModal();
  }

  function setMotivationCustomMode(mode) {
    state.motivationCustomMode = mode === 'times' ? 'times' : 'interval';
    saveState();
    AudioFX.click();
    openMotivationModal();
  }

  function setMotivationIntervalVal(val) {
    const unit = state.motivationIntervalUnit === 'hr' ? 'hr' : 'min';
    const max = unit === 'hr' ? 24 : 720;
    state.motivationIntervalVal = Math.max(1, Math.min(max, parseInt(val, 10) || 1));
    saveState();
    openMotivationModal();
  }

  function setMotivationIntervalUnit(unit) {
    state.motivationIntervalUnit = unit === 'hr' ? 'hr' : 'min';
    if (state.motivationIntervalUnit === 'hr' && state.motivationIntervalVal > 24) state.motivationIntervalVal = 2;
    saveState();
    AudioFX.click();
    openMotivationModal();
  }

  function addMotivationCustomTime(e) {
    e.preventDefault();
    const val = String(document.getElementById('mot-custom-time-inp')?.value || '').trim();
    if (!val || timeToMins(val) === null) return;
    if (!Array.isArray(state.motivationCustomTimes)) state.motivationCustomTimes = [];
    if (!state.motivationCustomTimes.includes(val)) {
      state.motivationCustomTimes.push(val);
      state.motivationCustomTimes.sort();
    }
    saveState();
    AudioFX.click();
    openMotivationModal();
  }

  function removeMotivationCustomTime(t) {
    state.motivationCustomTimes = (state.motivationCustomTimes || []).filter((x) => x !== t);
    saveState();
    AudioFX.click();
    openMotivationModal();
  }

  function setMotivationPlayOrder(order) {
    state.motivationPlayOrder = order === 'order' ? 'order' : 'random';
    saveState();
    AudioFX.click();
    openMotivationModal();
  }

  function toggleMotivationSpeak() {
    state.motivationSpeak = !state.motivationSpeak;
    saveState();
    AudioFX.click();
    openMotivationModal();
  }

  function showMotivationPopup(msgOverride = '', isAuto = false) {
    const { activeMsgs, activeMedia } = getActiveMotivationPool();
    const useOrder = state.motivationPlayOrder === 'order';
    let msg = '';
    let pickMedia = null;

    if (msgOverride) {
      msg = String(msgOverride);
    } else {
      if (activeMedia.length) {
        const mIdx = useOrder ? (Number(state.motivationNextIdx) || 0) % activeMedia.length : Math.floor(Math.random() * activeMedia.length);
        pickMedia = activeMedia[mIdx];
      }
      const msgPool = activeMsgs.length ? activeMsgs : (state.motivationMessages || []).filter((m) => String(m || '').trim());
      if (msgPool.length) {
        const idx = useOrder ? (Number(state.motivationNextIdx) || 0) % msgPool.length : Math.floor(Math.random() * msgPool.length);
        msg = String(msgPool[idx]);
      } else if (pickMedia) {
        msg = pickMedia.title || 'Motivation reminder';
      } else {
        msg = 'Take a breath and refocus on what matters right now.';
      }
      if (useOrder) state.motivationNextIdx = (Number(state.motivationNextIdx) || 0) + 1;
    }

    const embedHtml = pickMedia ? renderMotivationEmbedHtml(pickMedia, true) : '';
    const trans = pickMedia ? String(pickMedia.transcript || '').trim() : '';

    if (isAuto) {
      state.lastMotivationAt = Date.now();
      state.lastMotivationDate = getTodayKey(0);
    }
    saveState();

    openModal(`
      <div class="space-y-4 py-1 text-center">
        <div class="w-11 h-11 rounded-2xl bg-indigo-500/15 text-accent flex items-center justify-center mx-auto">
          <i data-lucide="volume-2" class="w-5 h-5"></i>
        </div>
        <div class="space-y-1.5 px-1">
          <div class="text-[11px] font-semibold uppercase tracking-widest text-accent">Reminder</div>
          <p class="text-lg font-bold leading-snug text-primary">${esc(msg)}</p>
        </div>
        ${embedHtml}
        ${trans ? `<div class="text-left p-3 rounded-xl app-subtle max-h-28 overflow-y-auto"><div class="text-[10px] font-semibold uppercase tracking-wider text-muted mb-1">Transcript</div><p class="text-xs text-primary leading-relaxed whitespace-pre-wrap">${esc(trans)}</p></div>` : ''}
        ${!pickMedia && state.motivationSpeak ? `
          <button type="button" data-msg="${esc(msg)}" onclick="replayMotivationAudio(this.dataset.msg)" class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg app-subtle text-xs font-semibold text-secondary hover:text-primary">
            <i data-lucide="rotate-ccw" class="w-3.5 h-3.5"></i>
            <span>Read aloud again</span>
          </button>
        ` : ''}
        <div class="space-y-2 pt-1">
          <div class="w-full h-1 rounded-full overflow-hidden app-subtle">
            <div id="mot-lock-bar" class="h-full rounded-full" style="width:0%; background: linear-gradient(90deg, var(--accent), var(--accent-2)); transition: width 2100ms linear;"></div>
          </div>
          <button type="button" id="mot-dismiss-btn" disabled onclick="closeModal()" class="w-full min-h-[42px] rounded-xl text-sm font-semibold text-white disabled:opacity-50 transition-opacity" style="background: linear-gradient(135deg, var(--accent), var(--accent-2));">Pause &amp; read (2s)</button>
        </div>
      </div>
    `, 'celebrate', { lockMs: 2200 });

    if (!pickMedia) playMotivationFeedback(msg);
    setTimeout(() => {
      const bar = document.getElementById('mot-lock-bar');
      if (bar) bar.style.width = '100%';
    }, 40);
    modalLockTimer = setTimeout(() => {
      modalLockUntil = 0;
      const btn = document.getElementById('mot-dismiss-btn');
      const closeBtn = document.getElementById('modal-close-btn');
      if (btn) {
        btn.disabled = false;
        btn.textContent = 'Keep Going';
      }
      if (closeBtn) closeBtn.classList.remove('hidden');
    }, 2200);
  }

  function checkMotivationTrigger() {
    if (!document.getElementById('modal-backdrop').classList.contains('hidden')) return;
    const mode = state.motivationSchedule || 'daily';
    if (mode === 'manual') return;
    const { activeMsgs, activeMedia } = getActiveMotivationPool();
    if (!activeMsgs.length && !activeMedia.length) return;
    const np = getNowParts();
    const today = np.dateKey;
    const now = Date.now();

    if (mode === 'daily') {
      if (state.lastMotivationDate === today) return;
      const target = timeToMins(state.motivationDailyTime || '');
      if (target === null || np.minsNow >= target) showMotivationPopup('', true);
      return;
    }

    if (mode === '2h') {
      if (now - (Number(state.lastMotivationAt) || 0) >= 2 * 60 * 60 * 1000) {
        showMotivationPopup('', true);
      }
      return;
    }

    if (mode === 'custom') {
      if (state.motivationCustomMode === 'times') {
        const times = Array.isArray(state.motivationCustomTimes) ? state.motivationCustomTimes.slice().sort() : [];
        if (!times.length) return;
        if (!state.motivationFiredSlots || typeof state.motivationFiredSlots !== 'object') state.motivationFiredSlots = {};
        const firedToday = new Set(Array.isArray(state.motivationFiredSlots[today]) ? state.motivationFiredSlots[today] : []);
        const dueSlots = times.filter((t) => {
          const tm = timeToMins(t);
          return tm !== null && np.minsNow >= tm && !firedToday.has(t);
        });
        if (dueSlots.length) {
          dueSlots.forEach((t) => firedToday.add(t));
          state.motivationFiredSlots = { [today]: [...firedToday] };
          showMotivationPopup('', true);
        }
      } else {
        const val = Math.max(1, Number(state.motivationIntervalVal) || 90);
        const unitMs = state.motivationIntervalUnit === 'hr' ? 60 * 60 * 1000 : 60 * 1000;
        if (now - (Number(state.lastMotivationAt) || 0) >= val * unitMs) {
          showMotivationPopup('', true);
        }
      }
    }
  }

  document.addEventListener('click', (e) => {
    if (!e.target.closest('#plan-bucket-wrap') && !e.target.closest('#edit-bucket-btn') && !e.target.closest('#tz-dd-wrap') && !e.target.closest('.custom-dd-menu')) {
      closeCustomMenus();
    }
  });

  document.addEventListener('visibilitychange', () => {
    if (!document.hidden) {
      checkDayRollover();
      checkMotivationTrigger();
    }
  });

  window.addEventListener('focus', () => {
    checkDayRollover();
    checkMotivationTrigger();
  });

  document.addEventListener('DOMContentLoaded', () => {
    runAutoDailyFlush();
    switchTab(state.activeTab || 'day');
    if (state.timer.running && !state.timer.paused) ensureTimerLoop();
    setTimeout(() => {
      if (isEndOfWeek() && state.endOfWeekAlertDate !== getTodayKey(0) && document.getElementById('modal-backdrop').classList.contains('hidden')) {
        openEndOfWeekAlertModal(false);
      } else {
        checkMotivationTrigger();
      }
    }, 600);
    setTimeout(maybeAutoSlacking, 12000);
    setInterval(() => {
      checkDayRollover();
      maybeAutoSlacking();
      checkHourlyReminder();
      checkMotivationTrigger();
    }, 60000);
  });
})();
