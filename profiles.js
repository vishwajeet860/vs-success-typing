/* Local Profiles + Mobile/Email Sign Up & Login (Browser localStorage) */
(function (global) {
  'use strict';

  const STORE_KEY = 'vs_success_profiles_v2';
  const ACCOUNTS_KEY = 'vs_success_accounts_v2';
  const ACTIVE_KEY = 'vs_success_active_profile_v2';
  const DEFAULT_PROFILE_ID = 'default-bisu';

  function nowGreeting() {
    const h = new Date().getHours();
    if (h < 12) return 'Good Morning / सुप्रभात';
    if (h < 17) return 'Good Afternoon / नमस्कार';
    if (h < 21) return 'Good Evening / शुभ संध्या';
    return 'Good Night / शुभ रात्रि';
  }

  function defaultProfileData(id, name, title, meta) {
    return {
      id,
      name: name || 'Bisu',
      title: title || 'BTech CSE Beginner',
      avatar: '🚀',
      ownedAvatars: ['🚀'],
      level: 1,
      xp: 0,
      coins: 50,
      diamonds: 5,
      streak: 1,
      lastActiveDate: todayStr(),
      lives: 5,
      maxLives: 5,
      world: 'space',
      badges: [],
      dailyMissions: null,
      diamondLog: { date: todayStr(), count: 0 },
      sessions: [],
      dailyAggregates: {},
      missedKeys: {},
      completedLessons: [],
      bestSprint: 0,
      arcadeBest: 0,
      speedLabRecent: [],
      labHistory: [],
      languageQuest: {},
      battleRecords: [],
      prefs: {
        soundOn: true,
        voiceLabelsOn: false,
        reducedMotion: false,
        largeText: false,
        highContrast: false,
        interestPlan: 'free'
      },
      authMethod: (meta && meta.authMethod) || 'local',
      contact: (meta && meta.contact) || '',
      createdAt: new Date().toISOString()
    };
  }

  function todayStr(d) {
    const dt = d || new Date();
    const y = dt.getFullYear();
    const m = String(dt.getMonth() + 1).padStart(2, '0');
    const day = String(dt.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
  }

  function readJSON(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch {
      return fallback;
    }
  }

  function writeJSON(key, val) {
    try {
      localStorage.setItem(key, JSON.stringify(val));
      return true;
    } catch {
      return false;
    }
  }

  // Deterministic lightweight hash fallback (used only if SubtleCrypto is unavailable e.g. non-secure context)
  function fallbackHash(str) {
    let h1 = 0xdeadbeef ^ str.length;
    let h2 = 0x41c6ce57 ^ str.length;
    for (let i = 0; i < str.length; i++) {
      const ch = str.charCodeAt(i);
      h1 = Math.imul(h1 ^ ch, 2654435761);
      h2 = Math.imul(h2 ^ ch, 1597334677);
    }
    h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
    h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
    return (4294967296 * (2097151 & h2) + (h1 >>> 0)).toString(16);
  }

  async function hashPassword(password, salt) {
    const input = `${salt}::${password}::vs-success`;
    if (global.crypto && global.crypto.subtle && global.TextEncoder) {
      try {
        const buf = new TextEncoder().encode(input);
        const hash = await global.crypto.subtle.digest('SHA-256', buf);
        return Array.from(new Uint8Array(hash)).map(b => b.toString(16).padStart(2, '0')).join('');
      } catch {
        return fallbackHash(input);
      }
    }
    return fallbackHash(input);
  }

  function loadAllProfiles() {
    let map = readJSON(STORE_KEY, null);
    if (!map || typeof map !== 'object') {
      map = {};
      map[DEFAULT_PROFILE_ID] = defaultProfileData(DEFAULT_PROFILE_ID, 'Bisu', 'BTech CSE Student', { authMethod: 'local' });
      writeJSON(STORE_KEY, map);
    }
    return map;
  }

  function saveAllProfiles(map) {
    writeJSON(STORE_KEY, map);
  }

  function getActiveId() {
    const id = localStorage.getItem(ACTIVE_KEY);
    if (id === '__EXITED__') return null;
    const map = loadAllProfiles();
    if (id && map[id]) return id;
    const first = Object.keys(map)[0] || DEFAULT_PROFILE_ID;
    if (!map[first]) {
      map[first] = defaultProfileData(first, 'Bisu', 'BTech CSE Student');
      saveAllProfiles(map);
    }
    localStorage.setItem(ACTIVE_KEY, first);
    return first;
  }

  function getActiveProfile() {
    const id = getActiveId();
    if (!id) return null;
    const map = loadAllProfiles();
    const p = map[id];
    if (!p) return null;
    // Migrate missing fields safely
    const base = defaultProfileData(p.id, p.name, p.title);
    const merged = { ...base, ...p, prefs: { ...base.prefs, ...(p.prefs || {}) } };
    if (!merged.dailyAggregates) merged.dailyAggregates = {};
    if (!merged.missedKeys) merged.missedKeys = {};
    if (!merged.ownedAvatars || !merged.ownedAvatars.length) merged.ownedAvatars = ['🚀'];
    // Update streak based on lastActiveDate
    const today = todayStr();
    if (merged.lastActiveDate !== today) {
      const prev = new Date(merged.lastActiveDate + 'T00:00:00');
      const now = new Date(today + 'T00:00:00');
      const diffDays = Math.round((now - prev) / 86400000);
      if (diffDays === 1) {
        merged.streak = (merged.streak || 0) + 1;
      } else if (diffDays > 1) {
        merged.streak = 1;
      }
      merged.lastActiveDate = today;
      merged.lives = merged.maxLives || 5;
      map[id] = merged;
      saveAllProfiles(map);
    }
    return merged;
  }

  function updateActiveProfile(mutator) {
    const id = getActiveId();
    if (!id) return null;
    const map = loadAllProfiles();
    const base = defaultProfileData(id, 'Bisu', 'BTech CSE Student');
    const cur = map[id] ? { ...base, ...map[id], prefs: { ...base.prefs, ...(map[id].prefs || {}) } } : base;
    mutator(cur);
    map[id] = cur;
    saveAllProfiles(map);
    return cur;
  }

  function listProfiles() {
    const map = loadAllProfiles();
    return Object.values(map);
  }

  function createProfile(name, title) {
    const cleanName = (name || '').trim().slice(0, 30);
    if (!cleanName) return { ok: false, error: 'Please enter a player name.' };
    const cleanTitle = (title || '').trim().slice(0, 36) || 'Typing Learner';
    const id = 'p-' + Date.now() + '-' + Math.random().toString(36).slice(2, 6);
    const map = loadAllProfiles();
    map[id] = defaultProfileData(id, cleanName, cleanTitle, { authMethod: 'local' });
    saveAllProfiles(map);
    localStorage.setItem(ACTIVE_KEY, id);
    return { ok: true, profile: map[id] };
  }

  function selectProfile(id) {
    const map = loadAllProfiles();
    if (!map[id]) return { ok: false, error: 'Profile not found.' };
    localStorage.setItem(ACTIVE_KEY, id);
    return { ok: true, profile: getActiveProfile() };
  }

  function editActiveProfile(name, title) {
    const cleanName = (name || '').trim().slice(0, 30);
    if (!cleanName) return { ok: false, error: 'Name cannot be empty.' };
    const cleanTitle = (title || '').trim().slice(0, 36);
    const updated = updateActiveProfile(p => {
      p.name = cleanName;
      p.title = cleanTitle;
    });
    return { ok: true, profile: updated };
  }

  function exitProfile() {
    localStorage.setItem(ACTIVE_KEY, '__EXITED__');
  }

  /* Local Email / Mobile Account Sign Up & Login */
  function normalizeContact(method, value) {
    const raw = (value || '').trim();
    if (method === 'mobile') {
      const digits = raw.replace(/\D/g, '');
      return digits;
    }
    return raw.toLowerCase();
  }

  function validateContact(method, value) {
    const norm = normalizeContact(method, value);
    if (method === 'mobile') {
      if (!/^[6-9]\d{9}$/.test(norm) && !/^\d{10,12}$/.test(norm)) {
        return { ok: false, error: 'Enter a valid 10-digit mobile number (e.g. 9876543210).' };
      }
      return { ok: true, value: norm };
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(norm)) {
      return { ok: false, error: 'Enter a valid email ID (e.g. bisu@example.com).' };
    }
    return { ok: true, value: norm };
  }

  async function signUp({ name, method, contact, password, title }) {
    const cleanName = (name || '').trim().slice(0, 30);
    if (!cleanName) return { ok: false, error: 'Please enter your name / कृपया नाम लिखें।' };
    const check = validateContact(method, contact);
    if (!check.ok) return check;
    if (!password || password.length < 4) {
      return { ok: false, error: 'Password must be at least 4 characters / पासवर्ड कम से कम 4 अक्षर का हो।' };
    }

    const accounts = readJSON(ACCOUNTS_KEY, {});
    const key = `${method}:${check.value}`;
    if (accounts[key]) {
      return { ok: false, error: `This ${method} is already registered locally. Please Login instead.` };
    }

    const salt = Math.random().toString(36).slice(2, 10) + Date.now().toString(36);
    const hash = await hashPassword(password, salt);
    const profileId = 'acc-' + Date.now() + '-' + Math.random().toString(36).slice(2, 6);

    accounts[key] = {
      key,
      method,
      contact: check.value,
      name: cleanName,
      salt,
      hash,
      profileId,
      createdAt: new Date().toISOString()
    };
    writeJSON(ACCOUNTS_KEY, accounts);

    const map = loadAllProfiles();
    map[profileId] = defaultProfileData(profileId, cleanName, (title || 'VS Success Member').trim(), {
      authMethod: method,
      contact: check.value
    });
    saveAllProfiles(map);
    localStorage.setItem(ACTIVE_KEY, profileId);

    return { ok: true, profile: map[profileId], method, contact: check.value };
  }

  async function login({ method, contact, password }) {
    const check = validateContact(method, contact);
    if (!check.ok) return check;
    if (!password) return { ok: false, error: 'Please enter your password.' };

    const accounts = readJSON(ACCOUNTS_KEY, {});
    const key = `${method}:${check.value}`;
    const acc = accounts[key];
    if (!acc) {
      return { ok: false, error: `No local account found for this ${method}. Please Sign Up first.` };
    }

    const hash = await hashPassword(password, acc.salt);
    if (hash !== acc.hash) {
      return { ok: false, error: 'Incorrect password / गलत पासवर्ड।' };
    }

    const map = loadAllProfiles();
    if (!map[acc.profileId]) {
      map[acc.profileId] = defaultProfileData(acc.profileId, acc.name, 'VS Success Member', {
        authMethod: method,
        contact: check.value
      });
      saveAllProfiles(map);
    }
    localStorage.setItem(ACTIVE_KEY, acc.profileId);
    return { ok: true, profile: getActiveProfile() };
  }

  function listAccountsCount() {
    const accounts = readJSON(ACCOUNTS_KEY, {});
    return Object.keys(accounts).length;
  }

  global.VSProfiles = {
    todayStr,
    nowGreeting,
    getActiveId,
    getActiveProfile,
    updateActiveProfile,
    listProfiles,
    createProfile,
    selectProfile,
    editActiveProfile,
    exitProfile,
    signUp,
    login,
    validateContact,
    listAccountsCount
  };
})(window);
