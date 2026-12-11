(() => {
  'use strict';

  const REAL_STORAGE_KEY = 'full-of-life-data-v1';
  const SAMPLE_STORAGE_KEY = 'full-of-life-sample-data-v1';
  const MODE_KEY = 'full-of-life-mode';
  const LAST_BACKUP_KEY = 'full-of-life-last-backup';
  const BACKUP_SNOOZE_KEY = 'full-of-life-backup-snooze';
  const sampleMode = (() => { try { return localStorage.getItem(MODE_KEY) === 'sample'; } catch { return false; } })();
  // Sample mode reads and writes its own copy, so real entries are never touched while it is on.
  const STORAGE_KEY = sampleMode ? SAMPLE_STORAGE_KEY : REAL_STORAGE_KEY;
  const ASSET_DB = sampleMode ? 'full-of-life-sample-assets-v1' : 'full-of-life-assets-v1';
  // Dates follow the time zone of the phone or laptop in use.
  const TIME_ZONE = Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC';
  const ASSET_STORE = 'images';
  const FEELINGS = ['Calm', 'Happy', 'Hopeful', 'Sad', 'Worried', 'Overwhelmed'];
  const ENERGY_FEELINGS = ['Tired', 'Restless', 'Lively'];
  const JOURNAL_PROMPTS = [
    'Which moment from today do I want to remember?',
    'What felt meaningful or pleasant today, even in a small way?',
    'What did I need today, and how did I respond?'
  ];
  const DISCOVERY_PROMPTS = [
    'What kinds of moments make me feel most like myself?',
    'What have I been curious about lately?',
    'What does feeling connected look like for me?',
    'What is something I want more room for in my life?',
    'Which small things help a day feel like mine?'
  ];
  const HOBBY_CATEGORIES = ['All', 'Creative', 'Active', 'Social', 'Nature', 'Learning', 'Restful'];
  const WORKOUT_TEMPLATES = {
    posterior: { title: 'Full Body Posterior', exercises: [['Romanian deadlift','Strength'],['Hip thrust','Strength'],['Seated hamstring curl','Strength'],['Chest-supported row','Strength'],['Easy cardio','Cardio'],['Mobility of choice','Mobility']] },
    anterior: { title: 'Full Body Anterior', exercises: [['Leg press','Strength'],['Chest press','Strength'],['Shoulder press','Strength'],['Leg extension','Strength'],['Easy cardio','Cardio'],['Mobility of choice','Mobility']] },
    legs: { title: 'Legs', exercises: [['Squat or leg press','Strength'],['Romanian deadlift','Strength'],['Split squat','Strength'],['Seated hamstring curl','Strength'],['Calf raise','Strength'],['Easy cardio','Cardio'],['Mobility of choice','Mobility']] }
  };
  const HOBBY_IDEAS = [
    { id: 'collage', category: 'Creative', title: 'Make a tiny collage', description: 'Arrange scraps, colors, or printed pictures into one small page.', setup: 'Paper and anything you already have' },
    { id: 'phone-photography', category: 'Creative', title: 'Try phone photography', description: 'Look for interesting light, shadows, or shapes on a short walk.', setup: 'Your phone · 10 minutes' },
    { id: 'pixel-art', category: 'Creative', title: 'Draw pixel art', description: 'Make a little character or object one square at a time.', setup: 'Free drawing app or graph paper' },
    { id: 'dance', category: 'Active', title: 'Learn a short dance', description: 'Pick a song and learn a few moves at your own pace.', setup: 'A song · a little floor space' },
    { id: 'stretch', category: 'Active', title: 'Explore gentle stretching', description: 'Try a few comfortable stretches and notice what feels good.', setup: 'No equipment needed' },
    { id: 'badminton', category: 'Active', title: 'Play badminton', description: 'Have a casual rally with someone, or practice a few serves.', setup: 'A racket and a place to play' },
    { id: 'board-game', category: 'Social', title: 'Host a board-game evening', description: 'Choose a simple game and invite one or two people.', setup: 'A game you already own or can borrow' },
    { id: 'cook-together', category: 'Social', title: 'Cook something together', description: 'Pick a new snack or recipe to make with a friend or family member.', setup: 'A recipe and a willing kitchen buddy' },
    { id: 'book-club', category: 'Social', title: 'Start a tiny book club', description: 'Read a few pages with someone and talk about one part you liked.', setup: 'A book, article, or short story' },
    { id: 'herbs', category: 'Nature', title: 'Grow a small herb', description: 'Try growing mint or basil on a sunny windowsill.', setup: 'A small pot, soil, and seeds or a cutting' },
    { id: 'plant-sketching', category: 'Nature', title: 'Sketch a plant', description: 'Notice its shapes and draw it loosely, without aiming for perfect.', setup: 'Paper and a pen' },
    { id: 'birdwatching', category: 'Nature', title: 'Notice local birds', description: 'Spend a few quiet minutes spotting birds and their colors or sounds.', setup: 'A window or nearby outdoor spot' },
    { id: 'design-basics', category: 'Learning', title: 'Learn one design idea', description: 'Explore color, type, or layout, then try one small example.', setup: 'A short lesson or one-page practice' },
    { id: 'language-phrases', category: 'Learning', title: 'Collect useful phrases', description: 'Learn a few everyday phrases in a language that interests you.', setup: 'A free lesson or phrase list' },
    { id: 'chess-puzzles', category: 'Learning', title: 'Try a chess puzzle', description: 'Work through one puzzle and learn a new move or pattern.', setup: 'A chessboard or free puzzle app' },
    { id: 'reading', category: 'Restful', title: 'Find a cozy reading rhythm', description: 'Read a few pages of something you enjoy, then stop whenever you like.', setup: 'A book, comic, or article' },
    { id: 'puzzles', category: 'Restful', title: 'Make a puzzle corner', description: 'Try a jigsaw, crossword, or word puzzle in a relaxed moment.', setup: 'A puzzle you have or can borrow' },
    { id: 'tea-tasting', category: 'Restful', title: 'Try a tea tasting', description: 'Choose a warm drink and notice its smell, warmth, and flavor.', setup: 'A drink you already enjoy' }
  ];
  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];

  function dateInCairo(date = new Date()) {
    const parts = new Intl.DateTimeFormat('en-CA', { timeZone: TIME_ZONE, year: 'numeric', month: '2-digit', day: '2-digit' }).formatToParts(date);
    const part = type => parts.find(item => item.type === type)?.value || '00';
    return `${part('year')}-${part('month')}-${part('day')}`;
  }
  const today = dateInCairo();
  const initialState = {
    activeTab: 'today', selectedDate: today, profile: { birthday: '', photoId: null, spotifyClientId: '', movementOptions: [], meTimeOptions: [], sections: { prayers: false, course: false } },
    days: {}, periods: {}, goals: [], goalCheckins: [], goalDailyCheckins: {}, focusGoalId: '', reflections: [], workoutSessions: [], designerPlan: { weekOne: [] }, designerSteps: [
      { id: 'first-lesson', title: 'First lesson', status: 'not-started', lesson: '', practice: '', ideas: '', reflection: '' }
    ], memories: [], savedAnswers: [], savedHobbies: [], hobbyTries: [], spotify: { token: '', expiresAt: 0, refreshToken: '' },
    syncMeta: { fields: {}, deleted: {} }
  };
  const SAMPLE_SCENES = {
    'sample-photo-sunset': ['#fcdcc5', '#ef6a3f', '#f4c453', '#96a8fe'],
    'sample-photo-park': ['#d9f855', '#96a8fe', '#fffdf8', '#5a8f4e'],
    'sample-photo-night': ['#292633', '#96a8fe', '#fffdf8', '#5b4f8a'],
    'sample-photo-cafe': ['#fcdcc5', '#96a8fe', '#ef6a3f', '#d9f855'],
    'sample-photo-sea': ['#96a8fe', '#fffdf8', '#f4c453', '#4f63c9'],
    'sample-photo-flowers': ['#d9f855', '#ef6a3f', '#fcdcc5', '#5a8f4e']
  };
  const SAMPLE_TRACKS = [
    { name: 'Paper Planes at Noon', artists: 'The Quiet Hours' }, { name: 'Lemon Light', artists: 'Mira Sol' },
    { name: 'Slow Bloom', artists: 'Juniper & June' }, { name: 'Window Seat', artists: 'Kite Club' },
    { name: 'Sunday Static', artists: 'Pixel Harbor' }, { name: 'Little Orbit', artists: 'Nova Lane' },
    { name: 'Warm Tape', artists: 'The Quiet Hours' }, { name: 'Tangerine Sky', artists: 'Mira Sol' },
    { name: 'Soft Focus', artists: 'Field Notes' }, { name: 'Bus Stop Daydream', artists: 'Kite Club' }
  ];
  let state = loadState();
  let explorePage = 'hub';
  let recapMode = 'weekly';
  let calendarMonth = today.slice(0, 7);
  let uploadContext = null;
  let uploadCapture = false;
  let toastTimeout = null;
  let currentDiscoveryPrompt = 0;
  let memoryDraftPhotoId = null;
  let goalCheckinOpen = false;
  let spotifyResults = [];
  let recentlyPlayed = [];
  let recentMusicStatus = 'idle';
  let recentMusicError = '';
  let hobbyCategory = 'All';
  let hobbyReflectionFor = '';
  const discoveryDrafts = {};
  const assetUrls = new Map();

  /* ---------- Change stamps (used by backup Merge: the newer edit wins) ---------- */
  const SYNC_FIELDS = ['profile', 'periods', 'goalCheckins', 'focusGoalId', 'designerPlan', 'savedHobbies'];
  const STAMPED_LISTS = ['goals', 'memories', 'savedAnswers', 'hobbyTries', 'workoutSessions', 'designerSteps', 'reflections'];
  const stampCache = new Map();
  const withoutStamp = value => JSON.stringify(value, (key, item) => key === 'updatedAt' ? undefined : item);
  function stampedRecords(source) {
    const records = [];
    for (const [date, day] of Object.entries(source.days || {})) if (day && typeof day === 'object') records.push([`day:${date}`, day]);
    for (const [date, entry] of Object.entries(source.goalDailyCheckins || {})) if (entry && typeof entry === 'object') records.push([`checkin:${date}`, entry]);
    for (const list of STAMPED_LISTS) for (const item of source[list] || []) if (item && item.id) records.push([`${list}:${item.id}`, item]);
    return records;
  }
  function stampChanges(initial = false) {
    const now = Date.now();
    const seen = new Set();
    for (const [key, record] of stampedRecords(state)) {
      const snapshot = withoutStamp(record);
      if (!initial && stampCache.get(key) !== snapshot) record.updatedAt = now;
      stampCache.set(key, snapshot); seen.add(key);
    }
    // Remember removals, so another device does not bring them back when syncing.
    for (const key of [...stampCache.keys()]) {
      if (key.startsWith('field:') || seen.has(key)) continue;
      if (!initial) state.syncMeta.deleted[key] = now;
      stampCache.delete(key);
    }
    // Other settings (profile, period marks, saved hobbies...) sync as a whole: the newer change wins.
    for (const field of SYNC_FIELDS) {
      const key = `field:${field}`; const snapshot = JSON.stringify(state[field] ?? null);
      if (!initial && stampCache.has(key) && stampCache.get(key) !== snapshot) state.syncMeta.fields[field] = now;
      stampCache.set(key, snapshot);
    }
  }
  stampChanges(true);

  /* ---------- Sample data mode ---------- */
  function samplePhotoUrl(key) {
    const colors = SAMPLE_SCENES[key]; if (!colors) return null;
    const [sky, accent, light, ground] = colors;
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32" shape-rendering="crispEdges"><rect width="32" height="32" fill="${sky}"/><rect x="21" y="5" width="6" height="6" fill="${light}"/><rect x="20" y="6" width="8" height="4" fill="${light}"/><rect x="3" y="7" width="7" height="2" fill="${light}"/><rect x="5" y="5" width="4" height="2" fill="${light}"/><rect x="0" y="20" width="32" height="12" fill="${ground}"/><rect x="0" y="17" width="12" height="4" fill="${accent}"/><rect x="4" y="14" width="6" height="3" fill="${accent}"/><rect x="18" y="18" width="14" height="3" fill="${accent}"/><rect x="23" y="15" width="7" height="3" fill="${accent}"/><rect x="4" y="25" width="3" height="2" fill="${light}"/><rect x="14" y="27" width="4" height="2" fill="${light}"/><rect x="25" y="24" width="3" height="2" fill="${light}"/></svg>`;
    return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
  }
  function buildSampleState() {
    let seed = 7;
    const rand = () => { seed = (seed * 9301 + 49297) % 233280; return seed / 233280; };
    const pick = list => list[Math.floor(rand() * list.length)];
    const feelings = ['Calm', 'Happy', 'Hopeful', 'Happy', 'Calm', 'Hopeful', 'Worried', 'Sad'];
    const energies = ['Lively', 'Restless', 'Tired', 'Lively'];
    const journals = [
      'Finished the color study I kept putting off. It looks better than I expected, and I left the studio humming.',
      'Long shift, but I took the slow way home and watched the sky turn orange. Small reset.',
      'Tried a new cafe with Lina. We sketched on napkins and laughed about our worst first drafts.',
      'Quiet day. Read on the balcony, made pasta, went to bed early. Exactly what I needed.',
      'Class critique went well. Someone said my poster felt calm and clear, which is the whole point.',
      'Felt a bit scattered this morning. A short walk and a playlist helped me find my pace again.',
      'Rearranged my desk and pinned up this week\'s sketches. The wall finally feels like mine.',
      'Called my grandmother and she told me the story about the lemon tree again. I wrote it down this time.'
    ];
    const sampleTasks = [['Sketch three logo ideas', 'done'], ['Reply to Lina about the zine', 'pending'], ['Water the plants', 'done'], ['Print the poster draft', 'pending'], ['Return library books', 'done'], ['Plan Sunday picnic', 'pending']];
    const photoKeys = Object.keys(SAMPLE_SCENES);
    const makeDay = (offset, rich) => {
      const kind = offset === 0 ? 'both' : pick(['work', 'college', 'both', 'off', 'college']);
      const prayers = ['Fajr', 'Dhuhr', 'Asr', 'Maghrib', 'Isha'].map(title => ({ id: title.toLowerCase(), title, status: 'pending' }));
      const status = () => offset === 0 ? 'pending' : pick(['done', 'done', 'skip']);
      const tasks = (offset === 0 ? sampleTasks.slice(0, 3) : rich ? [pick(sampleTasks)] : []).map(([title, done]) => ({ id: id() + offset, title, status: offset === 0 ? done : 'done', custom: true }));
      return {
        kind, shift: ['work', 'both'].includes(kind) ? (offset === 0 ? '10-6' : pick(['10-6', '12-8'])) : '', shiftStart: '', shiftEnd: '',
        feeling: offset === 0 ? 'Hopeful' : pick(feelings), energy: offset === 0 ? 'Lively' : pick(energies),
        movement: offset === 0 ? ['Gentle movement'] : [pick(['Workout', 'Gentle movement', 'Rest'])], movementCustom: '',
        meTime: offset === 0 ? ['Music', 'Hobby'] : [pick(['Rest', 'Hobby', 'Music', 'Quiet time', 'Connect with someone'])], meTimeCustom: '', prayers,
        activities: [
          { id: id() + 'a' + offset, title: 'Morning pages', status: offset === 0 ? 'done' : status(), custom: false },
          { id: id() + 'm' + offset, title: 'Movement', status: 'pending', custom: false, selectionKey: 'movement' },
          { id: id() + 't' + offset, title: 'Me time', status: 'pending', custom: false, selectionKey: 'meTime' }
        ],
        tasks, journal: offset === 0 ? 'Woke up early and had coffee by the window before class. Spent my lunch break sketching shapes for the zine cover, and I think the lemon idea is the one. Ending the day with a slow walk and my favorite playlist.' : rich ? pick(journals) : '',
        photos: offset === 0 ? ['sample-photo-cafe', 'sample-photo-sunset', 'sample-photo-flowers'] : rich && rand() > 0.55 ? [pick(photoKeys)] : [],
        songs: offset === 0 || (rich && rand() > 0.5) ? [pick(SAMPLE_TRACKS)].map(track => ({ id: id() + 's' + offset, ...track, image: '', url: '' })) : []
      };
    };
    const days = {};
    for (let offset = 0; offset <= 40; offset++) {
      if (offset > 0 && rand() < 0.18) continue;
      days[addDays(today, -offset)] = makeDay(offset, offset === 0 || rand() < 0.75);
    }
    const goalDailyCheckins = {};
    const answers = ['Two pages of the course and a tiny sketch.', 'Practised gradients for 20 minutes.', 'Ran a little further than last week.', 'Just showed up, and that counts.', 'Watched one lesson and took notes.', ''];
    for (let offset = 1; offset <= 26; offset++) {
      if (offset > 14 && rand() < 0.3) continue;
      const date = addDays(today, -offset);
      goalDailyCheckins[date] = { date, question: 'What moved you closer today?', answer: pick(answers), step: '', stepStatus: 'done' };
    }
    const milestone = (title, doneOffset, note = '') => ({ id: id() + title.length, title, done: doneOffset !== null, doneDate: doneOffset !== null ? addDays(today, -doneOffset) : '', note });
    const goals = [
      { id: 'sample-goal-course', title: 'Finish my illustration course', why: 'I want my ideas to look the way they feel in my head.', targetDate: addDays(today, 54), createdAt: addDays(today, -30),
        milestones: [milestone('Watch the first five lessons', 24, 'Took more notes than I expected.'), milestone('Draw one character every day for a week', 15), milestone('Make a full color study', 4, 'The lemon palette worked.'), milestone('Finish the final poster', null), milestone('Share it with my class', null)],
        updates: [], nextStep: 'Ten minutes on: Finish the final poster' },
      { id: 'sample-goal-run', title: 'Run 5 km without stopping', why: 'To feel strong and clear-headed.', targetDate: addDays(today, 88), createdAt: addDays(today, -20),
        milestones: [milestone('Run 1 km without stopping', 16), milestone('Run 3 km', null), milestone('Run 5 km', null)], updates: [], nextStep: '' },
      { id: 'sample-goal-books', title: 'Read 12 books this year', why: 'Reading slows my mind down in a good way.', targetDate: addDays(today, 31), createdAt: addDays(today, -40), paused: true, pausedRanges: [{ start: addDays(today, -6), end: null }],
        milestones: [milestone('Read 6 books', 35), milestone('Read 9 books', 12), milestone('Read 12 books', null)], updates: [], nextStep: '' }
    ];
    const periodStart = addDays(today, -13);
    return {
      activeTab: 'today', selectedDate: today,
      profile: { birthday: '2000-04-18', photoId: null, spotifyClientId: '', movementOptions: [], meTimeOptions: [] },
      days, periods: { [periodStart]: ['start'], [addDays(periodStart, 5)]: ['end'] }, goals, goalCheckins: [], goalDailyCheckins, focusGoalId: 'sample-goal-course', reflections: [],
      workoutSessions: [
        { id: 'sample-w1', date: addDays(today, -2), type: 'legs', title: 'Legs', duration: '40', feeling: 'Strong and steady.', exercises: [{ category: 'Strength', name: 'Squat', sets: '3', reps: '10', load: '20 kg', rest: '90 s' }, { category: 'Cardio', name: 'Easy cardio', sets: '', reps: '10 min', load: '', rest: '' }] },
        { id: 'sample-w2', date: addDays(today, -5), type: 'anterior', title: 'Full Body Anterior', duration: '35', feeling: 'Tired at first, good after.', exercises: [{ category: 'Strength', name: 'Chest press', sets: '3', reps: '12', load: '15 kg', rest: '60 s' }] },
        { id: 'sample-w3', date: addDays(today, -9), type: 'posterior', title: 'Full Body Posterior', duration: '45', feeling: '', exercises: [{ category: 'Strength', name: 'Hip thrust', sets: '3', reps: '10', load: '30 kg', rest: '90 s' }] }
      ],
      designerPlan: { weekOne: [] },
      designerSteps: [
        { id: 'first-lesson', title: 'Shapes and silhouettes', status: 'finished', lesson: 'Simple shapes read faster than detailed ones.', practice: 'Drew 20 cats using only circles and triangles.', ideas: 'A zine of tiny shape animals.', reflection: 'Fun once I stopped trying to be perfect.' },
        { id: 'sample-step-2', title: 'Color and mood', status: 'in-progress', lesson: 'Warm colors come forward, cool colors step back.', practice: 'Three versions of the same poster in different palettes.', ideas: 'Lemon, tomato and sky blue.', reflection: '' },
        { id: 'sample-step-3', title: 'Final poster', status: 'not-started', lesson: '', practice: '', ideas: 'Make space to think.', reflection: '' }
      ],
      memories: [
        { id: 'sample-m1', date: addDays(today, -3), note: 'Picnic in the park, everyone brought one snack and one song.', caption: 'Golden hour', photoId: 'sample-photo-park' },
        { id: 'sample-m2', date: addDays(today, -11), note: 'Got the first real compliment on my design work.', caption: '', photoId: null },
        { id: 'sample-m3', date: addDays(today, -19), note: 'Sea day with the family.', caption: 'Saltwater hair', photoId: 'sample-photo-sea' }
      ],
      savedAnswers: [
        { id: 'sample-a1', date: addDays(today, -4), prompt: 'Which small things help a day feel like mine?', answer: 'Coffee before anyone else is awake, and a playlist I chose myself.' },
        { id: 'sample-a2', date: addDays(today, -14), prompt: 'What have I been curious about lately?', answer: 'Risograph printing and how zines are made.' }
      ],
      savedHobbies: ['collage', 'tea-tasting', 'design-basics'],
      hobbyTries: [{ id: 'sample-h1', hobbyId: 'reading', title: 'Find a cozy reading rhythm', date: addDays(today, -6), note: 'Twenty pages before bed. Slept better.' }, { id: 'sample-h2', hobbyId: 'collage', title: 'Make a tiny collage', date: addDays(today, -12), note: 'Used old magazines. Messy and great.' }],
      spotify: { token: '', expiresAt: 0, refreshToken: '' }
    };
  }
  function setSampleMode(on) {
    try {
      if (on) { localStorage.setItem(SAMPLE_STORAGE_KEY, JSON.stringify(buildSampleState())); localStorage.setItem(MODE_KEY, 'sample'); }
      else { localStorage.setItem(MODE_KEY, 'real'); localStorage.removeItem(SAMPLE_STORAGE_KEY); }
    } catch { showToast('This browser would not switch modes. Check that storage is available.'); return; }
    if (!on) { try { indexedDB.deleteDatabase('full-of-life-sample-assets-v1'); } catch { /* nothing to clear */ } }
    location.reload();
  }
  function renderSampleCard() {
    return `<section class="card card-lime sample-card" id="sample-card"><p class="section-label">For screenshots</p><h2>Sample data mode</h2>${sampleMode
      ? `<div class="spotify-status"><span class="spotify-status-dot is-connected"></span><strong>Sample mode is on</strong></div><p class="quiet-copy" style="margin-top:10px">You are seeing made-up entries. Your real entries are saved and untouched, and they come back when you switch off. Anything you change now only changes the sample copy.</p><div class="button-row" style="margin-top:12px"><button type="button" class="button" data-action="sample-off">Switch off, show my real data</button><button type="button" class="button-quiet button-small" data-action="sample-reset">Fresh sample data</button></div>`
      : `<p class="quiet-copy">Fill every page with made-up entries so you can take full, clean screenshots. Your birthday, prayers, journal, photos, goals and course plan stay hidden, and your real entries are kept safe and untouched.</p><button type="button" class="button-secondary" style="margin-top:12px" data-action="sample-on">Switch on sample mode</button>`}</section>`;
  }
  function renderSampleDesignerPlan() {
    return `<section class="designer-plan card card-orange"><div class="designer-plan-heading"><div><p class="section-label">Your design-school notebook</p><h2>Illustration Foundations</h2><p>A self-paced course: shapes, color, and a first finished poster.</p></div><span class="plan-stamp">8 weeks</span></div><div class="plan-facts"><div><strong>4 hours</strong><span>each week</span></div><div><strong>2 sessions</strong><span>2h learn · 2h make</span></div><div><strong>Notes</strong><span>sketchbook + digital</span></div></div><div class="week-one-banner"><span>WEEK 03</span><h3>Color and mood</h3><p>Try one idea in three palettes, then pick the one that feels right.</p></div></section>`;
  }

  function loadState() {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || 'null');
      if (sampleMode && (!saved || typeof saved !== 'object')) return normalizeState(buildSampleState());
      const loaded = normalizeState(saved);
      if (!sampleMode && saved && typeof saved === 'object' && !saved.profile?.sections) {
        // Entries made before accounts existed: keep prayers and the course plan switched on.
        loaded.profile.sections = { prayers: true, course: true };
        loaded.syncMeta.fields.profile = Date.now();
        try { localStorage.setItem(STORAGE_KEY, JSON.stringify(loaded)); } catch { /* keep in memory */ }
      }
      return loaded;
    } catch { return sampleMode ? normalizeState(buildSampleState()) : structuredClone(initialState); }
  }
  function normalizeState(saved) {
    try {
      if (!saved || typeof saved !== 'object') return structuredClone(initialState);
      return {
        ...structuredClone(initialState), ...saved,
        profile: { ...initialState.profile, ...(saved.profile || {}), sections: { ...initialState.profile.sections, ...(saved.profile?.sections || {}) } },
        syncMeta: { fields: { ...(saved.syncMeta?.fields || {}) }, deleted: { ...(saved.syncMeta?.deleted || {}) } },
        spotify: { ...initialState.spotify, ...(saved.spotify || {}) },
        days: saved.days || {}, periods: saved.periods || {}, goals: (saved.goals || []).map(normalizeGoal), goalDailyCheckins: saved.goalDailyCheckins && typeof saved.goalDailyCheckins === 'object' ? saved.goalDailyCheckins : {}, reflections: saved.reflections || [],
        goalCheckins: saved.goalCheckins || [], workoutSessions: saved.workoutSessions || [], designerPlan: { ...initialState.designerPlan, ...(saved.designerPlan || {}), weekOne: Array.isArray(saved.designerPlan?.weekOne) ? saved.designerPlan.weekOne : [] }, designerSteps: saved.designerSteps || structuredClone(initialState.designerSteps),
        memories: saved.memories || [], savedAnswers: saved.savedAnswers || [], savedHobbies: saved.savedHobbies || [], hobbyTries: saved.hobbyTries || []
      };
    } catch { return structuredClone(initialState); }
  }
  function save() {
    stampChanges();
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); }
    catch { showToast('This device is low on storage. Try removing a large photo.'); }
    scheduleSync();
  }
  function esc(value = '') {
    return String(value).replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char]);
  }
  function id() { return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`; }
  function formatDate(iso, options = { dateStyle: 'full' }) {
    if (!iso) return '';
    const [year, month, day] = iso.split('-').map(Number);
    return new Intl.DateTimeFormat('en', { ...options, timeZone: TIME_ZONE }).format(new Date(Date.UTC(year, month - 1, day, 12)));
  }
  function shortDate(iso) { return formatDate(iso, { month: 'short', day: 'numeric' }); }
  function monthTitle(monthKey) {
    const [year, month] = monthKey.split('-').map(Number);
    return new Intl.DateTimeFormat('en', { month: 'long', year: 'numeric', timeZone: TIME_ZONE }).format(new Date(Date.UTC(year, month - 1, 15)));
  }
  function defaultDay() {
    return { kind: '', shift: '', shiftStart: '', shiftEnd: '', feeling: '', energy: '', movement: [], movementCustom: '', meTime: [], meTimeCustom: '', prayers: [
      { id: 'fajr', title: 'Fajr', status: 'pending' },
      { id: 'dhuhr', title: 'Dhuhr', status: 'pending' },
      { id: 'asr', title: 'Asr', status: 'pending' },
      { id: 'maghrib', title: 'Maghrib', status: 'pending' },
      { id: 'isha', title: 'Isha', status: 'pending' }
    ], activities: [
      { id: id(), title: sampleMode ? 'Morning pages' : 'Athkar', status: 'pending', custom: false },
      { id: id(), title: 'Movement', status: 'pending', custom: false, selectionKey: 'movement' },
      { id: id(), title: 'Me time', status: 'pending', custom: false, selectionKey: 'meTime' }
    ], tasks: [], journal: '', photos: [], songs: [] };
  }
  function getDay(date = state.selectedDate) {
    if (!state.days[date]) { state.days[date] = defaultDay(); save(); }
    const record = state.days[date];
    for (const key of ['activities', 'tasks', 'photos', 'songs']) if (!Array.isArray(record[key])) record[key] = [];
    if (!Array.isArray(record.prayers)) record.prayers = structuredClone(defaultDay().prayers);
    record.meTimeCustom ||= ''; record.movementCustom ||= '';
    if (!Array.isArray(record.movement)) record.movement = record.movement ? [record.movement] : [];
    if (!Array.isArray(record.meTime)) record.meTime = record.meTime ? [record.meTime] : [];
    for (const item of record.activities) {
      if (!item.selectionKey && !item.custom && item.title === 'Movement') item.selectionKey = 'movement';
      if (!item.selectionKey && !item.custom && item.title === 'Me time') item.selectionKey = 'meTime';
    }
    return record;
  }
  function navigate(tab, { keepDate = false } = {}) {
    state.activeTab = tab;
    if (tab === 'today' && !keepDate) state.selectedDate = today;
    save(); render();
    $('#main-content').focus({ preventScroll: true });
  }
  function showToast(message) {
    const toast = $('#toast'); toast.textContent = message; toast.classList.add('is-visible');
    clearTimeout(toastTimeout); toastTimeout = setTimeout(() => toast.classList.remove('is-visible'), 2500);
  }
  function selectedClass(value, current) { return Array.isArray(current) ? (current.includes(value) ? ' is-selected' : '') : value === current ? ' is-selected' : ''; }
  function heroArt() {
    return `<svg viewBox="0 0 16 16" shape-rendering="crispEdges" role="img" aria-label="Pixel sun character">
      <path fill="#292633" d="M7 0h2v2h2v1h2v2h2v2h1v2h-1v2h-2v2h-2v1H9v2H7v-2H5v-1H3v-2H1V9H0V7h1V5h2V3h2V2h2z"/>
      <path fill="#d9f855" d="M7 2h2v2h2v1h2v2h1v2h-2v2h-2v1H9v2H7v-2H5v-1H3v-2H2V7h2V5h2V4h1z"/>
      <path fill="#ef6a3f" d="M7 4h2v2h2v1h2v2h-2v2H9v1H7v-1H5V9H4V7h2V6h1z"/>
      <path fill="#292633" d="M6 7h1v1H6zm3 0h1v1H9zm-2 3h3v1H7z"/>
      <path fill="#fcdcc5" d="M5 6h1v1H5zM10 6h1v1h-1z"/>
    </svg>`;
  }
  function pageHeading(eyebrow, title, description, sticker = '') {
    const flower = `<svg viewBox="0 0 16 16" shape-rendering="crispEdges" role="img" aria-label="Pixel flower sticker"><path fill="#292633" d="M7 1h2v2h2v2h2v2h2v2h-2v2h-2v2H9v2H7v-2H5v-2H3V9H1V7h2V5h2V3h2z"/><path fill="#ef6a3f" d="M7 3h2v2h2v2h2v2h-2v2H9v2H7v-2H5v-2H3V7h2V5h2z"/><path fill="#d9f855" d="M7 7h2v2H7z"/></svg>`;
    return `<div class="page-heading"><div><p class="eyebrow">${esc(eyebrow)}</p><h1>${esc(title)}</h1><p class="subhead">${esc(description)}</p></div>${sticker ? `<span class="eyebrow-sticker">${flower}<span>${esc(sticker)}</span></span>` : ''}</div>`;
  }
  function doodleStar(fill) {
    return `<svg class="explore-sticker" viewBox="0 0 16 16" shape-rendering="crispEdges" aria-hidden="true"><path fill="#292633" d="M7 1h2v4h2V3h2v3h2v2h-3v2h2v2h-3v2H9v-3H7v3H5v-3H3v-2h3V9H3V7H1V5h4V3h2z"/><path fill="${fill}" d="M7 3h2v4h2V5h2v3h2v2h-3v2H9v-2H7v2H5v-2H3V8h4z"/></svg>`;
  }
  function scatterStickers() {
    if (!window.PixelStickers) return;
    window.PixelStickers.place($('.page'), { day: state.days[today], dateKey: today, tab: state.activeTab });
    window.PixelStickers.decorateMonth($('.page'), state.days);
  }
  function render() {
    $('#header-date').textContent = formatDate(today, { weekday: 'short', month: 'short', day: 'numeric' });
    updateAvatar();
    $$('.nav-item').forEach(button => {
      const active = button.dataset.tab === state.activeTab;
      button.classList.toggle('is-active', active);
      if (active) button.setAttribute('aria-current', 'page'); else button.removeAttribute('aria-current');
    });
    const page = state.activeTab === 'today' ? renderToday()
      : state.activeTab === 'calendar' ? renderCalendar()
      : state.activeTab === 'journal' ? renderJournal()
      : state.activeTab === 'goals' ? renderGoals()
      : state.activeTab === 'explore' ? renderExplore()
      : renderProfile();
    $('#main-content').innerHTML = page;
    enhanceProfilePage();
    scatterStickers();
    hydrateImages();
  }
  function enhanceProfilePage() {
    if (state.activeTab !== 'profile') return;
    const openedFromFile = location.protocol === 'file:';
    const previewUrl = 'http://127.0.0.1:4173/?fresh=7';
    const photoFrame = $('#profile-photo-large');
    if (photoFrame && state.profile.photoId && !photoFrame.querySelector('img')) {
      photoFrame.innerHTML = `<img data-asset="${esc(state.profile.photoId)}" alt="Your profile photo">`;
    }
    if (openedFromFile) {
      const photoWrap = $('.profile-photo-wrap');
      if (photoWrap) {
        const notice = document.createElement('p');
        notice.className = 'callout photo-storage-note';
        notice.innerHTML = `For photo saving, open the website preview: <a href="${previewUrl}">Open Full of Life</a>. The file tab and website preview keep separate saved data.`;
        photoWrap.after(notice);
      }
    }
    const spotifyCard = $('.profile-layout .stack > .card');
    if (!spotifyCard) return;
    const note = $('.music-note', spotifyCard);
    if (note) note.textContent = openedFromFile
      ? 'Spotify cannot return to a file tab. Open the website preview, then connect there.'
      : 'Connect your Spotify account once in this browser to search for songs and add them to journal dates. Spotify will ask you to approve access.';
    const redirectField = $('.redirect-uri', spotifyCard);
    if (redirectField && openedFromFile) redirectField.textContent = 'http://127.0.0.1:4173/';
    const connect = $('[data-action="spotify-connect"]', spotifyCard);
    if (connect && openedFromFile) connect.disabled = true;
    const steps = document.createElement('ol');
    steps.className = 'spotify-steps';
    const dashboardStep = document.createElement('li');
    const dashboardLink = document.createElement('a');
    dashboardLink.href = 'https://developer.spotify.com/dashboard';
    dashboardLink.target = '_blank';
    dashboardLink.rel = 'noopener noreferrer';
    dashboardLink.textContent = 'Create a Spotify developer app and copy its Client ID.';
    dashboardStep.append(dashboardLink);
    const redirectStep = document.createElement('li');
    redirectStep.textContent = 'Add the exact Redirect URI shown below to your Spotify app settings and save.';
    const connectStep = document.createElement('li');
    connectStep.textContent = 'Paste the Client ID here, save it, then choose Connect Spotify.';
    steps.append(dashboardStep, redirectStep, connectStep);
    if (note) note.after(steps);
    const fieldHint = document.createElement('p');
    fieldHint.className = 'field-hint';
    fieldHint.textContent = 'Enter the Client ID only. Never put a Client Secret in this website.';
    const clientField = $('#spotify-client-id', spotifyCard)?.closest('.field');
    if (clientField) clientField.before(fieldHint);
  }
  function updateAvatar() {
    const avatar = $('#profile-avatar');
    if (state.profile.photoId && assetUrls.has(state.profile.photoId)) avatar.innerHTML = `<img alt="" src="${assetUrls.get(state.profile.photoId)}">`;
    else avatar.textContent = 'FL';
  }
  function moodControls(day, placement = 'today') {
    return `<div class="pill-list">${FEELINGS.map(item => `<button type="button" class="pill${selectedClass(item, day.feeling)}" data-action="choose-feeling" data-feeling="${esc(item)}" data-placement="${placement}">${esc(item)}</button>`).join('')}</div>
      <form class="form-row" data-form="custom-feeling" data-placement="${placement}" style="margin-top:10px">
        <label class="visually-hidden" for="custom-feeling-${placement}">Write a feeling in your own words</label>
        <input id="custom-feeling-${placement}" class="inline-input" name="feeling" placeholder="Or write your own feeling" value="${day.feeling && !FEELINGS.includes(day.feeling) ? esc(day.feeling) : ''}" style="flex:1 1 170px">
        <button class="button-secondary button-small" type="submit">Save feeling</button>
      </form>`;
  }
  function energyControls(day, placement = 'today') {
    return `<div class="pill-list">${ENERGY_FEELINGS.map(item => `<button type="button" class="pill${selectedClass(item, day.energy)}" data-action="choose-energy" data-energy="${esc(item)}" data-placement="${placement}">${esc(item)}</button>`).join('')}</div>
      <form class="form-row" data-form="custom-energy" data-placement="${placement}" style="margin-top:10px">
        <label class="visually-hidden" for="custom-energy-${placement}">Write an energy feeling</label>
        <input id="custom-energy-${placement}" class="inline-input" name="energy" placeholder="Or describe it in your own words" value="${day.energy && !ENERGY_FEELINGS.includes(day.energy) ? esc(day.energy) : ''}" style="flex:1 1 170px">
        <button class="button-secondary button-small" type="submit">Save feeling</button>
      </form>`;
  }
  function renderDayKind(date, day) {
    return `<section class="card card-lime tilt-right">
      <p class="section-label">First, what kind of day is this?</p>
      <h2>Choose the shape of today</h2>
      <p class="quiet-copy">There’s no right kind of day. You can change this anytime.</p>
      <div class="day-kind-grid">
        ${[['work','Work'],['college','College'],['both','Both'],['off','Day off']].map(([value,label]) => `<button type="button" class="choice-card${selectedClass(value, day.kind)}" data-action="choose-kind" data-kind="${value}">${label}</button>`).join('')}
      </div>
    </section>`;
  }
  function renderShift(day) {
    if (!['work','both'].includes(day.kind)) return `<div class="callout">${day.kind === 'off' ? 'Your day off has room to be whatever you need.' : 'No work shift is set for this day.'}</div>`;
    const shifts = [['10-6','10 am–6 pm'],['12-8','12 pm–8 pm'],['custom','Edit hours']];
    return `<p class="field-label">Your work shift</p><div class="shift-row">${shifts.map(([value,label]) => `<button type="button" class="choice-card${selectedClass(value, day.shift)}" data-action="choose-shift" data-shift="${value}">${label}</button>`).join('')}</div>
      ${day.shift === 'custom' ? `<form class="form-row" data-form="custom-shift"><label class="field field-narrow"><span>Starts</span><input name="start" type="time" value="${esc(day.shiftStart)}" required></label><label class="field field-narrow"><span>Ends</span><input name="end" type="time" value="${esc(day.shiftEnd)}" required></label><button class="button-secondary button-small" type="submit">Save hours</button></form>` : ''}`;
  }
  function renderStatus(item, list) {
    return `<div class="activity-controls" role="group" aria-label="${esc(item.title)} status">
      <button type="button" class="status-button${selectedClass('done', item.status)}" data-action="set-status" data-list="${list}" data-id="${esc(item.id)}" data-status="done">Done</button>
      <button type="button" class="status-button${selectedClass('skip', item.status)}" data-action="set-status" data-list="${list}" data-id="${esc(item.id)}" data-status="skip">Not today</button>
      <button type="button" class="status-button${selectedClass('pending', item.status)}" data-action="set-status" data-list="${list}" data-id="${esc(item.id)}" data-status="pending">Unmarked</button>
    </div>`;
  }
  function renderItem(item, list, date) {
    const editing = window.editingItem && window.editingItem.id === item.id && window.editingItem.list === list;
    const record = getDay(date);
    const movementChoices = ['Workout','Gentle movement','Rest',...(state.profile.movementOptions || [])];
    const meTimeChoices = ['Rest','Hobby','Music','Self-care','Quiet time','Connect with someone',...(state.profile.meTimeOptions || [])];
    const movementDetails = item.selectionKey === 'movement' && list === 'activities' ? `<p class="field-hint">Choose any that fit today.</p><div class="pill-list" style="margin-top:10px">${movementChoices.map(value => `<button type="button" class="pill${selectedClass(value, record.movement)}" data-action="choose-movement" data-movement="${esc(value)}">${esc(value)}</button>`).join('')}</div>${(state.profile.movementOptions || []).map(value => `<button type="button" class="text-link" data-action="remove-custom-option" data-option-kind="movement" data-option="${esc(value)}">Remove “${esc(value)}”</button>`).join(' ')}<form data-form="custom-movement" class="form-row" style="margin-top:8px"><input class="inline-input" name="movement" placeholder="Add an option for future days" required><button class="button-secondary button-small" type="submit">Save option</button></form>` : '';
    const meTimeDetails = item.selectionKey === 'meTime' && list === 'activities' ? `<p class="field-hint">Choose any that fit today.</p><div class="pill-list me-time-options" style="margin-top:10px">${meTimeChoices.map(value => `<button type="button" class="pill${selectedClass(value, record.meTime)}" data-action="choose-me-time" data-me-time="${esc(value)}">${esc(value)}</button>`).join('')}</div>${(state.profile.meTimeOptions || []).map(value => `<button type="button" class="text-link" data-action="remove-custom-option" data-option-kind="meTime" data-option="${esc(value)}">Remove “${esc(value)}”</button>`).join(' ')}<form data-form="custom-me-time" class="form-row" style="margin-top:8px"><input class="inline-input" name="meTimeCustom" placeholder="Add an option for future days" required><button class="button-secondary button-small" type="submit">Save option</button></form>` : '';
    const details = movementDetails || meTimeDetails;
    const status = list === 'activities' && item.selectionKey ? '' : renderStatus(item, list);
    return `<div class="activity-row"><div>${editing ? `<form data-form="edit-item" class="form-row"><input type="hidden" name="id" value="${esc(item.id)}"><input type="hidden" name="list" value="${list}"><input class="inline-input" name="title" value="${esc(item.title)}" required><button class="button-secondary button-small" type="submit">Save</button></form>` : `<p class="activity-title">${esc(item.title)}</p><div class="item-actions"><button type="button" class="text-link" data-action="edit-item" data-list="${list}" data-id="${esc(item.id)}">Edit</button><button type="button" class="text-link" data-action="remove-item" data-list="${list}" data-id="${esc(item.id)}">Remove</button></div>`}${details}</div>${status}</div>`;
  }
  function renderToday() {
    const date = state.selectedDate || today;
    const day = getDay(date);
    const isToday = date === today;
    const title = isToday ? 'Today, at your pace' : 'Your saved day';
    const heading = pageHeading(isToday ? 'A day to be in' : formatDate(date, { weekday: 'long', month: 'long', day: 'numeric' }), title, 'Start with the kind of day you are having. Then shape a plan that can hold both doing and resting.', 'room to change');
    if (!day.kind) return `<section class="page">${heading}${isToday ? renderBackupReminder() : ''}<div class="card hero-panel card-sky"><div><p class="section-label">A softer kind of planner</p><h2>There is no score to keep.</h2><p class="quiet-copy">Choose the kind of day you are having. Rest belongs here, too.</p></div><div class="hero-art">${heroArt()}</div></div>${renderDayKind(date, day)}${isToday ? `<div class="stack" style="margin-top:18px">${renderFocusCard()}</div>` : ''}</section>`;
    const shiftPanel = `<section class="card card-orange"><div class="card-topline"><div><p class="section-label">Work rhythm</p><h2>Shift</h2></div><span class="scribble">your hours</span></div>${renderShift(day)}</section>`;
    const checkinPanel = `<section class="card card-purple"><div class="card-topline"><div><p class="section-label">A gentle check-in</p><h2>How are you feeling?</h2></div></div><div class="checkin-grid"><div><p class="field-label">How you feel</p>${moodControls(day)}</div><div><p class="field-label">How your energy feels</p>${energyControls(day)}</div></div></section>`;
    const prayerItems = day.prayers.map(item => `<div class="activity-row prayer-row"><p class="activity-title">${esc(item.title)}</p>${renderStatus(item, 'prayers')}</div>`).join('');
    const activityItems = day.activities.filter(item => item.title !== 'Prayer').map(item => renderItem(item, 'activities', date)).join('');
    const taskItems = day.tasks.map(item => renderItem(item, 'tasks', date)).join('');
    return `<section class="page">${heading}${isToday ? renderBackupReminder() : ''}<div class="card hero-panel card-lime"><div><p class="section-label">${esc(day.kind === 'off' ? 'A day off' : day.kind === 'both' ? 'Work + college' : day.kind)}</p><h2>${esc(isToday ? 'A plan with breathing room' : `Plan for ${formatDate(date,{weekday:'long',month:'short',day:'numeric'})}`)}</h2><p class="quiet-copy">Keep what helps. You don’t have to earn a good day.</p><div class="today-quicklinks" style="margin-top:15px"><button type="button" class="button-secondary button-small" data-action="change-kind">Change day type</button><button type="button" class="button-quiet button-small" data-action="open-calendar">Open calendar</button></div></div><div class="hero-art">${heroArt()}</div></div>
      <div class="today-stack" style="margin-top:18px"><div class="today-main-column">${renderFocusCard()}${checkinPanel}${sampleMode || !state.profile.sections.prayers ? '' : `<section class="card card-pink"><div class="card-topline"><div><p class="section-label">A gentle prayer check-in</p><h2>Five daily prayers</h2><p>Mark each one when it feels right. Leave any unmarked.</p></div><span class="scribble">your pace</span></div><div class="activity-list prayer-list">${prayerItems}</div></section>`}<section class="card"><div class="card-topline"><div><p class="section-label">A few anchors</p><h2>Activities</h2><p>Only the ones you chose to start with.</p></div></div><div class="activity-list">${activityItems}</div><form class="task-add-form" data-form="add-item"><input type="hidden" name="list" value="activities"><label class="visually-hidden" for="new-activity">Add an activity</label><input id="new-activity" class="inline-input" name="title" placeholder="Add an activity" required><button class="button-secondary button-small" type="submit">Add activity</button></form></section>
        <section class="card card-pink"><div class="card-topline"><div><p class="section-label">A small thing at a time</p><h2>Personal tasks</h2><p>Make these yours; keep them gentle.</p></div></div><div class="activity-list">${taskItems || '<p class="quiet-copy">Nothing here yet, and that’s fine.</p>'}</div><form class="task-add-form" data-form="add-item"><input type="hidden" name="list" value="tasks"><label class="visually-hidden" for="new-task">Add a personal task</label><input id="new-task" class="inline-input" name="title" placeholder="Add a personal task" required><button class="button-secondary button-small" type="submit">Add task</button></form></section>
      </div><div class="today-side-column">${shiftPanel}<section class="card card-mint"><div class="card-topline"><div><p class="section-label">Movement can be gentle</p><h2>Choose what fits</h2></div></div><p class="quiet-copy">Workout, a gentle walk, or rest. Pick what fits in the Movement card.</p></section><section class="card"><div class="card-topline"><div><p class="section-label">Your date, your record</p><h2>Journal note</h2></div></div><div class="journal-preview">${day.journal ? esc(day.journal.slice(0,240)) + (day.journal.length > 240 ? '…' : '') : 'Your notes, feelings, photos, and songs stay with this date.'}</div><div class="button-row" style="margin-top:13px"><button type="button" class="button-secondary button-small" data-action="open-journal">Open journal</button><span class="field-hint">${day.photos.length} photo${day.photos.length === 1 ? '' : 's'} · ${day.songs.length} song${day.songs.length === 1 ? '' : 's'}</span></div></section></div></div>
    </section>`;
  }
  function monthDays(monthKey) {
    const [year, month] = monthKey.split('-').map(Number);
    const first = new Date(year, month - 1, 1);
    const last = new Date(year, month, 0);
    const mondayOffset = (first.getDay() + 6) % 7;
    const cells = [];
    for (let index = 0; index < 42; index++) {
      const date = new Date(year, month - 1, 1 - mondayOffset + index);
      const iso = `${date.getFullYear()}-${String(date.getMonth()+1).padStart(2,'0')}-${String(date.getDate()).padStart(2,'0')}`;
      cells.push({ iso, day: date.getDate(), current: date.getMonth() === month - 1, today: iso === today, selected: iso === state.selectedDate });
    }
    return cells;
  }
  function markersFor(date) {
    const record = state.days[date];
    const datedMemories = state.memories.filter(item => item.date === date);
    const datedAnswers = state.savedAnswers.filter(item => item.date === date);
    const markers = [];
    if ((record && (record.journal || record.feeling || record.energy || (record.songs || []).length)) || datedMemories.some(item => item.note) || datedAnswers.length || (state.reflections || []).some(item => item.date === date)) markers.push('journal');
    if ((record && (record.photos || []).length) || datedMemories.some(item => item.photoId)) markers.push('photo');
    if (state.periods[date]?.length) markers.push('period');
    return markers;
  }
  function renderDateDetails(date) {
    const record = state.days[date];
    const period = state.periods[date] || [];
    const datedMemories = state.memories.filter(item => item.date === date);
    const datedAnswers = state.savedAnswers.filter(item => item.date === date);
    const datedGoalUpdates = state.goals.flatMap(goal => (goal.updates || []).filter(update => update.date === date).map(update => ({ title: goal.title, note: update.note })));
    const datedTalks = (state.reflections || []).filter(item => item.date === date);
    const hasInfo = datedTalks.length || (record && (record.kind || record.feeling || record.energy || record.journal || record.activities?.some(item => item.status !== 'pending') || record.tasks?.length || record.songs?.length || record.photos?.length)) || datedMemories.length || datedAnswers.length || datedGoalUpdates.length;
    let summary = '';
    if (record?.kind) summary += `<div class="record-line"><strong>Day type</strong>${esc(record.kind === 'both' ? 'Work and college' : record.kind === 'off' ? 'Day off' : record.kind)}</div>`;
    if (record?.feeling || record?.energy) summary += `<div class="record-line"><strong>Check-in</strong>${[record.feeling, record.energy].filter(Boolean).map(esc).join(' · ')}</div>`;
    if (record?.shift && ['work','both'].includes(record.kind)) summary += `<div class="record-line"><strong>Shift</strong>${record.shift === 'custom' ? `${esc(record.shiftStart)}–${esc(record.shiftEnd)}` : esc(record.shift === '10-6' ? '10 am–6 pm' : '12 pm–8 pm')}</div>`;
    const checkedItems = [...(record?.activities || []), ...(record?.tasks || [])].filter(item => item.status !== 'pending');
    if (checkedItems.length) summary += `<div class="record-line"><strong>Activities and tasks</strong>${checkedItems.map(item => `${esc(item.title)} — ${item.status === 'done' ? 'done' : 'not today'}`).join('<br>')}</div>`;
    if (record?.journal) summary += `<div class="record-line"><strong>Journal</strong>${esc(record.journal.slice(0,220))}${record.journal.length > 220 ? '…' : ''}</div>`;
    if (record?.photos?.length) summary += `<div class="record-line"><strong>Photos</strong>${record.photos.length} saved</div>`;
    if (record?.songs?.length) summary += `<div class="record-line"><strong>Music</strong>${record.songs.map(song => esc(song.name)).join(', ')}</div>`;
    if (datedGoalUpdates.length) summary += `<div class="record-line"><strong>Goal updates</strong>${datedGoalUpdates.map(item => `${esc(item.title)}: ${esc(item.note)}`).join('<br>')}</div>`;
    if (datedMemories.length) summary += `<div class="record-line"><strong>Memory Jar</strong>${datedMemories.map(item => esc(item.note || item.caption || 'Photo memory')).join('<br>')}</div>`;
    if (datedAnswers.length) summary += `<div class="record-line"><strong>Saved question answers</strong>${datedAnswers.map(item => esc(`${item.prompt}: ${item.answer}`)).join('<br>')}</div>`;
    if (datedTalks.length) summary += `<div class="record-line"><strong>You talked this through</strong>${datedTalks.map(talk => `<em>${talk.kind === 'hard' ? 'Something hard' : 'A good moment'}</em>${(talk.prompts || []).map((prompt, index) => talk.answers?.[index] ? `<br><b>${esc(prompt)}</b><br>${esc(talk.answers[index])}` : '').join('')}`).join('<br><br>')}</div>`;
    if (period.length) summary += `<div class="record-line"><strong>Period log</strong>${period.map(value => value === 'start' ? 'Start date' : 'End date').join(' and ')}</div>`;
    return `<section class="card date-details"><p class="eyebrow">Selected date</p><h2>${esc(formatDate(date,{weekday:'long',month:'long',day:'numeric',year:'numeric'}))}</h2><p>${hasInfo || period.length ? 'Here is what you saved for this date.' : 'Nothing saved for this date yet.'}</p>${summary || ''}<div class="button-row" style="margin-top:12px"><button type="button" class="button-secondary button-small" data-action="open-day-from-calendar">Open this day in Today</button><button type="button" class="button-quiet button-small" data-action="open-journal">Open journal</button></div>
      <div class="divider"></div><p class="field-label">Period dates</p><p class="field-hint">Choose a start or end date. You can remove a mark from this date.</p><div class="period-controls"><button type="button" class="pill period-button${selectedClass('start',period[0])}" data-action="period-mark" data-period="start">Period start</button><button type="button" class="pill period-button${selectedClass('end',period[0])}" data-action="period-mark" data-period="end">Period end</button>${period.length ? '<button type="button" class="button-quiet button-small" data-action="period-clear">Remove mark</button>' : ''}</div></section>`;
  }
  function renderCalendar() {
    const weekdays = ['Mon','Tue','Wed','Thu','Fri','Sat','Sun'];
    const days = monthDays(calendarMonth).map(cell => {
      const markers = markersFor(cell.iso);
      const classes = ['calendar-day', !cell.current && 'is-other-month', cell.today && 'is-today', cell.selected && 'is-selected', state.periods[cell.iso]?.length && 'has-period'].filter(Boolean).join(' ');
      return `<button type="button" class="${classes}" data-action="select-date" data-date="${cell.iso}" aria-label="${esc(formatDate(cell.iso,{weekday:'long',month:'long',day:'numeric'}))}${markers.length ? ', has saved entries' : ''}" aria-pressed="${cell.selected}"><span>${cell.day}</span><span class="marker-row">${markers.map(type => `<i class="marker marker-${type}" aria-hidden="true"></i>`).join('')}</span></button>`;
    }).join('');
    return `<section class="page">${pageHeading('Look back gently','Calendar','Your month, with room to return to the days you want to remember.','a page at a time')}<section class="card card-sky" data-month="${esc(calendarMonth)}"><div class="calendar-head"><button type="button" class="icon-button" data-action="calendar-move" data-step="-1" aria-label="Previous month">‹</button><h2 class="month-title">${esc(monthTitle(calendarMonth))}</h2><div class="calendar-controls"><button type="button" class="button-quiet button-small" data-action="calendar-today">Today</button><button type="button" class="icon-button" data-action="calendar-move" data-step="1" aria-label="Next month">›</button></div></div><div class="calendar-grid"><div class="weekday">${weekdays.join('</div><div class="weekday">')}</div>${days}</div><div class="calendar-legend"><span><i class="marker marker-journal"></i> Journal or music</span><span><i class="marker marker-photo"></i> Photos</span><span><i class="marker marker-period"></i> Period</span></div></section>${renderDateDetails(state.selectedDate)}</section>`;
  }

  function photoPickerButtons(context) {
    return `<div class="button-row"><button type="button" class="button-secondary button-small" data-action="photo-picker" data-context="${context}" data-capture="0">Choose a photo</button><button type="button" class="button-quiet button-small" data-action="photo-picker" data-context="${context}" data-capture="1">Take a photo</button></div>`;
  }
  function photoTiles(assetIds, context) {
    if (!assetIds?.length) return '';
    return `<div class="photo-grid">${assetIds.map(assetId => `<div class="photo-tile"><img data-asset="${esc(assetId)}" alt="Saved photo"><button class="photo-remove" type="button" aria-label="Remove photo" data-action="remove-photo" data-context="${context}" data-id="${esc(assetId)}">×</button></div>`).join('')}</div>`;
  }
  function spotifySearchPanel(day) {
    const connected = sampleMode || Boolean(state.spotify.token && state.spotify.expiresAt > Date.now());
    if (!connected) return `<section class="card card-soft"><div class="card-topline"><div><p class="section-label">Music belongs here, too</p><h2>Choose a song</h2></div></div><p class="quiet-copy">Connect Spotify in your Profile to add songs to this date.</p><div class="button-row" style="margin-top:12px"><button type="button" class="button-secondary button-small" data-action="open-profile">Open Profile</button></div>${renderSongs(day)}</section>`;
    return `<section class="card card-soft"><div class="card-topline"><div><p class="section-label">Music belongs here, too</p><h2>Choose a song</h2></div><span class="scribble">Spotify connected</span></div><form class="form-row" data-form="spotify-search"><label class="field field-grow"><span>Search Spotify</span><input name="query" type="search" placeholder="Song, artist, or album" required></label><button class="button-secondary" type="submit">Search</button></form><div id="spotify-results" class="search-results"></div>${renderSongs(day)}</section>`;
  }
  function renderSongs(day) {
    if (!day.songs?.length) return '';
    return `<div class="song-list" style="margin-top:12px">${day.songs.map(song => `<div class="song-row">${song.image ? `<img class="album-thumb" src="${esc(song.image)}" alt="">` : '<span class="album-thumb"></span>'}<div class="song-details"><strong>${esc(song.name)}</strong><span>${esc(song.artists)}</span></div>${song.url ? `<a class="button-quiet button-small" href="${esc(song.url)}" target="_blank" rel="noopener noreferrer">Open in Spotify</a>` : ''}<button type="button" class="icon-button" aria-label="Remove song" data-action="remove-song" data-id="${esc(song.id)}">×</button></div>`).join('')}</div>`;
  }
  function renderJournal() {
    const date = state.selectedDate || today;
    const day = getDay(date);
    const [year, month, dayNumber] = date.split('-').map(Number);
    const previous = new Date(year, month - 1, dayNumber - 1);
    const next = new Date(year, month - 1, dayNumber + 1);
    const toIso = value => `${value.getFullYear()}-${String(value.getMonth()+1).padStart(2,'0')}-${String(value.getDate()).padStart(2,'0')}`;
    return `<section class="page">${pageHeading('Daily journal + day vlog','Journal & Day Vlog','Words, feelings, photos, and music together on the date they belong to.','no perfect entry needed')}<div class="card card-pink"><div class="calendar-head"><button type="button" class="icon-button" data-action="journal-date" data-date="${toIso(previous)}" aria-label="Previous day">‹</button><div><p class="eyebrow">Writing for</p><h2 class="month-title">${esc(formatDate(date,{weekday:'long',month:'long',day:'numeric'}))}</h2></div><div class="calendar-controls"><button type="button" class="button-quiet button-small" data-action="journal-date" data-date="${today}">Today</button><button type="button" class="icon-button" data-action="journal-date" data-date="${toIso(next)}" aria-label="Next day">›</button></div></div><div class="journal-grid"><div class="stack"><div class="field"><label for="journal-text">Write about your day</label><textarea class="journal-textarea" id="journal-text" data-bind="journal" placeholder="Write as much or as little as you want…">${esc(day.journal)}</textarea><div class="button-row"><p class="field-hint">Saved to this date on this device.</p><button type="button" class="button-quiet button-small" data-action="reflect-journal">Talk this through</button></div></div><div class="field"><span class="field-label">How you feel</span>${moodControls(day,'journal')}</div><div class="field"><span class="field-label">How your energy feels</span>${energyControls(day,'journal')}</div></div><aside class="card card-soft"><p class="section-label">Optional ways in</p><h2>Writing prompts</h2><div class="prompt-list">${JOURNAL_PROMPTS.map((prompt,index) => `<button type="button" class="prompt-choice" data-action="insert-journal-prompt" data-index="${index}">${esc(prompt)}</button>`).join('')}</div></aside></div></div>
      ${renderDayTalks(date)}<div class="page-grid" style="margin-top:18px"><section class="card card-mint"><div class="card-topline"><div><p class="section-label">Day vlog</p><h2>Photos</h2></div><span class="scribble">${day.photos.length} saved</span></div><p class="quiet-copy">Choose a photo from your device or take one now.</p>${photoPickerButtons('journal')}${photoTiles(day.photos,'journal')}</section>${spotifySearchPanel(day)}</div></section>`;
  }
  function renderDayTalks(date) {
    const talks = (state.reflections || []).filter(item => item.date === date);
    if (!talks.length) return '';
    const items = talks.map(talk => `<article class="memory-card" style="margin-top:12px"><span class="memory-date">${talk.kind === 'hard' ? 'Something hard' : 'A good moment'}</span>${(talk.prompts || []).map((prompt, index) => talk.answers?.[index] ? `<p style="margin-top:8px"><strong>${esc(prompt)}</strong></p><p>${esc(talk.answers[index])}</p>` : '').join('')}<button type="button" class="text-link" style="margin-top:8px" data-action="remove-reflection" data-id="${esc(talk.id)}">Remove</button></article>`).join('');
    return `<section class="card card-soft" style="margin-top:18px"><div class="card-topline"><div><p class="section-label">You talked this through</p><h2>${talks.length === 1 ? 'Your talk from this day' : 'Your talks from this day'}</h2></div></div>${items}</section>`;
  }
  function goalWeekKey() {
    const date = new Date(`${today}T12:00:00`); const mondayOffset = (date.getDay() + 6) % 7; date.setDate(date.getDate() - mondayOffset);
    return `${date.getFullYear()}-${String(date.getMonth()+1).padStart(2,'0')}-${String(date.getDate()).padStart(2,'0')}`;
  }
  /* ---------- Goal companion ---------- */
  const GOAL_QUESTIONS = ['What moved you closer today?', 'How did your goals feel today?', 'One small thing for your goals?'];
  const HARD_FEELINGS = ['Sad', 'Worried', 'Overwhelmed'];
  const REFLECT_PROMPTS = {
    good: ['What made this possible?', 'How could you make a little more room for this?', 'Does this connect to one of your goals?'],
    hard: ['What feels heaviest about this right now?', 'If a kind friend told you this, what would you say to them?', 'What is one small thing that could help, even a little?']
  };
  const REFLECT_PERSPECTIVES = {
    good: ['Good moments are worth noticing on purpose. Naming them makes them easier to find again.', 'You played a part in this, even if it felt small.', 'This could be a clue about what you want more of.'],
    hard: ['A hard feeling is information, not a verdict on you.', 'You do not have to solve all of it today. One small step is enough.', 'Feelings can be strong and still pass. You have come through hard days before.']
  };
  let goalDraft = null;
  let goalEditing = '';
  let reflectDraft = null;
  let checkinStepDraft = null;

  function addDays(iso, amount) {
    const [y, m, d] = iso.split('-').map(Number);
    const date = new Date(Date.UTC(y, m - 1, d + amount, 12));
    return date.toISOString().slice(0, 10);
  }
  function daysBetween(from, to) {
    const parse = iso => { const [y, m, d] = iso.split('-').map(Number); return Date.UTC(y, m - 1, d); };
    return Math.round((parse(to) - parse(from)) / 86400000);
  }
  function normalizeGoal(goal) {
    return {
      id: goal.id || id(), title: goal.title || 'My goal', why: goal.why || '', targetDate: goal.targetDate || '',
      createdAt: goal.createdAt || (goal.updates || []).map(u => u.date).sort()[0] || today,
      paused: !!goal.paused, pausedRanges: Array.isArray(goal.pausedRanges) ? goal.pausedRanges : [],
      showInReminders: !!goal.showInReminders, nextStep: goal.nextStep || '',
      milestones: Array.isArray(goal.milestones) ? goal.milestones : [], updates: Array.isArray(goal.updates) ? goal.updates : []
    };
  }
  function activeGoals() { return state.goals.filter(goal => !goal.paused); }
  function focusGoal() {
    const active = activeGoals();
    return active.find(goal => goal.id === state.focusGoalId) || active[0] || null;
  }
  function checkedInOn(date) { return !!state.goalDailyCheckins[date]; }
  function pausedOn(goal, date) {
    return goal.pausedRanges.some(range => date >= range.start && (!range.end || date < range.end));
  }
  function goalStreaks(goal) {
    let best = 0, run = 0;
    for (let date = goal.createdAt; date <= today; date = addDays(date, 1)) {
      if (pausedOn(goal, date)) continue;
      if (checkedInOn(date)) { run += 1; best = Math.max(best, run); }
      else if (date !== today) run = 0;
    }
    return { current: run, best };
  }
  function countdownText(goal) {
    if (!goal.targetDate) return 'No target date';
    const left = daysBetween(today, goal.targetDate);
    if (left > 1) return `${left} days left`;
    if (left === 1) return '1 day left';
    if (left === 0) return 'Target date is today';
    return `Target was ${shortDate(goal.targetDate)}. Keep going.`;
  }
  function nextMilestone(goal) { return goal.milestones.find(item => !item.done) || null; }
  function moodTone() {
    const day = state.days[today] || {};
    if (HARD_FEELINGS.includes(day.feeling) || day.energy === 'Tired') return 'gentle';
    if (['Happy', 'Hopeful'].includes(day.feeling) || day.energy === 'Lively') return 'bright';
    return 'steady';
  }
  function suggestedStep(goal) {
    if (!goal) return '';
    if (goal.nextStep) return goal.nextStep;
    const milestone = nextMilestone(goal);
    const tone = moodTone();
    const target = milestone ? milestone.title : goal.title;
    if (tone === 'gentle') return `Five easy minutes on: ${target}`;
    if (tone === 'bright') return `Twenty focused minutes on: ${target}`;
    return `Ten minutes on: ${target}`;
  }
  function questionOfDay() { return GOAL_QUESTIONS[daysBetween('2026-01-01', today) % GOAL_QUESTIONS.length]; }
  function previousCheckin() {
    const dates = Object.keys(state.goalDailyCheckins).filter(date => date < today).sort();
    return dates.length ? state.goalDailyCheckins[dates[dates.length - 1]] : null;
  }
  function weekDots(goal) {
    const dots = [];
    for (let offset = 6; offset >= 0; offset--) {
      const date = addDays(today, -offset);
      const status = date < goal.createdAt ? 'before' : pausedOn(goal, date) ? 'paused' : checkedInOn(date) ? 'done' : 'missed';
      const label = `${formatDate(date, { weekday: 'short' })}: ${status === 'done' ? 'checked in' : status === 'paused' ? 'paused' : status === 'before' ? 'before this goal' : 'no check-in'}`;
      dots.push(`<span class="week-dot is-${status}" title="${esc(label)}"><span class="visually-hidden">${esc(label)}</span>${esc(formatDate(date, { weekday: 'narrow' }))}</span>`);
    }
    return `<div class="week-dots" aria-label="Check-ins this week">${dots.join('')}</div>`;
  }
  function goalNotes(goal) {
    const notes = [
      ...goal.updates.map(update => ({ date: update.date, text: update.note })),
      ...goal.milestones.filter(item => item.done && item.note).map(item => ({ date: item.doneDate, text: `${item.title}: ${item.note}` })),
      ...Object.values(state.goalDailyCheckins).filter(entry => entry.answer && entry.date >= goal.createdAt && !pausedOn(goal, entry.date)).map(entry => ({ date: entry.date, text: entry.answer }))
    ].sort((a, b) => b.date.localeCompare(a.date));
    const row = note => `<div class="goal-update">${esc(note.text)}<time>${esc(formatDate(note.date, { month: 'short', day: 'numeric', year: 'numeric' }))}</time></div>`;
    if (!notes.length) return '<p class="goal-meta">No notes yet. Your check-in answers will show here.</p>';
    return notes.slice(0, 3).map(row).join('') + (notes.length > 3 ? `<details class="goal-older"><summary class="text-link">Older notes (${notes.length - 3})</summary>${notes.slice(3).map(row).join('')}</details>` : '');
  }
  function goalScores(goal) {
    const streak = goalStreaks(goal);
    const done = goal.milestones.filter(item => item.done).length;
    return `<div class="goal-scores"><div class="goal-score"><strong>${esc(countdownText(goal))}</strong><span>${goal.targetDate ? `Target ${esc(shortDate(goal.targetDate))}` : 'Countdown'}</span></div><div class="goal-score"><strong>${done} of ${goal.milestones.length}</strong><span>milestones</span></div><div class="goal-score"><strong>${streak.current} day${streak.current === 1 ? '' : 's'}</strong><span>streak · best ${streak.best}</span></div></div>`;
  }
  function renderMilestones(goal) {
    const items = goal.milestones.map(item => `<li class="milestone${item.done ? ' is-done' : ''}"><label class="milestone-check"><input type="checkbox" data-milestone="${esc(item.id)}" data-goal="${esc(goal.id)}" ${item.done ? 'checked' : ''}><span>${esc(item.title)}</span></label>${item.done ? `<span class="milestone-date">Done ${esc(shortDate(item.doneDate))}</span><details class="milestone-note"><summary class="text-link">${item.note ? 'Edit note' : 'Add a note'}</summary><form class="form-row" data-form="milestone-note"><input type="hidden" name="goalId" value="${esc(goal.id)}"><input type="hidden" name="id" value="${esc(item.id)}"><label class="visually-hidden" for="mn-${esc(item.id)}">How it went</label><input class="inline-input" id="mn-${esc(item.id)}" name="note" value="${esc(item.note || '')}" placeholder="How did it go?"><button class="button-secondary button-small" type="submit">Save</button></form>${item.note ? `<p class="goal-meta">${esc(item.note)}</p>` : ''}</details>` : ''}</li>`).join('');
    return `<ul class="milestone-list">${items || '<li class="goal-meta">No milestones yet.</li>'}</ul><form class="task-add-form" data-form="add-milestone"><input type="hidden" name="goalId" value="${esc(goal.id)}"><label class="visually-hidden" for="new-ms-${esc(goal.id)}">Add a milestone</label><input id="new-ms-${esc(goal.id)}" class="inline-input" name="title" placeholder="Add a milestone" required><button class="button-secondary button-small" type="submit">Add</button></form>`;
  }
  function renderGoalCard(goal) {
    const isFocus = focusGoal()?.id === goal.id;
    if (goalEditing === goal.id) {
      return `<article class="goal-card"><form class="field" data-form="edit-goal"><input type="hidden" name="id" value="${esc(goal.id)}"><label for="eg-title">Goal</label><input id="eg-title" name="title" value="${esc(goal.title)}" required><label for="eg-why">Why it matters to you</label><textarea id="eg-why" name="why">${esc(goal.why)}</textarea><label for="eg-date">Target date</label><input id="eg-date" type="date" name="targetDate" value="${esc(goal.targetDate)}"><label class="toggle-row"><input type="checkbox" name="showInReminders" ${goal.showInReminders ? 'checked' : ''}> Show this goal's details in reminders</label><p class="field-hint">Reminders are not switched on yet. This choice is saved for when they are.</p><div class="button-row"><button class="button button-small" type="submit">Save</button><button type="button" class="button-quiet button-small" data-action="goal-edit-cancel">Cancel</button></div></form></article>`;
    }
    return `<article class="goal-card${goal.paused ? ' is-paused' : ''}"><div class="card-topline"><div><p class="eyebrow">${goal.paused ? 'Paused · streak waiting' : isFocus ? 'Your focus goal' : 'A goal in your words'}</p><h2 class="goal-title">${esc(goal.title)}</h2></div></div>${goal.why ? `<p class="goal-why"><strong>Why:</strong> ${esc(goal.why)}</p>` : ''}${goalScores(goal)}${weekDots(goal)}<div class="divider"></div><p class="field-label">Milestones</p>${renderMilestones(goal)}<div class="divider"></div><p class="field-label">Recent notes</p>${goalNotes(goal)}<div class="item-actions goal-actions">${!goal.paused && !isFocus ? `<button type="button" class="text-link" data-action="goal-focus" data-id="${esc(goal.id)}">Make focus</button>` : ''}<button type="button" class="text-link" data-action="goal-pause" data-id="${esc(goal.id)}">${goal.paused ? 'Resume' : 'Pause'}</button><button type="button" class="text-link" data-action="goal-edit" data-id="${esc(goal.id)}">Edit</button><button type="button" class="text-link" data-action="remove-goal" data-id="${esc(goal.id)}">Remove</button></div></article>`;
  }
  function suggestMilestones(draft) {
    const list = [];
    if (draft.firstStep) list.push(draft.firstStep);
    list.push('Make a simple plan for the weeks ahead');
    list.push('Reach the halfway point');
    list.push('Look back at what is working and adjust');
    list.push(draft.doneLooks ? draft.doneLooks : `Reach it: ${draft.title}`);
    return list;
  }
  function renderGoalWizard() {
    if (!goalDraft) return `<section class="card card-lime"><p class="section-label">Start with what matters to you</p><h2>Add a goal together</h2><p class="quiet-copy">We will talk it through in three short steps, and you approve the milestones before anything is saved.</p><button type="button" class="button" style="margin-top:12px" data-action="goal-wizard-start">Start a new goal</button></section>`;
    const d = goalDraft;
    const close = `<button type="button" class="icon-button" data-action="goal-wizard-cancel" aria-label="Cancel new goal">×</button>`;
    if (d.step === 1) return `<section class="card card-lime" id="goal-wizard"><div class="card-topline"><div><p class="section-label">Step 1 of 3</p><h2>What do you want to reach?</h2></div>${close}</div><form class="field" data-form="goal-wizard-1"><label for="gw-title">Your goal, in your own words</label><input id="gw-title" name="title" value="${esc(d.title)}" placeholder="For example: Finish my first design course" required><label for="gw-why">Why does this matter to you?</label><textarea id="gw-why" name="why" placeholder="This is what we come back to on hard days">${esc(d.why)}</textarea><label for="gw-date">By when?</label><input id="gw-date" type="date" name="targetDate" value="${esc(d.targetDate)}" min="${today}" required><button class="button" type="submit">Next</button></form></section>`;
    if (d.step === 2) return `<section class="card card-lime" id="goal-wizard"><div class="card-topline"><div><p class="section-label">Step 2 of 3</p><h2>Let's talk it through</h2></div>${close}</div><form class="field" data-form="goal-wizard-2"><label for="gw-done">What would "done" look like?</label><input id="gw-done" name="doneLooks" value="${esc(d.doneLooks)}" placeholder="Something you could see or point to"><label for="gw-first">What is one first step you could take this week?</label><input id="gw-first" name="firstStep" value="${esc(d.firstStep)}" placeholder="Small is good"><label for="gw-obstacle">What might get in the way?</label><input id="gw-obstacle" name="obstacle" value="${esc(d.obstacle)}" placeholder="Time, energy, doubt, anything"><div class="button-row"><button type="button" class="button-quiet button-small" data-action="goal-wizard-back">Back</button><button class="button" type="submit">See suggested milestones</button></div></form></section>`;
    return `<section class="card card-lime" id="goal-wizard"><div class="card-topline"><div><p class="section-label">Step 3 of 3</p><h2>Suggested milestones</h2></div>${close}</div>${d.obstacle ? `<p class="callout">You named "${esc(d.obstacle)}" as something that might get in the way. On those days, a smaller version of the step still counts.</p>` : ''}<form class="field" data-form="goal-wizard-3"><label for="gw-ms">Edit, add, or remove. One milestone per line.</label><textarea id="gw-ms" name="milestones" rows="6">${esc(d.milestones.join('\n'))}</textarea><p class="field-hint">${esc(d.title)} · target ${esc(formatDate(d.targetDate, { month: 'long', day: 'numeric', year: 'numeric' }))}</p><div class="button-row"><button type="button" class="button-quiet button-small" data-action="goal-wizard-back">Back</button><button class="button" type="submit">Save this goal</button></div></form></section>`;
  }
  function renderGoalCheckin(compact = false) {
    const active = activeGoals();
    if (!active.length) return '';
    const entry = state.goalDailyCheckins[today];
    const goal = focusGoal();
    if (entry) {
      const stepBlock = entry.step
        ? `<p class="goal-meta"><strong>Today's step:</strong> ${esc(entry.step)}</p>${entry.stepStatus === 'done' ? '<p class="callout">Step done. Well done.</p>' : `<div class="button-row"><button type="button" class="button-secondary button-small" data-action="goal-step-done">Mark step done</button><button type="button" class="button-quiet button-small" data-action="goal-step-change">Change step</button></div>`}`
        : entry.stepStatus === 'skipped' ? '<p class="goal-meta">No step today. Checking in is enough.</p>' : `<button type="button" class="button-secondary button-small" data-action="goal-step-change">Choose a next step</button>`;
      const changing = checkinStepDraft !== null;
      return `<section class="card card-purple goal-checkin"><p class="section-label">Daily check-in</p><h2>You checked in today</h2><p class="quiet-copy">It counts for ${active.length === 1 ? 'your goal' : `all ${active.length} active goals`}.</p>${changing ? stepChooser(goal, checkinStepDraft) : stepBlock}</section>`;
    }
    const prev = previousCheckin();
    const tone = moodTone();
    const intro = tone === 'gentle' ? 'Go easy today. A tiny check-in still counts.' : tone === 'bright' ? 'You seem to have some energy today. Let it count.' : 'One check-in counts for every active goal.';
    let missed = '';
    if (prev && prev.step && prev.stepStatus !== 'done' && prev.stepStatus !== 'not-done' && prev.date === addDays(today, -1)) {
      missed = `<div class="callout goal-missed"><p><strong>Yesterday's step:</strong> ${esc(prev.step)}. Did it happen?</p><div class="button-row"><button type="button" class="button-secondary button-small" data-action="goal-prev-step" data-status="done">Yes, done</button><button type="button" class="button-quiet button-small" data-action="goal-prev-step" data-status="not-done">Not this time</button></div></div>`;
    } else if (prev && prev.stepStatus === 'not-done' && !prev.adjusted) {
      missed = `<div class="callout goal-missed"><p>That's okay. Missing a step is part of any real plan, and it says nothing about your worth. What got in the way?</p><form class="field" data-form="goal-missed"><label class="visually-hidden" for="gm-why">What got in the way</label><input id="gm-why" name="reason" placeholder="Optional"><div class="button-row"><button class="button-secondary button-small" type="submit" name="adjust" value="smaller">Make the step smaller</button><button class="button-quiet button-small" type="submit" name="adjust" value="same">Keep it as it is</button></div></form></div>`;
    }
    return `<section class="card card-purple goal-checkin" id="goal-checkin"><p class="section-label">Daily check-in</p><h2>${esc(questionOfDay())}</h2><p class="quiet-copy">${esc(intro)}</p>${missed}<form class="field" data-form="goal-checkin"><label class="visually-hidden" for="gc-answer">Your answer</label><textarea id="gc-answer" name="answer" placeholder="A line or two, if you want"${compact ? ' rows="2"' : ''}></textarea><div class="button-row"><button class="button" type="submit" name="mode" value="answer">Save answer</button><button class="button-secondary button-small" type="submit" name="mode" value="quick">Just check in</button></div></form></section>`;
  }
  function stepChooser(goal, value) {
    return `<form class="field" data-form="goal-step"><label for="gs-step">Suggested next step${goal ? ` for ${esc(goal.title)}` : ''}</label><input id="gs-step" name="step" value="${esc(value)}"><div class="button-row"><button class="button button-small" type="submit" name="choice" value="keep">Keep this step</button><button class="button-quiet button-small" type="submit" name="choice" value="skip">Skip today</button></div><p class="field-hint">You can change the words before keeping it.</p></form>`;
  }
  function renderFocusCard() {
    const goal = focusGoal();
    if (!goal) return `<section class="card card-lime focus-card"><p class="section-label">Your focus goal</p><h2>No goal yet</h2><p class="quiet-copy">Add one in Goals and it will show here each day.</p><button type="button" class="button-secondary button-small" style="margin-top:10px" data-tab-link="goals">Open Goals</button></section>`;
    const streak = goalStreaks(goal);
    const milestone = nextMilestone(goal);
    return `<section class="card card-lime focus-card"><div class="card-topline"><div><p class="section-label">Your focus goal</p><h2>${esc(goal.title)}</h2></div><span class="scribble">${esc(countdownText(goal))}</span></div><div class="goal-scores"><div class="goal-score"><strong>${streak.current}</strong><span>day streak · best ${streak.best}</span></div><div class="goal-score"><strong>${goal.milestones.filter(i => i.done).length} of ${goal.milestones.length}</strong><span>milestones</span></div></div><p class="goal-meta"><strong>Next milestone:</strong> ${milestone ? esc(milestone.title) : 'All milestones done'}</p><p class="goal-meta"><strong>One small step:</strong> ${esc(state.goalDailyCheckins[today]?.step || suggestedStep(goal))}</p>${state.goalDailyCheckins[today] ? '<p class="callout">Checked in today.</p>' : ''}<div class="button-row" style="margin-top:10px"><button type="button" class="button-secondary button-small" data-tab-link="goals">Open goal</button></div></section>${renderGoalCheckin(true)}`;
  }
  function renderReflect() {
    if (!reflectDraft) return '';
    const r = reflectDraft;
    const quote = r.entry ? `<blockquote class="reflect-quote">${esc(r.entry.slice(0, 400))}${r.entry.length > 400 ? '…' : ''}</blockquote>` : '';
    if (!r.kind) return `<section class="card card-soft reflect-card" id="reflect"><div class="card-topline"><div><p class="section-label">Talk this through</p><h2>How does this feel?</h2></div><button type="button" class="icon-button" data-action="reflect-close" aria-label="Close">×</button></div>${quote}<p class="quiet-copy">You guide this. Answer as much or as little as you like.</p><div class="button-row"><button type="button" class="button-secondary" data-action="reflect-kind" data-kind="good">Mostly good</button><button type="button" class="button-secondary" data-action="reflect-kind" data-kind="hard">Mostly hard</button></div></section>`;
    if (r.done) return `<section class="card card-soft reflect-card" id="reflect"><div class="card-topline"><div><p class="section-label">Talk this through</p><h2>Something to keep</h2></div><button type="button" class="icon-button" data-action="reflect-close" aria-label="Close">×</button></div>${REFLECT_PERSPECTIVES[r.kind].map(text => `<p class="callout" style="margin-top:8px">${esc(text)}</p>`).join('')}${r.kind === 'hard' && r.answers[2] ? `<p class="goal-meta" style="margin-top:12px"><strong>Your small thing:</strong> ${esc(r.answers[2])}</p>` : ''}<p class="field-hint" style="margin-top:12px">Saved in your Journal for today, where you can read it again. This is supportive reflection, not therapy. If things feel too heavy, please reach out to someone you trust or a local support line.</p></section>`;
    const prompts = REFLECT_PROMPTS[r.kind];
    return `<section class="card card-soft reflect-card" id="reflect"><div class="card-topline"><div><p class="section-label">Talk this through · ${r.kind === 'good' ? 'a good moment' : 'something hard'}</p><h2>A few gentle questions</h2></div><button type="button" class="icon-button" data-action="reflect-close" aria-label="Close">×</button></div>${quote}<form class="field" data-form="reflect">${prompts.map((prompt, index) => `<label for="rf-${index}">${esc(prompt)}</label><textarea id="rf-${index}" name="a${index}" rows="2"></textarea>`).join('')}<button class="button" type="submit">Save and see perspectives</button></form></section>`;
  }
  function renderGoals() {
    const sorted = [...state.goals].sort((a, b) => (a.paused - b.paused) || (focusGoal()?.id === b.id) - (focusGoal()?.id === a.id));
    const goals = sorted.map(renderGoalCard).join('');
    return `<section class="page">${pageHeading('Personal goals','Goals, at your pace','Write goals in your own words. Progress never measures your worth.','gentle is enough')}<div class="page-grid">${renderGoalWizard()}<div class="stack">${renderGoalCheckin() || `<section class="goal-assistant"><p class="section-label">Daily check-in</p><h2>Here once you add a goal</h2><p class="quiet-copy">One short check-in a day counts for all your active goals.</p></section>`}<section class="goal-assistant"><p class="section-label">Your companion</p><h2>Talk something through</h2><p class="quiet-copy">Gentle questions for a good moment or a hard one. Nothing leaves this device.</p><button type="button" class="button-secondary button-small" style="margin-top:12px" data-action="reflect-open">Start</button></section></div></div>${renderReflect() ? `<div style="margin-top:18px">${renderReflect()}</div>` : ''}<div class="card" style="margin-top:18px"><div class="card-topline"><div><p class="section-label">Your own direction</p><h2>Your goals</h2></div><span class="scribble">not a scorecard</span></div>${goals ? `<div class="goal-list">${goals}</div>` : '<div class="empty-state"><p>Your goals will show up here. Designer Journey lives in Explore.</p></div>'}</div></section>`;
  }
  function handleGoalAction(action, button) {
    const goal = state.goals.find(item => item.id === button.dataset.id);
    switch (action) {
      case 'goal-wizard-start': goalDraft = { step: 1, title: '', why: '', targetDate: addDays(today, 120), doneLooks: '', firstStep: '', obstacle: '', milestones: [] }; render(); $('#gw-title')?.focus(); return true;
      case 'goal-wizard-cancel': goalDraft = null; render(); return true;
      case 'goal-wizard-back': if (goalDraft) goalDraft.step = Math.max(1, goalDraft.step - 1); render(); return true;
      case 'goal-focus': if (goal) { state.focusGoalId = goal.id; save(); render(); showToast('This is now your focus goal.'); } return true;
      case 'goal-pause':
        if (goal) {
          if (goal.paused) { const open = goal.pausedRanges.find(range => !range.end); if (open) open.end = today; goal.paused = false; showToast('Goal resumed. Your streak picks up where it was.'); }
          else { goal.pausedRanges.push({ start: today, end: null }); goal.paused = true; showToast('Goal paused. Its streak will wait for you.'); }
          save(); render();
        }
        return true;
      case 'goal-edit': goalEditing = button.dataset.id; render(); return true;
      case 'goal-edit-cancel': goalEditing = ''; render(); return true;
      case 'goal-step-done': { const entry = state.goalDailyCheckins[today]; if (entry) { entry.stepStatus = 'done'; const g = focusGoal(); if (g && g.nextStep === entry.step) g.nextStep = ''; save(); render(); showToast('Step done.'); } return true; }
      case 'goal-step-change': checkinStepDraft = state.goalDailyCheckins[today]?.step || suggestedStep(focusGoal()); render(); return true;
      case 'goal-prev-step': { const prev = previousCheckin(); if (prev) { prev.stepStatus = button.dataset.status; if (button.dataset.status === 'done') prev.adjusted = true; save(); render(); } return true; }
      case 'reflect-open': reflectDraft = { kind: '', entry: '', date: today, answers: [] }; render(); $('#reflect')?.scrollIntoView({ behavior: 'smooth', block: 'start' }); return true;
      case 'reflect-journal': {
        const date = state.selectedDate || today; const text = getDay(date).journal || '';
        if (!text.trim()) { showToast('Write something in this entry first.'); return true; }
        reflectDraft = { kind: '', entry: text, date, answers: [] }; navigate('goals', { keepDate: true }); $('#reflect')?.scrollIntoView({ behavior: 'smooth', block: 'start' }); return true;
      }
      case 'reflect-kind': if (reflectDraft) reflectDraft.kind = button.dataset.kind === 'hard' ? 'hard' : 'good'; render(); $('#reflect')?.scrollIntoView({ block: 'start' }); return true;
      case 'reflect-close': reflectDraft = null; render(); return true;
      default: return false;
    }
  }
  function handleGoalForm(formType, value, submitter) {
    const goalById = key => state.goals.find(item => item.id === value(key));
    switch (formType) {
      case 'goal-wizard-1': Object.assign(goalDraft, { title: value('title'), why: value('why'), targetDate: value('targetDate') || addDays(today, 120), step: 2 }); render(); $('#gw-done')?.focus(); return true;
      case 'goal-wizard-2': Object.assign(goalDraft, { doneLooks: value('doneLooks'), firstStep: value('firstStep'), obstacle: value('obstacle'), step: 3 }); goalDraft.milestones = suggestMilestones(goalDraft); render(); return true;
      case 'goal-wizard-3': {
        const milestones = value('milestones').split('\n').map(line => line.trim()).filter(Boolean).map(title => ({ id: id(), title, done: false, doneDate: '', note: '' }));
        const goal = normalizeGoal({ id: id(), title: goalDraft.title, why: goalDraft.why, targetDate: goalDraft.targetDate, createdAt: today, milestones, nextStep: goalDraft.firstStep });
        if (!activeGoals().some(item => item.id === state.focusGoalId)) state.focusGoalId = goal.id;
        state.goals.push(goal);
        goalDraft = null; save(); render(); showToast('Goal saved with its milestones.'); return true;
      }
      case 'edit-goal': {
        const goal = goalById('id'); if (goal) { goal.title = value('title') || goal.title; goal.why = value('why'); goal.targetDate = value('targetDate'); goal.showInReminders = value('showInReminders') === 'on'; }
        goalEditing = ''; save(); render(); showToast('Goal updated.'); return true;
      }
      case 'add-milestone': { const goal = goalById('goalId'); if (goal && value('title')) goal.milestones.push({ id: id(), title: value('title'), done: false, doneDate: '', note: '' }); save(); render(); return true; }
      case 'milestone-note': { const goal = goalById('goalId'); const item = goal?.milestones.find(m => m.id === value('id')); if (item) item.note = value('note'); save(); render(); showToast('Note saved.'); return true; }
      case 'goal-checkin': {
        const answer = submitter?.value === 'quick' ? '' : value('answer');
        state.goalDailyCheckins[today] = { date: today, question: questionOfDay(), answer, step: '', stepStatus: '' };
        checkinStepDraft = suggestedStep(focusGoal());
        save(); render(); showToast(activeGoals().length > 1 ? 'Checked in for all your active goals.' : 'Checked in.'); return true;
      }
      case 'goal-step': {
        const entry = state.goalDailyCheckins[today]; if (!entry) return true;
        if (submitter?.value === 'skip') { entry.step = ''; entry.stepStatus = 'skipped'; }
        else { entry.step = value('step'); entry.stepStatus = 'planned'; const g = focusGoal(); if (g) g.nextStep = entry.step; }
        checkinStepDraft = null; save(); render(); return true;
      }
      case 'goal-missed': {
        const prev = previousCheckin(); if (!prev) return true;
        prev.adjusted = true; prev.missedReason = value('reason');
        const g = focusGoal();
        if (g && submitter?.value === 'smaller') g.nextStep = `Just five minutes of: ${prev.step.replace(/^(Five easy|Ten|Twenty focused) minutes on: /, '')}`;
        save(); render(); showToast(submitter?.value === 'smaller' ? 'Step made smaller.' : 'Okay, same step.'); return true;
      }
      case 'reflect': {
        if (!reflectDraft) return true;
        reflectDraft.answers = [value('a0'), value('a1'), value('a2')];
        state.reflections.push({ id: id(), date: today, entryDate: reflectDraft.entry ? reflectDraft.date : '', kind: reflectDraft.kind, prompts: REFLECT_PROMPTS[reflectDraft.kind], answers: reflectDraft.answers });
        reflectDraft.done = true; save(); render(); $('#reflect')?.scrollIntoView({ block: 'start' }); return true;
      }
      default: return false;
    }
  }
  function onMilestoneToggle(target) {
    const goal = state.goals.find(item => item.id === target.dataset.goal);
    const item = goal?.milestones.find(m => m.id === target.dataset.milestone); if (!item) return;
    item.done = target.checked; item.doneDate = target.checked ? today : '';
    if (target.checked && goal.nextStep && nextMilestone(goal) && goal.nextStep.includes(item.title)) goal.nextStep = '';
    save(); render(); if (target.checked) showToast('Milestone done.');
  }
  function renderExplore() {
    if (explorePage === 'hub') return `<section class="page">${pageHeading('Make room for curiosity','Explore','Six places to notice, learn, and keep what matters.','pick what calls to you')}<div class="explore-grid"><button type="button" class="explore-card" data-action="explore-page" data-page="recaps"><span class="explore-index">01</span>${doodleStar('#fcdcc5')}<div><h2>Recaps</h2><p>Look back at what you chose to save, without scoring it.</p></div></button><button type="button" class="explore-card" data-action="explore-page" data-page="designer"><span class="explore-index">02</span>${doodleStar('#96a8fe')}<div><h2>Designer Journey</h2><p>Keep lessons, practice, ideas, and reflections in one path.</p></div></button><button type="button" class="explore-card" data-action="explore-page" data-page="memory"><span class="explore-index">03</span>${doodleStar('#ef6a3f')}<div><h2>Self-discovery & Memory Jar</h2><p>Explore a question or save a moment for later.</p></div></button><button type="button" class="explore-card" data-action="explore-page" data-page="listening"><span class="explore-index">04</span>${doodleStar('#d9fb5f')}<div><h2>Listening lately</h2><p>See the songs you have recently played on Spotify.</p></div></button><button type="button" class="explore-card" data-action="explore-page" data-page="hobbies"><span class="explore-index">05</span>${doodleStar('#96a8fe')}<div><h2>Hobby discovery</h2><p>Browse small ideas and keep the ones you might like to try.</p></div></button><button type="button" class="explore-card" data-action="explore-page" data-page="workouts"><span class="explore-index">06</span>${doodleStar('#fcdcc5')}<div><h2>Workout log</h2><p>Pick a session, change any exercise, and keep your progress.</p></div></button></div></section>`;
    if (explorePage === 'recaps') return renderRecaps();
    if (explorePage === 'designer') return renderDesigner();
    if (explorePage === 'listening') return renderListeningHistory();
    if (explorePage === 'hobbies') return renderHobbyDiscovery();
    if (explorePage === 'workouts') return renderWorkouts();
    return renderMemoryJar();
  }
  function exploreSubnav(active) {
    return `<div class="subnav"><button type="button" class="subnav-button" data-action="explore-page" data-page="hub">Explore home</button><button type="button" class="subnav-button${selectedClass('recaps',active)}" data-action="explore-page" data-page="recaps">Recaps</button><button type="button" class="subnav-button${selectedClass('designer',active)}" data-action="explore-page" data-page="designer">Designer Journey</button><button type="button" class="subnav-button${selectedClass('memory',active)}" data-action="explore-page" data-page="memory">Self-discovery & Memory Jar</button><button type="button" class="subnav-button${selectedClass('listening',active)}" data-action="explore-page" data-page="listening">Listening lately</button><button type="button" class="subnav-button${selectedClass('hobbies',active)}" data-action="explore-page" data-page="hobbies">Hobbies</button><button type="button" class="subnav-button${selectedClass('workouts',active)}" data-action="explore-page" data-page="workouts">Workout log</button></div>`;
  }
  let workoutDraftType = 'posterior';
  function renderWorkouts() {
    const template = WORKOUT_TEMPLATES[workoutDraftType] || WORKOUT_TEMPLATES.posterior;
    const exerciseRows = template.exercises.map(([name,category], index) => `<fieldset class="workout-exercise"><legend>${esc(category)}</legend><label class="field-label" for="exercise-${index}">Exercise</label><input id="exercise-${index}" name="exercise-${index}" value="${esc(name)}" required><div class="workout-fields"><label>Sets<input type="number" min="1" name="sets-${index}" placeholder="Optional"></label><label>Reps or time<input name="reps-${index}" placeholder="e.g. 8–12 or 10 min"></label><label>Weight / resistance<input name="load-${index}" placeholder="Optional"></label><label>Rest<input name="rest-${index}" placeholder="Optional"></label></div></fieldset>`).join('');
    const sessions = (state.workoutSessions || []).slice().sort((a,b) => b.date.localeCompare(a.date)).map(session => `<article class="workout-session"><div class="card-topline"><div><p class="section-label">${esc(formatDate(session.date,{month:'short',day:'numeric',year:'numeric'}))}</p><h3>${esc(session.title)}</h3></div><button type="button" class="text-link" data-action="remove-workout" data-id="${esc(session.id)}">Remove</button></div>${session.duration ? `<p>Duration: ${esc(session.duration)} min</p>` : ''}<ul>${session.exercises.map(ex => `<li><strong>${esc(ex.name)}</strong>${ex.sets ? ` · ${esc(ex.sets)} sets` : ''}${ex.reps ? ` · ${esc(ex.reps)}` : ''}${ex.load ? ` · ${esc(ex.load)}` : ''}${ex.rest ? ` · rest ${esc(ex.rest)}` : ''}</li>`).join('')}</ul>${session.feeling ? `<p><strong>How it felt:</strong> ${esc(session.feeling)}</p>` : ''}</article>`).join('');
    return `<section class="page">${exploreSubnav('workouts')}${pageHeading('Move in a way that suits you','Workout log','Move when you want. No weekly quota, and you can change any exercise.','your own pace')}<section class="card card-lime"><p class="section-label">Pick today’s session</p><div class="pill-list">${Object.entries(WORKOUT_TEMPLATES).map(([key,item]) => `<button type="button" class="pill${selectedClass(key,workoutDraftType)}" data-action="workout-type" data-type="${key}">${esc(item.title)}</button>`).join('')}</div><p class="field-hint" style="margin-top:12px">Change any exercise you like. Sets, reps, weight and rest are all optional.</p></section><form class="card" data-form="workout-log" style="margin-top:16px"><input type="hidden" name="workoutType" value="${esc(workoutDraftType)}"><div class="field"><label for="workout-date">Session date</label><input id="workout-date" type="date" name="date" value="${today}" required></div><div class="workout-exercise-list">${exerciseRows}</div><div class="field"><label for="workout-duration">Session length in minutes <span class="field-hint">Optional</span></label><input id="workout-duration" name="duration" type="number" min="1" placeholder="e.g. 45"></div><div class="field"><label for="workout-feeling">How did it feel? <span class="field-hint">Optional</span></label><textarea id="workout-feeling" name="feeling" placeholder="Anything you want to remember about this session"></textarea></div><button class="button" type="submit">Save session</button></form><section class="card card-pink" style="margin-top:16px"><div class="card-topline"><div><p class="section-label">Your record</p><h2>Workout history</h2></div><span class="scribble">${(state.workoutSessions || []).length} saved</span></div>${sessions || '<p class="quiet-copy">Your saved sessions will appear here.</p>'}</section><p class="field-hint">Sessions are saved on this device only for now.</p></section>`;
  }
  function renderHobbyDiscovery() {
    const ideas = HOBBY_IDEAS.filter(idea => hobbyCategory === 'All' || idea.category === hobbyCategory);
    const cards = ideas.map(idea => {
      const saved = state.savedHobbies.includes(idea.id);
      const reflection = hobbyReflectionFor === idea.id ? `<form class="hobby-reflection" id="hobby-reflection" data-form="hobby-reflection"><input type="hidden" name="hobbyId" value="${esc(idea.id)}"><label for="hobby-note">How did it feel? <span class="field-hint">Optional</span></label><textarea id="hobby-note" name="note" placeholder="Anything you want to remember…"></textarea><button type="submit" class="button-secondary button-small">Save this try</button></form>` : '';
      return `<article class="hobby-card"><p class="section-label">${esc(idea.category)}</p><h3>${esc(idea.title)}</h3><p>${esc(idea.description)}</p><p class="hobby-setup"><strong>To start:</strong> ${esc(idea.setup)}</p><div class="hobby-actions"><button type="button" class="button-secondary button-small" data-action="try-hobby" data-hobby-id="${esc(idea.id)}">I tried this</button><button type="button" class="button-quiet button-small" data-action="save-hobby" data-hobby-id="${esc(idea.id)}">${saved ? 'Saved for later' : 'Save to try'}</button></div>${reflection}</article>`;
    }).join('');
    const savedIdeas = state.savedHobbies.map(hobbyId => HOBBY_IDEAS.find(idea => idea.id === hobbyId)).filter(Boolean);
    const savedSection = savedIdeas.length ? `<section class="card card-lime hobby-saved"><div class="card-topline"><div><p class="section-label">A little list for later</p><h2>Saved to try</h2></div><span class="scribble">${savedIdeas.length} saved</span></div><div class="hobby-saved-list">${savedIdeas.map(idea => `<span>${esc(idea.title)}</span>`).join('')}</div></section>` : '';
    const entries = state.hobbyTries.slice(0, 8).map(entry => `<article class="hobby-entry"><div><strong>${esc(entry.title)}</strong><time>${esc(formatDate(entry.date, { month: 'short', day: 'numeric' }))}</time></div><p>${entry.note ? esc(entry.note) : 'You tried this; no note saved.'}</p><button type="button" class="text-link" data-action="remove-hobby-try" data-id="${esc(entry.id)}">Remove note</button></article>`).join('');
    const triedSection = entries ? `<section class="card hobby-tried"><div class="card-topline"><div><p class="section-label">Your own experience</p><h2>Things you have tried</h2></div></div><div class="hobby-entry-list">${entries}</div></section>` : '';
    return `<section class="page">${exploreSubnav('hobbies')}${pageHeading('Follow a little curiosity','Hobby discovery','Browse ideas. Save one for later, or try it and leave yourself a note.','no pressure to pick')}<section class="card card-sky"><div class="card-topline"><div><p class="section-label">Start anywhere</p><h2>What sounds interesting?</h2></div></div><div class="pill-list hobby-categories" aria-label="Filter hobby ideas">${HOBBY_CATEGORIES.map(category => `<button type="button" class="pill${selectedClass(category,hobbyCategory)}" data-action="hobby-category" data-category="${esc(category)}">${esc(category)}</button>`).join('')}</div><p class="field-hint" style="margin-top:13px">You can change your mind, try an idea once, or simply browse.</p></section><div class="hobby-grid">${cards}</div>${savedSection}${triedSection}</section>`;
  }
  function renderListeningHistory() {
    if (sampleMode) {
      const rows = SAMPLE_TRACKS.map((track, index) => `<div class="song-row recent-song"><span class="album-thumb"></span><span class="song-details"><strong>${esc(track.name)}</strong><span>${esc(track.artists)}</span></span><span class="recent-played-at">${index === 0 ? 'Just now' : `${index * 17} min ago`}</span></div>`).join('');
      return `<section class="page">${exploreSubnav('listening')}${pageHeading('A little soundtrack','Listening lately','Your recent Spotify plays.','on repeat')}<section class="card card-sky"><div class="card-topline"><div><p class="section-label">Spotify listening</p><h2>Your latest plays</h2></div><button class="button-secondary button-small" type="button" disabled>Refresh</button></div><p class="field-hint">Your last 10 songs from Spotify. They are not saved here.</p><div class="song-list">${rows}</div></section></section>`;
    }
    const connected = Boolean(state.spotify.token && state.spotify.expiresAt > Date.now());
    const rows = recentlyPlayed.map(item => {
      const track = item.track || {};
      const image = track.album?.images?.[2]?.url || track.album?.images?.[0]?.url || '';
      const played = item.played_at ? new Intl.DateTimeFormat(undefined, { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' }).format(new Date(item.played_at)) : '';
      return `<a class="song-row recent-song" href="${esc(track.external_urls?.spotify || '#')}" target="_blank" rel="noopener noreferrer">${image ? `<img class="album-thumb" src="${esc(image)}" alt="">` : '<span class="album-thumb"></span>'}<span class="song-details"><strong>${esc(track.name || 'Unknown track')}</strong><span>${esc((track.artists || []).map(artist => artist.name).join(', '))}</span></span><span class="recent-played-at">${esc(played)}</span></a>`;
    }).join('');
    const content = recentMusicStatus === 'loading' ? '<p class="quiet-copy">Finding your recent listens…</p>'
      : recentMusicError ? `<p class="callout">${esc(recentMusicError)}</p>`
      : recentlyPlayed.length ? `<div class="song-list">${rows}</div>`
      : '<p class="quiet-copy">Your recent tracks will appear here after you refresh.</p>';
    return `<section class="page">${exploreSubnav('listening')}${pageHeading('A little soundtrack','Listening lately','Your recent Spotify plays.','on repeat')}<section class="card card-sky"><div class="card-topline"><div><p class="section-label">Spotify listening</p><h2>Your latest plays</h2></div><button class="button-secondary button-small" type="button" data-action="refresh-recent-music"${!connected || recentMusicStatus === 'loading' ? ' disabled' : ''}>Refresh</button></div><p class="field-hint">Your last 10 songs from Spotify. They are not saved here.</p>${connected ? content : '<div class="empty-state"><p>Connect Spotify in your Profile to see your recent plays.</p><button class="button-secondary button-small" type="button" data-action="open-profile">Open Profile</button></div>'}</section></section>`;
  }
  function previousWednesday(date) {
    const end = new Date(`${date}T12:00:00`); let offset = (end.getDay() - 3 + 7) % 7; if (offset === 0) offset = 7; end.setDate(end.getDate() - offset);
    const iso = value => `${value.getFullYear()}-${String(value.getMonth()+1).padStart(2,'0')}-${String(value.getDate()).padStart(2,'0')}`;
    const start = new Date(end); start.setDate(start.getDate() - 6); return { start: iso(start), end: iso(end) };
  }
  function recapDates(mode) {
    const base = new Date(`${today}T12:00:00`);
    if (mode === 'weekly') return previousWednesday(today);
    const lastDay = new Date(base.getFullYear(), base.getMonth() + 1, 0).getDate();
    let year = base.getFullYear(), month = base.getMonth();
    if (base.getDate() !== lastDay) { month -= 1; if (month < 0) { month = 11; year -= 1; } }
    const start = `${year}-${String(month+1).padStart(2,'0')}-01`;
    const end = `${year}-${String(month+1).padStart(2,'0')}-${String(new Date(year,month+1,0).getDate()).padStart(2,'0')}`;
    return { start, end };
  }
  function dateRange(start, end) {
    const dates = []; const cursor = new Date(`${start}T12:00:00`); const finish = new Date(`${end}T12:00:00`);
    while (cursor <= finish) { dates.push(`${cursor.getFullYear()}-${String(cursor.getMonth()+1).padStart(2,'0')}-${String(cursor.getDate()).padStart(2,'0')}`); cursor.setDate(cursor.getDate()+1); }
    return dates;
  }
  function renderRecaps() {
    const range = recapDates(recapMode); const dates = dateRange(range.start, range.end);
    const records = dates.map(date => ({ date, day: state.days[date] })).filter(item => item.day);
    const savedDateSet = new Set(records.filter(item => item.day.kind || item.day.journal || item.day.feeling || item.day.photos?.length || item.day.songs?.length || item.day.activities?.some(row => row.status !== 'pending') || item.day.tasks?.length).map(item => item.date));
    const moods = records.filter(item => item.day.feeling).map(item => `${shortDate(item.date)}: ${item.day.feeling}`);
    const activityLines = records.flatMap(item => [...(item.day.activities || []), ...(item.day.tasks || [])].filter(row => row.status !== 'pending').map(row => `${shortDate(item.date)} · ${row.title}: ${row.status === 'done' ? 'done' : 'not today'}`));
    const journalLines = records.filter(item => item.day.journal).map(item => `<div class="record-line"><strong>${esc(shortDate(item.date))}</strong>${esc(item.day.journal.slice(0,160))}${item.day.journal.length > 160 ? '…' : ''}</div>`);
    const memoryRecords = state.memories.filter(item => item.date >= range.start && item.date <= range.end);
    const savedPromptAnswers = state.savedAnswers.filter(item => item.date >= range.start && item.date <= range.end);
    const photoCount = records.reduce((sum,item) => sum + (item.day.photos?.length || 0),0) + memoryRecords.filter(item => item.photoId).length;
    const goalUpdates = state.goals.flatMap(goal => (goal.updates || []).filter(update => update.date >= range.start && update.date <= range.end).map(update => `${goal.title}: ${update.note}`));
    const workoutRecords = (state.workoutSessions || []).filter(item => item.date >= range.start && item.date <= range.end);
    const periodDates = dates.filter(date => state.periods[date]?.length);
    const savedDays = new Set([...savedDateSet, ...memoryRecords.map(item => item.date), ...savedPromptAnswers.map(item => item.date), ...periodDates, ...workoutRecords.map(item => item.date), ...state.goals.flatMap(goal => (goal.updates || []).filter(update => update.date >= range.start && update.date <= range.end).map(update => update.date))]);
    const dateLabel = `${formatDate(range.start,{month:'short',day:'numeric'})} – ${formatDate(range.end,{month:'short',day:'numeric',year:'numeric'})}`;
    return `<section class="page">${exploreSubnav('recaps')}${pageHeading('A gentle look back','Recaps','A look back at what you chose to save. No scores, no judging.',dateLabel)}<div class="subnav"><button type="button" class="subnav-button${selectedClass('weekly',recapMode)}" data-action="recap-mode" data-mode="weekly">Weekly</button><button type="button" class="subnav-button${selectedClass('monthly',recapMode)}" data-action="recap-mode" data-mode="monthly">Monthly</button></div><section class="card card-lime"><div class="card-topline"><div><p class="section-label">${recapMode === 'weekly' ? 'Weekly recap' : 'Monthly recap'}</p><h2>${esc(dateLabel)}</h2></div><span class="scribble">${savedDays.size} day${savedDays.size === 1 ? '' : 's'} with entries</span></div><p class="quiet-copy">${savedDays.size ? `You saved something on ${savedDays.size} day${savedDays.size === 1 ? '' : 's'} in this period. Here are the pieces you chose to keep.` : 'Nothing has been saved in this period yet. This space will fill only with things you choose to record.'}</p></section><div class="recap-grid" style="margin-top:15px"><section class="recap-section"><h3>Feelings</h3><p>${moods.length ? moods.map(esc).join('<br>') : 'No feelings saved in this period.'}</p></section><section class="recap-section"><h3>Routines and activities</h3><p>${activityLines.length ? activityLines.map(esc).join('<br>') : 'No activity updates saved in this period.'}</p></section><section class="recap-section"><h3>Workout progress</h3><p>${workoutRecords.length ? workoutRecords.map(item => `${esc(shortDate(item.date))} · ${esc(item.title)}${item.duration ? ` · ${esc(item.duration)} min` : ''}${item.exercises?.length ? ` · ${item.exercises.length} entries recorded` : ''}`).join('<br>') : 'No workout sessions saved in this period.'}</p></section><section class="recap-section"><h3>Journal notes</h3>${journalLines.length ? journalLines.join('') : '<p>No journal notes saved in this period.</p>'}</section><section class="recap-section"><h3>Photos and music</h3><p>${photoCount} photo${photoCount === 1 ? '' : 's'} saved${periodDates.length ? `<br>Period dates logged: ${periodDates.map(esc).join(', ')}` : ''}</p>${records.filter(item => item.day.songs?.length).map(item => `<div class="record-line"><strong>${esc(shortDate(item.date))}</strong>${item.day.songs.map(song => esc(`${song.name} — ${song.artists}`)).join('<br>')}</div>`).join('')}</section><section class="recap-section"><h3>Memory Jar and saved answers</h3><p>${[...memoryRecords.map(item => item.note || item.caption || 'Photo memory'), ...savedPromptAnswers.map(item => `${item.prompt}: ${item.answer}`)].length ? [...memoryRecords.map(item => item.note || item.caption || 'Photo memory'), ...savedPromptAnswers.map(item => `${item.prompt}: ${item.answer}`)].map(esc).join('<br>') : 'No saved memories or question answers in this period.'}</p></section><section class="recap-section"><h3>Goals and progress</h3><p>${goalUpdates.length ? goalUpdates.map(esc).join('<br>') : 'No goal updates saved in this period.'}</p></section><section class="recap-section"><h3>Open a day</h3><p>Choose a date in Calendar to revisit the full record for that day.</p><button class="button-quiet button-small" type="button" data-action="open-calendar">Open Calendar</button></section></div></section>`;
  }
  function renderDesignerPlan() {
    const checkpoints = [
      ['session-a','Session A · Learn the fundamentals and keep notes'],
      ['session-b','Session B · Build the “Make Space to Think” poster'],
      ['session-c','Session C · Review, get feedback, and revise'],
      ['save-work','Save the poster, screenshot, and three-sentence explanation']
    ];
    const completed = new Set(state.designerPlan?.weekOne || []);
    const doneCount = checkpoints.filter(([key]) => completed.has(key)).length;
    const lessons = [
      ['01','Start Here','4 min'],['02','What Is Graphic Design?','4 min'],['03','What Makes Good Design?','4 min'],
      ['04','Composition','6 min'],['05','Visual Hierarchy','7 min'],['06','Balance','9 min'],
      ['07','Alignment','7 min'],['08','White Space','7 min'],['09','Repetition','7 min'],
      ['10','Contrast','8 min'],['11','Grid Systems','8 min']
    ];
    return `<section class="designer-plan card card-orange"><div class="designer-plan-heading"><div><p class="section-label">Your design-school notebook</p><h2>4TC · Graphic Design Academy</h2><p>Move from Administration toward graphic design through lessons, practice, and portfolio work.</p></div><span class="plan-stamp">12 weeks</span></div><div class="plan-facts"><div><strong>5 hours</strong><span>each week</span></div><div><strong>3 sessions</strong><span>2h learn · 2h make · 1h review</span></div><div><strong>Notes</strong><span>digital + handwritten</span></div></div><div class="week-one-banner"><span>WEEK 01</span><h3>Understanding Design</h3><p>Learn the fundamentals, then make your first visual composition. Suggested finish: within seven days of starting.</p></div><div class="designer-sessions"><article class="designer-session"><div class="session-marker">A</div><div><p class="section-label">2 hours · learn + take notes</p><h3>4TC Fundamentals</h3><p>Watch lessons 01–11, in order. For each principle, write what it means, why it matters, how you could use it, and one real design example.</p><details><summary>See the first 11 lessons</summary><ol class="lesson-list">${lessons.map(([number,title,duration]) => `<li><span>${number} · ${esc(title)}</span><small>${duration}</small></li>`).join('')}</ol></details><p class="materials-note">Use your physical notebook for concepts, sketches, and observations; use a digital folder for assignments, screenshots, final designs, and feedback.</p></div></article><article class="designer-session"><div class="session-marker">B</div><div><p class="section-label">2 hours · assignment 01</p><h3>Make Space to Think</h3><p>Design a typography-only poster about slowing down, creating space, and thinking clearly.</p><details open><summary>Poster brief</summary><ul class="brief-list"><li>A4 portrait artboard in Adobe Illustrator</li><li>Black and white only; maximum two typefaces</li><li>Typography and simple geometric shapes only; no images</li><li>Show hierarchy, balance, alignment, white space, contrast, and a clear grid</li></ul><p><strong>Send for review:</strong> the final poster, a screenshot of your Illustrator artboard, and three sentences about your design choices.</p></details></div></article><article class="designer-session"><div class="session-marker">C</div><div><p class="section-label">1 hour · review + refine</p><h3>Look again, then revise</h3><p>Review the hierarchy, type choices, spacing, alignment, composition, and how clearly the poster communicates. Keep both the first and revised versions.</p></div></article></div><section class="week-checkpoints"><div class="card-topline"><div><p class="section-label">Week 01 · saved on this device</p><h3>Showed up, in your own way</h3></div><span class="scribble">${doneCount}/4</span></div><div class="checkpoint-list">${checkpoints.map(([key,label]) => `<label class="checkpoint"><input type="checkbox" data-designer-check="${key}"${completed.has(key) ? ' checked' : ''}><span>${esc(label)}</span></label>`).join('')}</div><div class="study-guides"><p><strong>When motivation is low:</strong> try 20 minutes, then you can stop. After a missed session, simply return to the next one—no doubling up. Count showing up, not perfection.</p><p>Keep to one course for now. No need to pick fixed study days here; fit the three sessions around college and work.</p></div></section></section>`;
  }
  function renderDesigner() {
    const steps = state.designerSteps.map((step,index) => `<article class="journey-step"><div class="card-topline"><div><p class="eyebrow">Step ${index+1}</p><h2>${esc(step.title)}</h2></div><div class="field field-narrow"><label for="status-${esc(step.id)}">Optional progress</label><select id="status-${esc(step.id)}" data-step-status="${esc(step.id)}"><option value="not-started"${step.status === 'not-started' ? ' selected' : ''}>Not started</option><option value="in-progress"${step.status === 'in-progress' ? ' selected' : ''}>In progress</option><option value="finished"${step.status === 'finished' ? ' selected' : ''}>Finished</option></select></div></div><div class="step-fields">${[['lesson','Lesson'],['practice','Practice'],['ideas','Ideas'],['reflection','Reflection']].map(([key,label]) => `<div class="field"><label for="${key}-${esc(step.id)}">${label}</label><textarea id="${key}-${esc(step.id)}" data-step-field="${key}" data-id="${esc(step.id)}" placeholder="Add this when you want">${esc(step[key] || '')}</textarea></div>`).join('')}</div>${step.id !== 'first-lesson' ? `<div class="button-row end" style="margin-top:10px"><button type="button" class="text-link" data-action="remove-step" data-id="${esc(step.id)}">Remove step</button></div>` : ''}</article>`).join('');
    return `<section class="page">${exploreSubnav('designer')}${pageHeading('Your creative path','Designer Journey',!sampleMode && state.profile.sections.course ? 'Your 4TC study plan, first assignment, and ongoing lessons in one place.' : 'Your lessons, practice, and ideas in one place.','beginning is a step')}${sampleMode ? renderSampleDesignerPlan() : state.profile.sections.course ? renderDesignerPlan() : ''}<section class="journey-continuation"><div class="card-topline"><div><p class="section-label">Keep building your path</p><h2>More lessons and practice</h2></div></div><div class="journey-list">${steps}</div><section class="card card-purple" style="margin-top:17px"><p class="section-label">Continue in your own time</p><h2>Add a step</h2><form class="form-row" data-form="add-step"><label class="field field-grow"><span>Step name</span><input name="title" placeholder="Lesson, practice session, or another step" required></label><button class="button" type="submit">Add step</button></form></section></section></section>`;
  }
  function renderMemoryJar() {
    const prompt = DISCOVERY_PROMPTS[currentDiscoveryPrompt % DISCOVERY_PROMPTS.length];
    const savedAnswers = state.savedAnswers.map(answer => `<article class="memory-card"><span class="memory-date">Question · ${esc(formatDate(answer.date,{month:'short',day:'numeric',year:'numeric'}))}</span><p><strong>${esc(answer.prompt)}</strong></p><p>${esc(answer.answer)}</p><button type="button" class="text-link" data-action="move-answer-to-memory" data-id="${esc(answer.id)}">Save in Memory Jar</button> <button type="button" class="text-link" data-action="delete-answer" data-id="${esc(answer.id)}">Remove</button></article>`).join('');
    const memories = state.memories.map(memory => `<article class="memory-card">${memory.photoId ? `<img data-asset="${esc(memory.photoId)}" alt="Memory photo">` : ''}<span class="memory-date">${esc(formatDate(memory.date,{month:'short',day:'numeric',year:'numeric'}))}</span>${memory.note ? `<p>${esc(memory.note)}</p>` : ''}${memory.caption ? `<p>${esc(memory.caption)}</p>` : ''}<button type="button" class="text-link" data-action="remove-memory" data-id="${esc(memory.id)}">Remove memory</button></article>`).join('');
    const prompts = DISCOVERY_PROMPTS.map((item,index) => `<button class="prompt-choice" type="button" data-action="select-discovery-prompt" data-index="${index}">${esc(item)}</button>`).join('');
    return `<section class="page">${exploreSubnav('memory')}${pageHeading('Questions and keepsakes','Self-discovery & Memory Jar','Explore when you feel like it. Save an answer only if you want to.','no daily task')}<div class="page-grid"><section class="card card-purple"><div class="card-topline"><div><p class="section-label">A question to explore</p><h2>Take your time</h2></div><span class="scribble">optional</span></div><p class="quiet-copy" style="font-size:1.12rem;color:var(--ink);font-weight:750">${esc(prompt)}</p><form class="field" data-form="discovery-answer" style="margin-top:14px"><label class="visually-hidden" for="discovery-answer">Your answer</label><textarea id="discovery-answer" name="answer" placeholder="Write something, or leave it blank for now">${esc(discoveryDrafts[currentDiscoveryPrompt] || '')}</textarea><div class="button-row"><button class="button-secondary button-small" type="submit">Save answer</button><button type="button" class="button-quiet button-small" data-action="another-discovery">Another question</button></div></form><details style="margin-top:12px"><summary class="text-link">Browse all questions</summary><div class="prompt-list" style="margin-top:9px">${prompts}</div></details></section><section class="card card-orange"><div class="card-topline"><div><p class="section-label">Memory Jar</p><h2>Keep a moment</h2></div></div><p class="quiet-copy">Save a happy moment or anything meaningful to you.</p><form class="field" data-form="add-memory" style="margin-top:13px"><label for="memory-note">A note</label><textarea id="memory-note" name="note" placeholder="Write a memory in your own words"></textarea><label for="memory-caption">Photo caption, if you choose a photo</label><input id="memory-caption" name="caption" placeholder="Add a caption for your photo"><div class="button-row">${photoPickerButtons('memory')}</div><div id="memory-draft-photo">${memoryDraftPhotoId ? photoTiles([memoryDraftPhotoId],'memory-draft') : ''}</div><button class="button" type="submit">Save memory</button></form></section></div><section class="card" style="margin-top:18px"><div class="card-topline"><div><p class="section-label">Saved here when you choose</p><h2>Question answers</h2></div></div>${savedAnswers ? `<div class="memory-grid">${savedAnswers}</div>` : '<p class="quiet-copy">Your saved answers will appear here.</p>'}</section><section class="card" style="margin-top:18px"><div class="card-topline"><div><p class="section-label">Keep close</p><h2>Your Memory Jar</h2></div><span class="scribble">${state.memories.length} saved</span></div>${memories ? `<div class="memory-grid">${memories}</div>` : '<div class="empty-state"><p>Your jar is empty for now. Add a note or photo when a moment feels worth keeping.</p></div>'}</section></section>`;
  }
  function renderProfile() {
    const connected = Boolean(state.spotify.token && state.spotify.expiresAt > Date.now());
    const redirectUri = `${location.origin}${location.pathname}`;
    const installAvailable = Boolean(window.deferredInstallPrompt);
    return `<section class="page">${pageHeading('Just for you','Profile','Your account, details, music connection, and backups.','private corner')}${renderAccountCard()}<div class="profile-layout"><section class="card card-pink"><div class="profile-photo-wrap"><div class="avatar profile-photo-large" id="profile-photo-large">${state.profile.photoId && assetUrls.has(state.profile.photoId) ? `<img data-asset="${esc(state.profile.photoId)}" alt="Your profile photo">` : 'FL'}</div><div><h2>Your photo</h2><p class="quiet-copy">Choose one from your device or take a photo.</p></div>${photoPickerButtons('profile')}</div><div class="divider"></div><div class="field"><label for="birthday">Birthday</label><input id="birthday" type="date" data-profile-field="birthday" value="${esc(state.profile.birthday)}"></div><div class="divider"></div><p class="section-label">Sections to show</p><label class="toggle-row"><input type="checkbox" data-section-toggle="prayers"${state.profile.sections.prayers ? ' checked' : ''}> Five daily prayers on Today</label><label class="toggle-row"><input type="checkbox" data-section-toggle="course"${state.profile.sections.course ? ' checked' : ''}> 4TC design course plan in Designer Journey</label></section><div class="stack"><section class="card"><p class="section-label">Your music connection</p><h2>Spotify</h2><div class="spotify-status"><span class="spotify-status-dot${connected ? ' is-connected' : ''}"></span><strong>${connected ? 'Connected in this browser' : 'Not connected'}</strong></div><p class="music-note" style="margin-top:12px">Search Spotify and choose songs for journal dates. Listening lately shows up to 10 recent plays when you open or refresh that page; Full of Life does not save your listening history. Spotify will ask you to approve access.</p><div class="field" style="margin-top:15px"><label for="spotify-client-id">Spotify app Client ID</label><input id="spotify-client-id" data-profile-field="spotifyClientId" value="${esc(state.profile.spotifyClientId)}" placeholder="Add the Client ID from your Spotify app"><p class="field-hint">Spotify requires your own app Client ID and an exact return address. Add this address in that app’s Redirect URIs:</p><code class="redirect-uri">${esc(redirectUri)}</code></div><div class="button-row" style="margin-top:13px">${connected ? '<button type="button" class="button-secondary button-small" data-action="spotify-connect">Allow recent plays</button><button type="button" class="button-quiet button-small" data-action="spotify-disconnect">Disconnect Spotify</button>' : `<button type="button" class="button-secondary" data-action="spotify-connect"${state.profile.spotifyClientId ? '' : ' disabled'}>Connect Spotify</button>`}<button type="button" class="button-quiet button-small" data-action="save-spotify-client">Save Client ID</button></div></section><section class="card card-sky"><p class="section-label">Install on your phone</p><h2>Keep it close</h2><p class="quiet-copy">Add Full of Life to your home screen to use it like an app.</p>${installAvailable ? '<button class="button-secondary button-small" style="margin-top:12px" data-action="install-app" type="button">Install Full of Life</button>' : '<p class="field-hint" style="margin-top:10px">In your browser menu, choose “Install app” or “Add to Home Screen.”</p>'}</section>${renderBackupCard()}${renderSampleCard()}<section class="card"><p class="section-label">Your saved details</p><h2>Where it is kept</h2><p class="quiet-copy">${cloudUser ? 'Your entries are saved on this device and in your private account. Nobody else can see them.' : 'Everything you save stays on this device. Sign in above to use it on your other devices, or download a backup to keep a copy.'}</p><button type="button" class="button-quiet button-small" style="margin-top:12px" data-action="open-install-help">Hosting and install notes</button><div id="install-help" class="callout hidden" style="margin-top:12px">To use this on your phone, the website needs an online address served over HTTPS. A host can publish these files; Spotify also needs that exact address added as its return address. The app shell works offline after the first visit, while Spotify search needs internet.</div></section></div></div></section>`;
  }

  /* ---------- Backup and restore ---------- */
  let restoreDraft = null;
  let backupBusy = false;
  function lastBackupTime() { try { return Number(localStorage.getItem(LAST_BACKUP_KEY)) || 0; } catch { return 0; } }
  function hasRealContent() { return Object.keys(state.days).length > 0 || state.goals.length > 0 || state.memories.length > 0; }
  function renderBackupReminder() {
    if (sampleMode || cloudUser || !hasRealContent()) return '';
    let snoozed = ''; try { snoozed = localStorage.getItem(BACKUP_SNOOZE_KEY) || ''; } catch { /* ignore */ }
    if (snoozed === today) return '';
    const last = lastBackupTime();
    const days = last ? Math.floor((Date.now() - last) / 86400000) : null;
    if (days !== null && days < 7) return '';
    const text = days === null ? 'You have not saved a backup yet. One file keeps your entries safe if this phone is lost or reset.' : `Your last backup was ${days} days ago. A fresh one keeps this week safe too.`;
    return `<div class="callout backup-reminder"><p>${esc(text)}</p><div class="button-row"><button type="button" class="button-secondary button-small" data-action="backup-open">Back up now</button><button type="button" class="button-quiet button-small" data-action="backup-reminder-later">Later</button></div></div>`;
  }
  function backupSummary(data) {
    const days = Object.keys(data.days || {}).length; const goals = (data.goals || []).length; const memories = (data.memories || []).length;
    return `${days} day${days === 1 ? '' : 's'}, ${goals} goal${goals === 1 ? '' : 's'}, ${memories} memor${memories === 1 ? 'y' : 'ies'}`;
  }
  function renderBackupCard() {
    if (sampleMode) return `<section class="card card-sky" id="backup-card"><p class="section-label">Keep a copy</p><h2>Backup and restore</h2><p class="quiet-copy">Switch off sample mode to back up or restore your real entries.</p></section>`;
    const last = lastBackupTime();
    const lastText = last ? `Last backup: ${new Intl.DateTimeFormat('en', { dateStyle: 'medium', timeStyle: 'short' }).format(new Date(last))}` : 'No backup saved yet.';
    let restore = `<p class="quiet-copy">Open a backup file to bring your entries back, on this phone or a new one.</p><button type="button" class="button-secondary button-small" style="margin-top:10px" data-action="restore-choose">Choose a backup file</button>`;
    if (restoreDraft?.stage === 'password') restore = `<p class="quiet-copy">This backup has a password.</p><form class="field" data-form="restore-password"><label for="restore-password">Backup password</label><input id="restore-password" name="password" type="password" autocomplete="current-password" required><div class="button-row"><button class="button-secondary button-small" type="submit">Open backup</button><button type="button" class="button-quiet button-small" data-action="restore-cancel">Cancel</button></div></form>`;
    if (restoreDraft?.stage === 'choose') restore = `<p class="quiet-copy"><strong>Backup from ${esc(new Intl.DateTimeFormat('en', { dateStyle: 'medium', timeStyle: 'short' }).format(new Date(restoreDraft.createdAt)))}</strong><br>${esc(backupSummary(restoreDraft.data))}${restoreDraft.photos ? `, ${restoreDraft.photos} photo${restoreDraft.photos === 1 ? '' : 's'}` : ', no photos'}</p><form class="field restore-choice" data-form="restore-apply"><label class="toggle-row"><input type="radio" name="how" value="merge" checked> <span><strong>Merge</strong> · keep everything on this device and add what is in the backup. When the same entry is in both, the newer edit wins.</span></label><label class="toggle-row"><input type="radio" name="how" value="replace"> <span><strong>Replace</strong> · clear this device and use only the backup.</span></label><div class="button-row"><button class="button button-small" type="submit">Restore</button><button type="button" class="button-quiet button-small" data-action="restore-cancel">Cancel</button></div></form>`;
    return `<section class="card card-sky" id="backup-card"><p class="section-label">Keep a copy</p><h2>Backup and restore</h2><p class="field-hint">${esc(lastText)}</p><form class="field" data-form="backup-download" style="margin-top:12px"><label class="toggle-row"><input type="checkbox" name="photos" checked> Include photos <span class="field-hint">(bigger file)</span></label><label for="backup-password">Password <span class="field-hint">Optional</span></label><input id="backup-password" name="password" type="password" autocomplete="new-password" placeholder="Leave empty for no password"><label for="backup-password2" class="visually-hidden">Repeat password</label><input id="backup-password2" name="password2" type="password" autocomplete="new-password" placeholder="Repeat the password"><p class="field-hint">If you forget this password, the backup cannot be opened. Nobody can recover it.</p><button class="button" type="submit"${backupBusy ? ' disabled' : ''}>${backupBusy ? 'Preparing…' : 'Download backup'}</button></form><div class="divider"></div>${restore}<input id="restore-input" class="visually-hidden" type="file" accept=".json,application/json" aria-label="Choose a backup file"></section>`;
  }
  function referencedAssetIds(source) {
    const ids = new Set();
    if (source.profile?.photoId) ids.add(source.profile.photoId);
    for (const day of Object.values(source.days || {})) for (const key of day?.photos || []) ids.add(key);
    for (const memory of source.memories || []) if (memory.photoId) ids.add(memory.photoId);
    return [...ids].filter(key => !SAMPLE_SCENES[key]);
  }
  async function readAssetBlob(key) {
    const db = await assetDb();
    return new Promise(resolve => {
      const request = db.transaction(ASSET_STORE, 'readonly').objectStore(ASSET_STORE).get(key);
      request.onsuccess = () => { db.close(); resolve(request.result || null); };
      request.onerror = () => { db.close(); resolve(null); };
    });
  }
  async function hasAsset(key) { return Boolean(await readAssetBlob(key)); }
  async function storeAsset(key, blob) {
    const db = await assetDb();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(ASSET_STORE, 'readwrite'); tx.objectStore(ASSET_STORE).put(blob, key);
      tx.oncomplete = () => { db.close(); resolve(); }; tx.onerror = () => { db.close(); reject(tx.error); };
    });
  }
  const blobToDataUrl = blob => new Promise((resolve, reject) => { const reader = new FileReader(); reader.onload = () => resolve(reader.result); reader.onerror = () => reject(reader.error); reader.readAsDataURL(blob); });
  function bytesToBase64(bytes) { let binary = ''; for (let i = 0; i < bytes.length; i += 32768) binary += String.fromCharCode(...bytes.subarray(i, i + 32768)); return btoa(binary); }
  function base64ToBytes(text) { const binary = atob(text); const bytes = new Uint8Array(binary.length); for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i); return bytes; }
  async function backupKey(password, salt) {
    const base = await crypto.subtle.importKey('raw', new TextEncoder().encode(password), 'PBKDF2', false, ['deriveKey']);
    return crypto.subtle.deriveKey({ name: 'PBKDF2', salt, iterations: 250000, hash: 'SHA-256' }, base, { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']);
  }
  async function downloadBackup(includePhotos, password, repeat) {
    if (sampleMode || backupBusy) return;
    if (password !== repeat) { showToast('The two passwords do not match.'); return; }
    if (password && !crypto?.subtle) { showToast('This browser cannot add a password here. Try without one, or open the website over https.'); return; }
    backupBusy = true; render();
    try {
      const data = structuredClone(state);
      data.spotify = { token: '', expiresAt: 0, refreshToken: '' };
      const assets = {};
      if (includePhotos) for (const key of referencedAssetIds(data)) { const blob = await readAssetBlob(key).catch(() => null); if (blob) assets[key] = await blobToDataUrl(blob); }
      const payload = { data, assets };
      const createdAt = new Date().toISOString();
      const file = { app: 'full-of-life', kind: 'backup', version: 1, createdAt, includesPhotos: includePhotos, encrypted: Boolean(password) };
      if (password) {
        const salt = crypto.getRandomValues(new Uint8Array(16)); const iv = crypto.getRandomValues(new Uint8Array(12));
        const sealed = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, await backupKey(password, salt), new TextEncoder().encode(JSON.stringify(payload)));
        Object.assign(file, { salt: bytesToBase64(salt), iv: bytesToBase64(iv), sealed: bytesToBase64(new Uint8Array(sealed)) });
      } else file.payload = payload;
      const blob = new Blob([JSON.stringify(file)], { type: 'application/json' });
      const link = document.createElement('a'); link.href = URL.createObjectURL(blob); link.download = `full-of-life-backup-${today}.json`;
      document.body.append(link); link.click(); link.remove(); setTimeout(() => URL.revokeObjectURL(link.href), 30000);
      try { localStorage.setItem(LAST_BACKUP_KEY, String(Date.now())); } catch { /* ignore */ }
      backupBusy = false; render(); showToast('Backup downloaded. Keep the file somewhere safe.');
    } catch { backupBusy = false; render(); showToast('The backup could not be made. Try again without photos.'); }
  }
  async function readBackupFile(fileHandle) {
    if (!fileHandle || sampleMode) return;
    let file;
    try { file = JSON.parse(await fileHandle.text()); } catch { showToast('That file is not a Full of Life backup.'); return; }
    if (!file || file.app !== 'full-of-life' || file.kind !== 'backup') { showToast('That file is not a Full of Life backup.'); return; }
    if (file.encrypted) { restoreDraft = { stage: 'password', file }; render(); $('#restore-password')?.focus(); return; }
    preparePayload(file, file.payload);
  }
  function preparePayload(file, payload) {
    if (!payload || typeof payload.data !== 'object') { showToast('This backup looks damaged and cannot be opened.'); restoreDraft = null; render(); return; }
    restoreDraft = { stage: 'choose', createdAt: file.createdAt, data: payload.data, assets: payload.assets || {}, photos: Object.keys(payload.assets || {}).length };
    render(); $('#backup-card')?.scrollIntoView({ block: 'start' });
  }
  async function openBackupWithPassword(password) {
    const file = restoreDraft?.file; if (!file) return;
    try {
      const opened = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: base64ToBytes(file.iv) }, await backupKey(password, base64ToBytes(file.salt)), base64ToBytes(file.sealed));
      preparePayload(file, JSON.parse(new TextDecoder().decode(opened)));
    } catch { showToast('That password does not open this backup.'); }
  }
  function mergeStates(local, incoming) {
    const out = structuredClone(local);
    const newer = (mine, theirs) => !mine ? theirs : !theirs ? mine : ((theirs.updatedAt || 0) > (mine.updatedAt || 0) ? theirs : mine);
    for (const [date, day] of Object.entries(incoming.days || {})) out.days[date] = newer(out.days[date], day);
    for (const [date, entry] of Object.entries(incoming.goalDailyCheckins || {})) out.goalDailyCheckins[date] = newer(out.goalDailyCheckins[date], entry);
    for (const list of STAMPED_LISTS) {
      const mine = out[list] || []; const byId = new Map(mine.map(item => [item.id, item]));
      for (const item of incoming[list] || []) { if (!item?.id) continue; if (byId.has(item.id)) { const index = mine.findIndex(row => row.id === item.id); mine[index] = newer(mine[index], item); } else mine.push(item); }
      out[list] = mine;
    }
    for (const [date, marks] of Object.entries(incoming.periods || {})) out.periods[date] = [...new Set([...(out.periods[date] || []), ...marks])];
    const union = (a = [], b = []) => [...new Set([...a, ...b])];
    out.savedHobbies = union(out.savedHobbies, incoming.savedHobbies); out.goalCheckins = union(out.goalCheckins, incoming.goalCheckins);
    out.designerPlan = { ...out.designerPlan, weekOne: union(out.designerPlan?.weekOne, incoming.designerPlan?.weekOne) };
    for (const [field, valueIn] of Object.entries(incoming.profile || {})) {
      if (Array.isArray(valueIn)) out.profile[field] = union(out.profile[field], valueIn);
      else if (!out.profile[field] && valueIn) out.profile[field] = valueIn;
    }
    if (!out.focusGoalId) out.focusGoalId = incoming.focusGoalId || '';
    return out;
  }
  async function applyRestore(how) {
    if (!restoreDraft || restoreDraft.stage !== 'choose' || sampleMode) return;
    const incoming = normalizeState(restoreDraft.data);
    try {
      for (const [key, dataUrl] of Object.entries(restoreDraft.assets)) {
        if (how === 'merge' && await hasAsset(key)) continue;
        await storeAsset(key, await (await fetch(dataUrl)).blob());
      }
    } catch { showToast('Some photos could not be restored. Your entries were not changed.'); return; }
    const spotify = state.spotify;
    state = how === 'replace' ? { ...incoming, spotify } : normalizeState(mergeStates(state, incoming));
    state.activeTab = 'profile'; state.selectedDate = today;
    stampCache.clear(); stampChanges(true);
    restoreDraft = null; save(); render();
    showToast(how === 'replace' ? 'Backup restored. This device now matches it.' : 'Backup merged with this device.');
  }

  /* ---------- Account and sync (Supabase) ----------
     Entries live on this device as before. When signed in, the device and the account are combined:
     the newer edit of each entry wins, removals carry over, and photos are copied both ways. */
  const OWNER_KEY = 'full-of-life-account-owner';
  const LAST_SYNC_KEY = 'full-of-life-last-sync';
  const cloudConfig = window.FULL_OF_LIFE_CLOUD || {};
  const cloudConfigured = Boolean(cloudConfig.url && cloudConfig.anonKey);
  const cloud = !sampleMode && cloudConfigured && window.supabase?.createClient
    ? window.supabase.createClient(cloudConfig.url, cloudConfig.anonKey, { auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true, flowType: 'implicit', storageKey: 'full-of-life-auth' } })
    : null;
  let cloudUser = null;
  let accountDraft = { stage: 'email', email: '' };
  let accountBusy = false;
  let syncStatus = 'idle';
  let syncRunning = false;
  let syncAgain = false;
  let syncTimer = null;
  let applyingSync = false;
  let renderWhenIdle = false;

  function lastSyncTime() { try { return Number(localStorage.getItem(LAST_SYNC_KEY)) || 0; } catch { return 0; } }
  function cloudCopy(source) {
    const copy = structuredClone(source);
    delete copy.activeTab; delete copy.selectedDate; delete copy.spotify;
    return copy;
  }
  const comparable = source => JSON.stringify(cloudCopy(source));
  function mergeForSync(local, remote) {
    const out = mergeStates(local, remote);
    const deleted = { ...(local.syncMeta?.deleted || {}) };
    for (const [key, time] of Object.entries(remote.syncMeta?.deleted || {})) if (!deleted[key] || time > deleted[key]) deleted[key] = time;
    const gone = (key, record) => Boolean(deleted[key]) && deleted[key] >= (record?.updatedAt || 0);
    for (const [date, day] of Object.entries(out.days)) if (gone(`day:${date}`, day)) delete out.days[date];
    for (const [date, entry] of Object.entries(out.goalDailyCheckins)) if (gone(`checkin:${date}`, entry)) delete out.goalDailyCheckins[date];
    for (const list of STAMPED_LISTS) out[list] = (out[list] || []).filter(item => !gone(`${list}:${item?.id}`, item));
    const fields = {};
    for (const field of SYNC_FIELDS) {
      const mine = local.syncMeta?.fields?.[field] || 0; const theirs = remote.syncMeta?.fields?.[field] || 0;
      if (theirs > mine) out[field] = structuredClone(remote[field]);
      else if (mine > theirs) out[field] = structuredClone(local[field]);
      fields[field] = Math.max(mine, theirs);
    }
    out.syncMeta = { fields, deleted };
    return out;
  }
  function isTyping() {
    const active = document.activeElement;
    return Boolean(active && active.closest('#main-content') && /^(INPUT|TEXTAREA|SELECT)$/.test(active.tagName) && active.type !== 'checkbox' && active.type !== 'radio');
  }
  function renderSoon() { if (isTyping()) renderWhenIdle = true; else render(); }
  function renderAccountOnly() {
    const card = $('#account-card');
    if (card) { const holder = document.createElement('div'); holder.innerHTML = renderAccountCard(); card.replaceWith(holder.firstElementChild); }
  }
  function scheduleSync(delay = 4000) {
    if (!cloud || !cloudUser || applyingSync) return;
    clearTimeout(syncTimer); syncTimer = setTimeout(() => syncNow(), delay);
  }
  function applyIncoming(next) {
    applyingSync = true;
    state = next;
    stampCache.clear(); stampChanges(true);
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); } catch { /* storage full: keep in memory */ }
    applyingSync = false;
  }
  async function syncNow() {
    if (!cloud || !cloudUser) return;
    if (syncRunning) { syncAgain = true; return; }
    if (!navigator.onLine) { syncStatus = 'offline'; renderAccountOnly(); return; }
    syncRunning = true; syncStatus = 'syncing'; renderAccountOnly();
    const user = cloudUser;
    try {
      const { data: row, error } = await cloud.from('journals').select('data').eq('user_id', user.id).maybeSingle();
      if (error) throw error;
      let owner = ''; try { owner = localStorage.getItem(OWNER_KEY) || ''; } catch { /* ignore */ }
      const remote = row?.data ? normalizeState(row.data) : null;
      let next;
      if (owner && owner !== user.id) {
        // This device was last used by another account: show only this account's entries.
        next = remote ? remote : normalizeState(null);
        await clearDevicePhotos();
      } else next = remote ? normalizeState(mergeForSync(state, remote)) : state;
      next.activeTab = state.activeTab; next.selectedDate = state.selectedDate; next.spotify = state.spotify;
      try { localStorage.setItem(OWNER_KEY, user.id); } catch { /* ignore */ }
      const localChanged = next !== state && comparable(next) !== comparable(state);
      if (localChanged) { applyIncoming(next); renderSoon(); }
      if (!remote || comparable(state) !== comparable(remote)) {
        const { error: pushError } = await cloud.from('journals').upsert({ user_id: user.id, data: cloudCopy(state), updated_at: new Date().toISOString() });
        if (pushError) throw pushError;
      }
      await syncPhotos(user.id);
      try { localStorage.setItem(LAST_SYNC_KEY, String(Date.now())); } catch { /* ignore */ }
      syncStatus = 'idle';
    } catch (error) {
      console.warn('Sync failed', error);
      syncStatus = navigator.onLine ? 'error' : 'offline';
    }
    syncRunning = false; renderAccountOnly();
    if (syncAgain) { syncAgain = false; scheduleSync(500); }
  }
  async function shrinkPhoto(blob) {
    try {
      if (!blob?.type?.startsWith('image/') || blob.type === 'image/svg+xml' || blob.size < 500000) return blob;
      const bitmap = await createImageBitmap(blob);
      const scale = Math.min(1, 1600 / Math.max(bitmap.width, bitmap.height));
      const canvas = document.createElement('canvas'); canvas.width = Math.round(bitmap.width * scale); canvas.height = Math.round(bitmap.height * scale);
      canvas.getContext('2d').drawImage(bitmap, 0, 0, canvas.width, canvas.height);
      const smaller = await new Promise(resolve => canvas.toBlob(resolve, 'image/jpeg', 0.85));
      return smaller && smaller.size < blob.size ? smaller : blob;
    } catch { return blob; }
  }
  async function syncPhotos(userId) {
    const doneKey = `full-of-life-photos-synced-${userId}`;
    let done; try { done = new Set(JSON.parse(localStorage.getItem(doneKey) || '[]')); } catch { done = new Set(); }
    const bucket = cloud.storage.from('photos');
    let gotNew = false;
    for (const key of referencedAssetIds(state)) {
      if (done.has(key)) continue;
      const path = `${userId}/${key}`;
      const local = await readAssetBlob(key).catch(() => null);
      if (local) {
        const upload = await shrinkPhoto(local);
        const { error } = await bucket.upload(path, upload, { upsert: true, contentType: upload.type || 'image/jpeg' });
        if (!error) done.add(key);
      } else {
        const { data, error } = await bucket.download(path);
        if (!error && data) { await storeAsset(key, data); done.add(key); gotNew = true; }
      }
    }
    try { localStorage.setItem(doneKey, JSON.stringify([...done])); } catch { /* ignore */ }
    if (gotNew && !isTyping()) hydrateImages();
  }
  async function clearDevicePhotos() {
    assetUrls.forEach(url => { if (url.startsWith('blob:')) URL.revokeObjectURL(url); }); assetUrls.clear();
    try {
      const db = await assetDb();
      await new Promise(resolve => { const tx = db.transaction(ASSET_STORE, 'readwrite'); tx.objectStore(ASSET_STORE).clear(); tx.oncomplete = () => { db.close(); resolve(); }; tx.onerror = () => { db.close(); resolve(); }; });
    } catch { /* ignore */ }
  }
  async function sendSignInCode(email) {
    if (!cloud || accountBusy) return;
    if (!/^\S+@\S+\.\S+$/.test(email)) { showToast('Please check your email address.'); return; }
    accountBusy = true; renderAccountOnly();
    const { error } = await cloud.auth.signInWithOtp({ email, options: { shouldCreateUser: true, emailRedirectTo: `${location.origin}${location.pathname}` } });
    accountBusy = false;
    if (error) {
      const wait = /rate|seconds|many/i.test(error.message || '');
      showToast(wait ? 'Too many codes for now. Please wait a little and try again.' : 'The code could not be sent. Check your connection and try again.');
      renderAccountOnly(); return;
    }
    accountDraft = { stage: 'code', email }; renderAccountOnly();
    $('#account-code')?.focus();
    showToast('Code sent. Check your email (and the spam folder).');
  }
  async function verifySignInCode(code) {
    if (!cloud || accountBusy) return;
    const token = code.replace(/\s/g, '');
    if (!/^\d{6,10}$/.test(token)) { showToast('Type the number from the email.'); return; }
    accountBusy = true; renderAccountOnly();
    const { data, error } = await cloud.auth.verifyOtp({ email: accountDraft.email, token, type: 'email' });
    accountBusy = false;
    if (error || !data?.user) { showToast('That code did not work. It may be old; ask for a new one.'); renderAccountOnly(); return; }
    cloudUser = data.user; accountDraft = { stage: 'email', email: '' };
    showToast('Signed in. Bringing your entries together…');
    renderAccountOnly(); syncNow();
  }
  async function signOut(clearDevice) {
    if (!cloud) return;
    accountBusy = true; renderAccountOnly();
    clearTimeout(syncTimer);
    await syncNow();
    await cloud.auth.signOut().catch(() => {});
    cloudUser = null; accountBusy = false; accountDraft = { stage: 'email', email: '' };
    if (clearDevice) {
      await clearDevicePhotos();
      try { localStorage.removeItem(STORAGE_KEY); localStorage.removeItem(OWNER_KEY); localStorage.removeItem(LAST_SYNC_KEY); } catch { /* ignore */ }
      location.reload(); return;
    }
    render(); showToast('Signed out. Your entries stay on this device.');
  }
  function renderAccountCard() {
    const head = '<p class="section-label">Use it on every device</p><h2>Your account</h2>';
    if (sampleMode) return `<section class="card card-lime" id="account-card" style="margin-bottom:18px">${head}<p class="quiet-copy">Switch off sample mode to sign in and sync your real entries.</p></section>`;
    if (!cloud) return `<section class="card card-lime" id="account-card" style="margin-bottom:18px">${head}<p class="quiet-copy">Accounts are not switched on for this website yet. Your entries are saved on this device.</p></section>`;
    if (cloudUser) {
      const last = lastSyncTime();
      const status = syncStatus === 'syncing' ? 'Syncing now…'
        : syncStatus === 'offline' ? 'You are offline. Changes will sync when you are back online.'
        : syncStatus === 'error' ? 'The last sync did not finish. It will try again soon.'
        : last ? `Synced ${new Intl.DateTimeFormat('en', { dateStyle: 'medium', timeStyle: 'short' }).format(new Date(last))}` : 'Not synced yet.';
      if (accountDraft.stage === 'confirm-clear') return `<section class="card card-lime" id="account-card" style="margin-bottom:18px">${head}<p class="quiet-copy">Sign out and remove your entries and photos from this device? They stay safe in your account, so you can sign in again any time.</p><div class="button-row" style="margin-top:12px"><button type="button" class="button button-small" data-action="account-sign-out-clear"${accountBusy ? ' disabled' : ''}>Yes, sign out and remove</button><button type="button" class="button-quiet button-small" data-action="account-cancel">Cancel</button></div></section>`;
      return `<section class="card card-lime" id="account-card" style="margin-bottom:18px">${head}<div class="spotify-status"><span class="spotify-status-dot is-connected"></span><strong>Signed in as ${esc(cloudUser.email || 'you')}</strong></div><p class="field-hint" style="margin-top:8px">${esc(status)}</p><p class="quiet-copy" style="margin-top:10px">Your entries and photos sync on every device where you sign in. Only you can see them.</p><div class="button-row" style="margin-top:12px"><button type="button" class="button-secondary button-small" data-action="account-sync"${syncStatus === 'syncing' ? ' disabled' : ''}>Sync now</button><button type="button" class="button-quiet button-small" data-action="account-sign-out"${accountBusy ? ' disabled' : ''}>Sign out</button></div><button type="button" class="text-link" style="margin-top:10px" data-action="account-confirm-clear">Sign out and remove my entries from this device</button></section>`;
    }
    if (accountDraft.stage === 'code') return `<section class="card card-lime" id="account-card" style="margin-bottom:18px">${head}<p class="quiet-copy">We sent an email to <strong>${esc(accountDraft.email)}</strong>. Type the code from it here, or open its sign-in link on this device.</p><form class="field" data-form="account-code" style="margin-top:12px"><label for="account-code">Code from the email</label><input id="account-code" name="code" inputmode="numeric" autocomplete="one-time-code" maxlength="12" required><div class="button-row"><button class="button button-small" type="submit"${accountBusy ? ' disabled' : ''}>${accountBusy ? 'Checking…' : 'Sign in'}</button><button type="button" class="button-quiet button-small" data-action="account-resend"${accountBusy ? ' disabled' : ''}>Send a new code</button><button type="button" class="button-quiet button-small" data-action="account-cancel">Use another email</button></div></form></section>`;
    return `<section class="card card-lime" id="account-card" style="margin-bottom:18px">${head}<p class="quiet-copy">Sign in to see your entries on your phone and laptop. No password: we email you a code. Entries already on this device are added to your account.</p><form class="field" data-form="account-email" style="margin-top:12px"><label for="account-email">Email</label><input id="account-email" name="email" type="email" autocomplete="email" value="${esc(accountDraft.email)}" required><button class="button button-small" type="submit"${accountBusy ? ' disabled' : ''}>${accountBusy ? 'Sending…' : 'Email me a code'}</button></form></section>`;
  }
  function initAccount() {
    if (!cloud) return;
    cloud.auth.getSession().then(({ data }) => {
      if (data?.session && location.hash.includes('access_token')) history.replaceState({}, document.title, location.pathname);
      const user = data?.session?.user || null;
      if (user && user.id === cloudUser?.id) return;
      cloudUser = user;
      if (cloudUser) syncNow(); else if (state.activeTab === 'profile') renderAccountOnly();
    }).catch(() => {});
    cloud.auth.onAuthStateChange((event, session) => {
      const next = session?.user || null;
      if ((next?.id || '') === (cloudUser?.id || '')) return;
      cloudUser = next;
      if (next && event === 'SIGNED_IN') { accountDraft = { stage: 'email', email: '' }; showToast('Signed in. Bringing your entries together…'); syncNow(); }
      if (state.activeTab === 'profile') renderAccountOnly();
    });
    document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') scheduleSync(300); else if (syncTimer) { clearTimeout(syncTimer); syncNow(); } });
    window.addEventListener('online', () => scheduleSync(300));
    window.addEventListener('offline', () => { syncStatus = 'offline'; renderAccountOnly(); });
    document.addEventListener('focusout', () => setTimeout(() => { if (renderWhenIdle && !isTyping()) { renderWhenIdle = false; render(); } }, 0));
  }

  function assetDb() {
    return new Promise((resolve, reject) => {
      const request = indexedDB.open(ASSET_DB, 1);
      request.onupgradeneeded = () => request.result.createObjectStore(ASSET_STORE);
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
  }
  async function putAsset(file) {
    const db = await assetDb();
    return new Promise((resolve, reject) => {
      const key = id(); const tx = db.transaction(ASSET_STORE, 'readwrite');
      tx.objectStore(ASSET_STORE).put(file, key);
      tx.oncomplete = () => { db.close(); resolve(key); };
      tx.onerror = () => { db.close(); reject(tx.error); };
    });
  }
  async function getAsset(key) {
    if (!key) return null;
    if (assetUrls.has(key)) return assetUrls.get(key);
    if (SAMPLE_SCENES[key]) { const url = samplePhotoUrl(key); assetUrls.set(key, url); return url; }
    const db = await assetDb();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(ASSET_STORE, 'readonly'); const request = tx.objectStore(ASSET_STORE).get(key);
      request.onsuccess = () => {
        db.close();
        if (!request.result) return resolve(null);
        const url = URL.createObjectURL(request.result); assetUrls.set(key, url); resolve(url);
      };
      request.onerror = () => { db.close(); reject(request.error); };
    });
  }
  async function hydrateImages() {
    const images = $$('[data-asset]');
    await Promise.all(images.map(async image => {
      try { const url = await getAsset(image.dataset.asset); if (url) image.src = url; }
      catch { image.alt = 'Saved photo could not be opened on this device'; }
    }));
    // The photo in the top corner is not part of the page, so load it here too.
    if (state.profile.photoId) await getAsset(state.profile.photoId).catch(() => null);
    updateAvatar();
    const avatar = $('#profile-avatar');
    if (avatar && state.profile.photoId && assetUrls.has(state.profile.photoId)) avatar.innerHTML = `<img alt="" src="${assetUrls.get(state.profile.photoId)}">`;
  }
  function updateDay(mutator, date = state.selectedDate) { const day = getDay(date); mutator(day); save(); }
  function updateProfile(field, value) { state.profile[field] = value; save(); }
  function onNavigation(event) {
    const tabButton = event.target.closest('[data-tab]');
    if (tabButton) { navigate(tabButton.dataset.tab); return; }
    const tabLink = event.target.closest('[data-tab-link]');
    if (tabLink) { event.preventDefault(); navigate(tabLink.dataset.tabLink); return; }
    const profileButton = event.target.closest('[data-action="open-profile"]');
    if (profileButton) { navigate('profile', { keepDate: true }); return; }
    const actionButton = event.target.closest('[data-action]');
    if (!actionButton) return;
    handleAction(actionButton);
  }
  function handleAction(button) {
    const action = button.dataset.action;
    const day = () => getDay();
    if (handleGoalAction(action, button)) return;
    switch (action) {
      case 'choose-kind': {
        const record = day(); record.kind = button.dataset.kind;
        if (!['work','both'].includes(record.kind)) { record.shift = ''; record.shiftStart = ''; record.shiftEnd = ''; }
        save(); render(); break;
      }
      case 'change-kind': day().kind = ''; save(); render(); break;
      case 'choose-shift': updateDay(record => { record.shift = button.dataset.shift; if (button.dataset.shift !== 'custom') { record.shiftStart = ''; record.shiftEnd = ''; } }); render(); break;
      case 'choose-feeling': updateDay(record => { record.feeling = button.dataset.feeling; }); render(); break;
      case 'choose-energy': updateDay(record => { record.energy = button.dataset.energy; }); render(); break;
      case 'choose-movement': updateDay(record => { record.movement = record.movement || []; record.movement = record.movement.includes(button.dataset.movement) ? record.movement.filter(value => value !== button.dataset.movement) : [...record.movement, button.dataset.movement]; }); render(); break;
      case 'choose-me-time': updateDay(record => { record.meTime = record.meTime || []; record.meTime = record.meTime.includes(button.dataset.meTime) ? record.meTime.filter(value => value !== button.dataset.meTime) : [...record.meTime, button.dataset.meTime]; }); render(); break;
      case 'remove-custom-option': {
        const movement = button.dataset.optionKind === 'movement'; const field = movement ? 'movementOptions' : 'meTimeOptions'; const dayField = movement ? 'movement' : 'meTime';
        state.profile[field] = (state.profile[field] || []).filter(value => value !== button.dataset.option);
        for (const record of Object.values(state.days)) record[dayField] = Array.isArray(record[dayField]) ? record[dayField].filter(value => value !== button.dataset.option) : [];
        save(); render(); break;
      }
      case 'workout-type': workoutDraftType = WORKOUT_TEMPLATES[button.dataset.type] ? button.dataset.type : 'posterior'; render(); break;
      case 'remove-workout': state.workoutSessions = (state.workoutSessions || []).filter(item => item.id !== button.dataset.id); save(); render(); break;
      case 'set-status': {
        const listName = button.dataset.list; const item = day()[listName]?.find(row => row.id === button.dataset.id);
        if (item) { item.status = button.dataset.status; save(); render(); } break;
      }
      case 'edit-item': window.editingItem = { id: button.dataset.id, list: button.dataset.list }; render(); break;
      case 'remove-item': { const list = button.dataset.list; const itemId = button.dataset.id; updateDay(record => { record[list] = record[list].filter(item => item.id !== itemId); }); render(); break; }
      case 'calendar-move': {
        const [year,month] = calendarMonth.split('-').map(Number); const date = new Date(year,month-1 + Number(button.dataset.step),1);
        calendarMonth = `${date.getFullYear()}-${String(date.getMonth()+1).padStart(2,'0')}`; render(); break;
      }
      case 'calendar-today': calendarMonth = today.slice(0,7); state.selectedDate = today; save(); render(); break;
      case 'select-date': state.selectedDate = button.dataset.date; calendarMonth = button.dataset.date.slice(0,7); save(); render(); break;
      case 'period-mark': {
        const key = state.selectedDate; const marks = state.periods[key] || [];
        state.periods[key] = marks.includes(button.dataset.period) ? marks.filter(item => item !== button.dataset.period) : [...marks, button.dataset.period];
        if (!state.periods[key].length) delete state.periods[key]; save(); render(); break;
      }
      case 'period-clear': delete state.periods[state.selectedDate]; save(); render(); break;
      case 'open-day-from-calendar': navigate('today', { keepDate: true }); break;
      case 'open-calendar': navigate('calendar', { keepDate: true }); break;
      case 'open-journal': navigate('journal', { keepDate: true }); break;
      case 'journal-date': state.selectedDate = button.dataset.date; save(); render(); break;
      case 'insert-journal-prompt': {
        const field = $('#journal-text'); const prompt = JOURNAL_PROMPTS[Number(button.dataset.index)];
        const prefix = field.value && !field.value.endsWith('\n') ? '\n\n' : '';
        field.value += `${prefix}${prompt}\n`;
        updateDay(record => { record.journal = field.value; });
        field.focus(); break;
      }
      case 'photo-picker': {
        uploadContext = button.dataset.context; uploadCapture = button.dataset.capture === '1';
        const input = $('#upload-input'); input.value = ''; input.multiple = uploadContext === 'journal';
        if (uploadCapture) input.setAttribute('capture','environment'); else input.removeAttribute('capture');
        input.click(); break;
      }
      case 'remove-photo': {
        if (button.dataset.context === 'profile') state.profile.photoId = null;
        else if (button.dataset.context === 'journal') updateDay(record => { record.photos = record.photos.filter(key => key !== button.dataset.id); });
        else if (button.dataset.context === 'memory-draft') memoryDraftPhotoId = null;
        save(); render(); break;
      }
      case 'remove-song': updateDay(record => { record.songs = record.songs.filter(song => song.id !== button.dataset.id); }); render(); break;
      case 'spotify-add-track': {
        const track = spotifyResults[Number(button.dataset.index)]; if (!track) break;
        updateDay(record => { if (!record.songs.some(song => song.id === track.id)) record.songs.push(track); });
        showToast('Song saved to this date.'); render(); break;
      }
      case 'explore-page': explorePage = button.dataset.page; render(); if (explorePage === 'listening' && !sampleMode) loadRecentTracks(); break;
      case 'refresh-recent-music': loadRecentTracks(); break;
      case 'hobby-category': hobbyCategory = HOBBY_CATEGORIES.includes(button.dataset.category) ? button.dataset.category : 'All'; render(); break;
      case 'save-hobby': {
        const hobbyId = button.dataset.hobbyId;
        state.savedHobbies = state.savedHobbies.includes(hobbyId) ? state.savedHobbies.filter(value => value !== hobbyId) : [...state.savedHobbies, hobbyId];
        save(); render(); break;
      }
      case 'try-hobby': hobbyReflectionFor = button.dataset.hobbyId; render(); $('#hobby-reflection')?.scrollIntoView({ behavior: 'smooth', block: 'center' }); $('#hobby-note')?.focus({ preventScroll: true }); break;
      case 'recap-mode': recapMode = button.dataset.mode; render(); break;
      case 'start-goal-checkin': goalCheckinOpen = true; render(); $('#weekly-checkin')?.scrollIntoView({ behavior: 'smooth', block: 'center' }); break;
      case 'close-goal-checkin': goalCheckinOpen = false; render(); break;
      case 'remove-hobby-try': state.hobbyTries = state.hobbyTries.filter(entry => entry.id !== button.dataset.id); save(); render(); break;
      case 'remove-goal': state.goals = state.goals.filter(goal => goal.id !== button.dataset.id); save(); render(); break;
      case 'remove-step': state.designerSteps = state.designerSteps.filter(step => step.id !== button.dataset.id); save(); render(); break;
      case 'another-discovery': currentDiscoveryPrompt = (currentDiscoveryPrompt + 1) % DISCOVERY_PROMPTS.length; render(); break;
      case 'select-discovery-prompt': currentDiscoveryPrompt = Number(button.dataset.index); render(); break;
      case 'move-answer-to-memory': {
        const answer = state.savedAnswers.find(item => item.id === button.dataset.id); if (!answer) break;
        state.memories.unshift({ id: id(), date: answer.date, note: `${answer.prompt}\n\n${answer.answer}`, caption: '', photoId: null });
        state.savedAnswers = state.savedAnswers.filter(item => item.id !== answer.id); save(); render(); break;
      }
      case 'delete-answer': state.savedAnswers = state.savedAnswers.filter(item => item.id !== button.dataset.id); save(); render(); break;
      case 'remove-reflection': state.reflections = state.reflections.filter(item => item.id !== button.dataset.id); save(); render(); break;
      case 'remove-memory': state.memories = state.memories.filter(item => item.id !== button.dataset.id); save(); render(); break;
      case 'open-install-help': $('#install-help')?.classList.toggle('hidden'); break;
      case 'install-app': installApp(); break;
      case 'sample-on': setSampleMode(true); break;
      case 'sample-off': setSampleMode(false); break;
      case 'sample-reset': try { localStorage.setItem(SAMPLE_STORAGE_KEY, JSON.stringify(buildSampleState())); } catch { /* storage full */ } location.reload(); break;
      case 'backup-reminder-later': try { localStorage.setItem(BACKUP_SNOOZE_KEY, today); } catch { /* ignore */ } render(); break;
      case 'backup-open': navigate('profile', { keepDate: true }); $('#backup-card')?.scrollIntoView({ behavior: 'smooth', block: 'start' }); break;
      case 'restore-choose': { const input = $('#restore-input'); if (input) { input.value = ''; input.click(); } break; }
      case 'restore-cancel': restoreDraft = null; render(); break;
      case 'account-sync': syncNow(); break;
      case 'account-sign-out': signOut(false); break;
      case 'account-confirm-clear': accountDraft = { stage: 'confirm-clear', email: '' }; renderAccountOnly(); break;
      case 'account-sign-out-clear': signOut(true); break;
      case 'account-cancel': accountDraft = { stage: 'email', email: accountDraft.stage === 'code' ? '' : accountDraft.email }; renderAccountOnly(); break;
      case 'account-resend': sendSignInCode(accountDraft.email); break;
      case 'save-spotify-client': {
        const field = $('#spotify-client-id'); if (field) updateProfile('spotifyClientId', field.value.trim()); showToast('Spotify details saved on this device.'); render(); break;
      }
      case 'spotify-connect': beginSpotifyAuth(); break;
      case 'spotify-disconnect': state.spotify = { token: '', expiresAt: 0, refreshToken: '' }; recentlyPlayed = []; recentMusicStatus = 'idle'; save(); render(); showToast('Spotify disconnected in this browser.'); break;
      default: break;
    }
  }
  async function onSubmit(event) {
    const form = event.target.closest('form[data-form]'); if (!form) return;
    event.preventDefault();
    const formType = form.dataset.form; const data = new FormData(form); const value = name => String(data.get(name) || '').trim();
    if (handleGoalForm(formType, value, event.submitter)) return;
    if (formType === 'backup-download') { await downloadBackup(data.get('photos') === 'on', String(data.get('password') || ''), String(data.get('password2') || '')); return; }
    if (formType === 'restore-password') { await openBackupWithPassword(String(data.get('password') || '')); return; }
    if (formType === 'account-email') { await sendSignInCode(value('email').toLowerCase()); return; }
    if (formType === 'account-code') { await verifySignInCode(value('code')); return; }
    if (formType === 'restore-apply') { await applyRestore(value('how') === 'replace' ? 'replace' : 'merge'); return; }
    switch (formType) {
      case 'custom-feeling': if (value('feeling')) { updateDay(record => { record.feeling = value('feeling'); }); render(); showToast('Feeling saved.'); } break;
      case 'custom-energy': if (value('energy')) { updateDay(record => { record.energy = value('energy'); }); render(); showToast('Energy saved.'); } break;
      case 'custom-shift': updateDay(record => { record.shift = 'custom'; record.shiftStart = value('start'); record.shiftEnd = value('end'); }); render(); showToast('Shift saved for this date.'); break;
      case 'custom-movement': {
        const option = value('movement'); if (!option) break;
        if (!state.profile.movementOptions.includes(option)) state.profile.movementOptions.push(option);
        updateDay(record => { record.movement = record.movement || []; if (!record.movement.includes(option)) record.movement.push(option); });
        render(); showToast('Movement option saved for future days.'); break;
      }
      case 'custom-me-time': {
        const option = value('meTimeCustom'); if (!option) break;
        if (!state.profile.meTimeOptions.includes(option)) state.profile.meTimeOptions.push(option);
        updateDay(record => { record.meTime = record.meTime || []; if (!record.meTime.includes(option)) record.meTime.push(option); });
        render(); showToast('Me time option saved for future days.'); break;
      }
      case 'workout-log': {
        const templateKey = value('workoutType'); const template = WORKOUT_TEMPLATES[templateKey]; if (!template) break;
        const exercises = template.exercises.map(([,category], index) => ({
          category, name: value(`exercise-${index}`), sets: value(`sets-${index}`), reps: value(`reps-${index}`), load: value(`load-${index}`), rest: value(`rest-${index}`)
        })).filter(item => item.name);
        state.workoutSessions.push({ id: id(), date: value('date') || today, type: templateKey, title: template.title, duration: value('duration'), feeling: value('feeling'), exercises });
        save(); render(); showToast('Workout session saved on this device.'); break;
      }
      case 'hobby-reflection': {
        const hobbyId = value('hobbyId'); const idea = HOBBY_IDEAS.find(item => item.id === hobbyId); if (!idea) break;
        state.hobbyTries.unshift({ id: id(), hobbyId, title: idea.title, date: today, note: value('note') });
        save(); hobbyReflectionFor = ''; render(); showToast('Your hobby note is saved on this device.'); break;
      }
      case 'add-item': {
        const title = value('title'); if (!title) break;
        const list = value('list') === 'tasks' ? 'tasks' : 'activities';
        updateDay(record => { record[list].push({ id: id(), title, status: 'pending', custom: true }); }); render(); showToast(list === 'tasks' ? 'Task added.' : 'Activity added.'); break;
      }
      case 'edit-item': {
        const list = value('list'); updateDay(record => { const item = record[list]?.find(row => row.id === value('id')); if (item) item.title = value('title'); });
        window.editingItem = null; render(); break;
      }
      case 'add-goal': {
        const title = value('title'); if (!title) break;
        state.goals.push({ id: id(), title, nextStep: '', updates: [] }); save(); render(); showToast('Goal saved.'); break;
      }
      case 'goal-next-step': {
        const goal = state.goals.find(item => item.id === value('id')); if (goal) goal.nextStep = value('nextStep'); save(); render(); showToast('Next step saved.'); break;
      }
      case 'goal-update': {
        const goal = state.goals.find(item => item.id === value('id')); if (goal && value('note')) goal.updates.push({ id: id(), date: today, note: value('note') });
        save(); render(); showToast('Update saved.'); break;
      }
      case 'goal-weekly-checkin': {
        const goal = state.goals.find(item => item.id === value('goalId'));
        if (goal && value('note')) { goal.updates.push({ id: id(), date: today, note: value('note') }); state.goalCheckins.push(goalWeekKey()); }
        save(); goalCheckinOpen = false; render(); showToast('Your check-in was saved.'); break;
      }
      case 'add-step': {
        const title = value('title'); if (!title) break;
        state.designerSteps.push({ id: id(), title, status: 'not-started', lesson: '', practice: '', ideas: '', reflection: '' }); save(); render(); showToast('Step added.'); break;
      }
      case 'discovery-answer': {
        const answer = value('answer'); if (!answer) { showToast('Write an answer first, or leave it unsaved.'); break; }
        discoveryDrafts[currentDiscoveryPrompt] = answer;
        state.savedAnswers.unshift({ id: id(), date: today, prompt: DISCOVERY_PROMPTS[currentDiscoveryPrompt], answer });
        delete discoveryDrafts[currentDiscoveryPrompt]; save(); render(); showToast('Answer saved.'); break;
      }
      case 'add-memory': {
        const note = value('note'); const caption = value('caption');
        if (!note && !memoryDraftPhotoId) { showToast('Add a note or choose a photo first.'); break; }
        if (memoryDraftPhotoId && !caption) { showToast('Add a caption for this photo before saving it.'); break; }
        state.memories.unshift({ id: id(), date: today, note, caption, photoId: memoryDraftPhotoId });
        memoryDraftPhotoId = null; save(); render(); showToast('Memory added to your jar.'); break;
      }
      case 'spotify-search': if (sampleMode) { showToast('Song search is off in sample mode.'); break; } await searchSpotify(value('query')); break;
      default: break;
    }
  }
  async function onUpload(event) {
    const files = [...(event.target.files || [])]; if (!files.length || !uploadContext) return;
    try {
      if (uploadContext === 'profile') {
        const key = await putAsset(files[0]); state.profile.photoId = key; save(); render(); showToast('Profile photo saved on this device.');
      } else if (uploadContext === 'journal') {
        const keys = await Promise.all(files.map(putAsset)); updateDay(record => { record.photos.push(...keys); }); render(); showToast(`${keys.length} photo${keys.length === 1 ? '' : 's'} saved to this date.`);
      } else if (uploadContext === 'memory') {
        memoryDraftPhotoId = await putAsset(files[0]); render(); showToast('Photo ready for your memory. Add a caption if you like.');
      }
    } catch { showToast(location.protocol === 'file:' ? 'Open the website preview at http://127.0.0.1:4173/ to save your photo.' : 'The photo could not be saved. Check that browser storage is available, then try again.'); }
    uploadContext = null; uploadCapture = false; event.target.value = '';
  }
  function onInput(event) {
    const target = event.target;
    if (target.dataset.bind === 'journal') { updateDay(record => { record.journal = target.value; }); return; }
    if (target.dataset.stepField) {
      const step = state.designerSteps.find(item => item.id === target.dataset.id); if (step) { step[target.dataset.stepField] = target.value; save(); } return;
    }
    if (target.dataset.profileField) {
      updateProfile(target.dataset.profileField, target.value);
      if (target.dataset.profileField === 'spotifyClientId') { const connect = $('[data-action="spotify-connect"]'); if (connect) connect.disabled = !target.value.trim() || location.protocol === 'file:'; }
      return;
    }
    if (target.id === 'discovery-answer') { discoveryDrafts[currentDiscoveryPrompt] = target.value; return; }
  }
  function onChange(event) {
    const target = event.target;
    if (target.id === 'upload-input') { onUpload(event); return; }
    if (target.id === 'restore-input') { readBackupFile(target.files?.[0]); return; }
    if (target.dataset.sectionToggle) { state.profile.sections = { ...state.profile.sections, [target.dataset.sectionToggle]: target.checked }; save(); showToast(target.checked ? 'Section switched on.' : 'Section hidden. Your entries are kept.'); return; }
    if (target.dataset.milestone) { onMilestoneToggle(target); return; }
    if (target.dataset.designerCheck) {
      const current = new Set(state.designerPlan?.weekOne || []);
      if (target.checked) current.add(target.dataset.designerCheck); else current.delete(target.dataset.designerCheck);
      state.designerPlan = { ...(state.designerPlan || {}), weekOne: [...current] };
      save(); render(); showToast('Week 01 progress saved on this device.'); return;
    }
    if (target.dataset.stepStatus) {
      const step = state.designerSteps.find(item => item.id === target.dataset.stepStatus); if (step) { step.status = target.value; save(); showToast('Journey progress saved.'); } return;
    }
    if (target.dataset.profileField) {
      updateProfile(target.dataset.profileField, target.value);
      if (target.dataset.profileField === 'birthday') showToast('Birthday saved to Profile.');
    }
  }
  function initEvents() {
    document.addEventListener('click', onNavigation);
    document.addEventListener('submit', onSubmit);
    document.addEventListener('input', onInput);
    document.addEventListener('change', onChange);
  }

  function randomString(length = 64) {
    const alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-._~';
    const bytes = new Uint8Array(length); crypto.getRandomValues(bytes);
    return [...bytes].map(byte => alphabet[byte % alphabet.length]).join('');
  }
  function base64Url(bytes) {
    let binary = ''; bytes.forEach(byte => { binary += String.fromCharCode(byte); });
    return btoa(binary).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');
  }
  async function beginSpotifyAuth() {
    const clientId = state.profile.spotifyClientId.trim();
    if (!clientId) { showToast('Add your Spotify Client ID in Profile first.'); return; }
    if (location.protocol === 'file:') { showToast('Open Full of Life from http://127.0.0.1:4173/ before connecting Spotify.'); return; }
    if (!window.isSecureContext || !crypto.subtle) { showToast('Spotify sign-in needs a secure website address.'); return; }
    const verifier = randomString();
    const challengeBytes = new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(verifier)));
    const challenge = base64Url(challengeBytes); const requestState = randomString(32);
    const redirectUri = `${location.origin}${location.pathname}`;
    localStorage.setItem('full-of-life-spotify-pending', JSON.stringify({ verifier, state: requestState, clientId, redirectUri }));
    const url = new URL('https://accounts.spotify.com/authorize');
    url.search = new URLSearchParams({ response_type: 'code', client_id: clientId, redirect_uri: redirectUri, state: requestState, scope: 'user-read-recently-played', code_challenge_method: 'S256', code_challenge: challenge }).toString();
    location.assign(url.toString());
  }
  async function finishSpotifyAuth() {
    const query = new URLSearchParams(location.search); const code = query.get('code'); const returnedState = query.get('state'); const error = query.get('error');
    if (!code && !error) return;
    history.replaceState({}, document.title, location.pathname + location.hash);
    if (error) { localStorage.removeItem('full-of-life-spotify-pending'); showToast('Spotify connection was not completed.'); return; }
    let pending;
    try { pending = JSON.parse(localStorage.getItem('full-of-life-spotify-pending') || 'null'); } catch { pending = null; }
    if (!pending || pending.state !== returnedState) { showToast('Spotify sign-in could not be verified. Please try again.'); return; }
    try {
      const response = await fetch('https://accounts.spotify.com/api/token', { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body: new URLSearchParams({ client_id: pending.clientId, grant_type: 'authorization_code', code, redirect_uri: pending.redirectUri, code_verifier: pending.verifier }) });
      const token = await response.json();
      if (!response.ok) throw new Error(token.error_description || token.error || 'Token request failed');
      state.spotify = { token: token.access_token, expiresAt: Date.now() + token.expires_in * 1000, refreshToken: token.refresh_token || '' };
      save(); localStorage.removeItem('full-of-life-spotify-pending'); render(); showToast('Spotify is connected in this browser.');
    } catch (errorValue) { showToast(`Spotify could not connect: ${errorValue.message}`); }
  }
  async function spotifyAccessToken() {
    if (state.spotify.token && state.spotify.expiresAt > Date.now() + 30000) return state.spotify.token;
    if (!state.spotify.refreshToken || !state.profile.spotifyClientId) return '';
    try {
      const response = await fetch('https://accounts.spotify.com/api/token', { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body: new URLSearchParams({ grant_type: 'refresh_token', refresh_token: state.spotify.refreshToken, client_id: state.profile.spotifyClientId }) });
      const token = await response.json(); if (!response.ok) throw new Error(token.error || 'Refresh failed');
      state.spotify.token = token.access_token; state.spotify.expiresAt = Date.now() + token.expires_in * 1000;
      if (token.refresh_token) state.spotify.refreshToken = token.refresh_token; save(); return state.spotify.token;
    } catch { state.spotify = { token: '', expiresAt: 0, refreshToken: '' }; save(); return ''; }
  }
  async function searchSpotify(query) {
    const resultNode = $('#spotify-results'); if (!resultNode) return;
    resultNode.innerHTML = '<p class="field-hint">Searching Spotify…</p>';
    const token = await spotifyAccessToken();
    if (!token) { resultNode.innerHTML = '<p class="callout">Spotify is not connected. Reconnect from Profile to search.</p>'; return; }
    try {
      const url = new URL('https://api.spotify.com/v1/search'); url.search = new URLSearchParams({ q: query, type: 'track', limit: '8' }).toString();
      const response = await fetch(url, { headers: { Authorization: `Bearer ${token}` } });
      const payload = await response.json(); if (!response.ok) throw new Error(payload.error?.message || 'Spotify search failed');
      spotifyResults = (payload.tracks?.items || []).map(track => ({ id: track.id, name: track.name, artists: track.artists.map(artist => artist.name).join(', '), url: track.external_urls?.spotify || '', image: track.album?.images?.[2]?.url || track.album?.images?.[0]?.url || '' }));
      resultNode.innerHTML = spotifyResults.length ? `<div class="song-list">${spotifyResults.map((track,index) => `<div class="song-row">${track.image ? `<img class="album-thumb" src="${esc(track.image)}" alt="">` : '<span class="album-thumb"></span>'}<div class="song-details"><strong>${esc(track.name)}</strong><span>${esc(track.artists)}</span></div><button class="button-secondary button-small" type="button" data-action="spotify-add-track" data-index="${index}">Add</button></div>`).join('')}</div>` : '<p class="empty-state">No songs found for that search.</p>';
    } catch (errorValue) { resultNode.innerHTML = `<p class="callout">Spotify search could not load: ${esc(errorValue.message)}</p>`; }
  }
  async function loadRecentTracks() {
    if (recentMusicStatus === 'loading') return;
    recentMusicStatus = 'loading'; recentMusicError = ''; render();
    const token = await spotifyAccessToken();
    if (!token) {
      recentMusicStatus = 'error'; recentMusicError = 'Spotify is not connected in this browser. Open Profile to connect.'; render(); return;
    }
    try {
      const response = await fetch('https://api.spotify.com/v1/me/player/recently-played?limit=10', { headers: { Authorization: `Bearer ${token}` } });
      const payload = await response.json();
      if (!response.ok) throw new Error(response.status === 403 ? 'Spotify needs your approval to show recently played tracks. Reconnect from Profile and approve listening activity access.' : (payload.error?.message || 'Spotify could not load your recent plays.'));
      recentlyPlayed = payload.items || []; recentMusicStatus = 'loaded';
    } catch (errorValue) { recentMusicError = errorValue.message || 'Spotify could not load your recent plays.'; recentMusicStatus = 'error'; }
    render();
  }
  async function installApp() {
    if (!window.deferredInstallPrompt) { showToast('Use your browser menu to install this website.'); return; }
    window.deferredInstallPrompt.prompt();
    await window.deferredInstallPrompt.userChoice;
    window.deferredInstallPrompt = null; render();
  }
  function initPwa() {
    window.addEventListener('beforeinstallprompt', event => { event.preventDefault(); window.deferredInstallPrompt = event; if (state.activeTab === 'profile') render(); });
    if ('serviceWorker' in navigator && /^https?:$/.test(location.protocol)) navigator.serviceWorker.register('./sw.js').catch(() => {});
  }
  function init() {
    if (!state.selectedDate) state.selectedDate = today;
    initEvents(); initPwa(); render(); initAccount();
    finishSpotifyAuth();
  }

  init();
})();
