/* ============================================================
   INTEREST.MASTER — App Logic
   SI & CI Practice Platform for Indian Govt Exam Aspirants
   ============================================================ */

'use strict';

/* ── CONSTANTS ─────────────────────────────────────────────── */
const FIXED_PRINCIPALS = [8000, 10000, 12000, 15000, 16000, 20000, 25000];
const DECIMAL_RATES    = [2.5, 4.5, 5.5, 6.25, 6.75, 7.5, 8.5, 8.75, 9.25, 10.5, 11.5, 12.5];

const QUOTES = [
  "CONSISTENCY IS THE CHEAT CODE",
  "SSC CGL: ONE RANK, ONE LIFE",
  "BANK PO — CRACK THE CLOCK",
  "RRB NTPC IS WAITING FOR YOU",
  "EVERY QUESTION SOLVED IS A SEAT EARNED",
  "NO TRICKS. JUST DAILY REPS.",
  "SPEED + ACCURACY = SELECTION",
  "YOUR PARENTS DESERVE THAT GOVT JOB",
  "MAINS DON'T REWARD MEMORY. THEY REWARD MUSCLE.",
  "YOU CAN. AND YOU WILL.",
  "PRELIMS IS A STOPWATCH, NOT A TEXTBOOK",
  "CALC FAST. SLEEP PROUD.",
  "INTEREST CHAPTER FETCHES 5 MARKS — TAKE ALL OF THEM",
  "DROP THE CALCULATOR. EARN THE RANK."
];

const DIFFICULTY_META = {
  easy:    { label:'EASY',    tag:'Warm-up reps',         specs:['1–4% whole','2–3 yrs','Same every year','Fixed pool','Text input (CI: % gain)','Beginner']   },
  medium:  { label:'MEDIUM',  tag:'Banking tier',          specs:['5–14% whole','2–4 yrs','Different per yr','Fixed pool','Text input (CI: % gain)','Intermediate']},
  exam:    { label:'EXAM',    tag:'SSC / RRB level',       specs:['Decimals','2 yrs','Mixed decimals','Fixed pool','MCQ (4 options)','Advanced']   },
  extreme: { label:'EXTREME', tag:'IBPS PO / CGL killer',  specs:['Decimals','2 yrs','Mixed decimals','₹1k–50k random','MCQ (4 options)','Expert'] },
};

const LEADERBOARD_KEY = 'im_leaderboard_v1';

/* ── UTILITIES ─────────────────────────────────────────────── */
function r2(n) {
  return Math.round((n + Number.EPSILON) * 100) / 100;
}
function inFmt(n) {
  return n.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}
function inFmtWhole(n) {
  return n.toLocaleString('en-IN');
}
function rng(a, b) {
  return Math.floor(Math.random() * (b - a + 1)) + a;
}
function shuffle(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
function pickQuote() {
  return QUOTES[Math.floor(Math.random() * QUOTES.length)];
}
function loadBoard() {
  try { return JSON.parse(localStorage.getItem(LEADERBOARD_KEY)) || []; }
  catch { return []; }
}
function saveBoard(sessions) {
  try { localStorage.setItem(LEADERBOARD_KEY, JSON.stringify(sessions)); }
  catch { /* storage unavailable */ }
}

/* ── MATH ENGINE ───────────────────────────────────────────── */
function calcSI(P, rates) {
  const sumR = rates.reduce((a, b) => a + b, 0);
  return r2(P * sumR / 100);
}
function calcCI(P, rates) {
  let A = P;
  for (const r of rates) A = A * (1 + r / 100);
  return r2(A - P);
}
// CI % Rate: effective total rate = ((1 + r/100)^n - 1) * 100  e.g. 2% for 3yr → 6.12%
function calcCIRate(r, n) {
  return r2((Math.pow(1 + r / 100, n) - 1) * 100);
}

function generateOptions(answer) {
  const deltas = [0.005, 0.025, 0.055, 0.085];
  const wrongs = new Set();
  let attempts = 0;
  while (wrongs.size < 3 && attempts < 50) {
    attempts++;
    const idx   = wrongs.size % deltas.length;
    const sign  = Math.random() < 0.5 ? 1 : -1;
    const noise = (Math.random() * 0.015);
    const w     = r2(answer * (1 + sign * (deltas[idx] + noise)));
    if (w !== answer && w > 0) wrongs.add(w);
  }
  // fallback: ensure 3 unique wrongs
  let fallback = 1;
  while (wrongs.size < 3) {
    const w = r2(answer + fallback * 10);
    if (w !== answer) wrongs.add(w);
    fallback++;
  }
  return shuffle([answer, ...[...wrongs].slice(0, 3)]);
}

function generateQuestion(mode, diff) {
  // ── CIP mode: pure CI rate % drill, no principal ──────────
  if (mode === 'CIP') {
    const ratePool = diff === 'easy'
      ? [1,2,3,4,5]
      : diff === 'medium'
        ? [5,6,7,8,9,10,11,12,13,14]
        : DECIMAL_RATES;
    const r     = ratePool[rng(0, ratePool.length - 1)];
    const years = diff === 'easy' ? rng(2, 3) : rng(2, 4);
    const answer = calcCIRate(r, years);
    const isMCQ  = diff === 'exam' || diff === 'extreme';
    // MCQ distractors: small offsets around answer
    const options = isMCQ ? generateOptions(answer) : null;
    return { P: null, rates: [r], years, sameRate: true, answer, isMCQ, options, mode: 'CIP', diff, askPercent: false, isCIPRate: true, ciRate: r };
  }

  let P, rates, years, sameRate;

  if (diff === 'easy') {
    P      = FIXED_PRINCIPALS[rng(0, 6)];
    years  = rng(2, 3);
    const r = rng(1, 4);
    rates  = Array(years).fill(r);
    sameRate = true;
  } else if (diff === 'medium') {
    P     = FIXED_PRINCIPALS[rng(0, 6)];
    years = rng(2, 4);
    rates = Array(years).fill(0).map(() => rng(5, 14));
    sameRate = rates.every(r => r === rates[0]);
  } else if (diff === 'exam') {
    P     = FIXED_PRINCIPALS[rng(0, 6)];
    years = 2;
    rates = [DECIMAL_RATES[rng(0, 11)], DECIMAL_RATES[rng(0, 11)]];
    sameRate = rates[0] === rates[1];
  } else { // extreme
    const base = rng(2, 100) * 500;
    P     = Math.min(50000, Math.max(1000, base));
    years = 2;
    rates = [DECIMAL_RATES[rng(0, 11)], DECIMAL_RATES[rng(0, 11)]];
    sameRate = rates[0] === rates[1];
  }

  // CI Easy/Medium: ask for % gain on principal instead of rupee amount
  const askPercent = (mode === 'CI' && (diff === 'easy' || diff === 'medium'));

  let answer;
  if (mode === 'SI') {
    answer = calcSI(P, rates);
  } else {
    const ciRupees = calcCI(P, rates);
    answer = askPercent ? r2(ciRupees / P * 100) : ciRupees;
  }

  const isMCQ   = diff === 'exam' || diff === 'extreme';
  const options = isMCQ ? generateOptions(answer) : null;

  return { P, rates, years, sameRate, answer, isMCQ, options, mode, diff, askPercent };
}

function checkAnswer(question, val) {
  // % answers are small numbers — use tighter tolerance
  const tolerance = (question.askPercent || question.isCIPRate) ? 0.05 : 0.5;
  return Math.abs(parseFloat(val) - question.answer) <= tolerance;
}

/* ── STATE ─────────────────────────────────────────────────── */
const state = {
  screen:      'landing',
  mode:        'SI',
  diff:        'easy',
  count:       10,
  nickname:    '',
  questions:   [],
  qi:          0,
  score:       0,
  streak:      0,
  bestStreak:  0,
  perQTime:    [],
  qStart:      0,
  feedback:    null,
  inputVal:    '',
  selectedOpt: null,
  drillConfig: null,
  sessions:    loadBoard(),
  lbMode:      'all',
  lbDiff:      'all',
  currentQuote: pickQuote(),
};

function setState(patch) {
  Object.assign(state, patch);
  render();
}

/* ── DRILL ACTIONS ─────────────────────────────────────────── */
function startDrill() {
  const qs = Array.from({ length: state.count }, () => generateQuestion(state.mode, state.diff));
  setState({
    screen:      'practice',
    questions:   qs,
    qi:          0,
    score:       0,
    streak:      0,
    bestStreak:  0,
    perQTime:    [],
    feedback:    null,
    inputVal:    '',
    selectedOpt: null,
    qStart:      Date.now(),
    currentQuote: pickQuote(),
    drillConfig: {
      mode:     state.mode,   // 'SI' | 'CI' | 'CIP'
      diff:     state.diff,
      count:    state.count,
      nickname: state.nickname.trim() || 'Anonymous',
    },
  });
}

function submitAnswer() {
  const q   = state.questions[state.qi];
  const val = q.isMCQ ? state.selectedOpt : state.inputVal;
  if (val === null || val === '') return;

  const elapsed = Math.round((Date.now() - state.qStart) / 1000);
  const correct = q.isMCQ
    ? (parseFloat(val) === q.answer)
    : checkAnswer(q, val);

  const newStreak = correct ? state.streak + 1 : 0;
  const newBest   = Math.max(state.bestStreak, newStreak);

  // shake on wrong
  if (!correct) {
    const card = document.getElementById('qcard');
    if (card) { card.classList.remove('shake'); void card.offsetWidth; card.classList.add('shake'); }
  }

  setState({
    feedback:   { correct, answer: q.answer },
    streak:     newStreak,
    bestStreak: newBest,
    score:      correct ? state.score + 1 : state.score,
    perQTime:   [...state.perQTime, elapsed],
  });
}

function nextQ() {
  if (state.qi + 1 >= state.questions.length) {
    endDrill();
    return;
  }
  const card = document.getElementById('qcard');
  if (card) { card.classList.remove('slide-up'); void card.offsetWidth; card.classList.add('slide-up'); }
  setState({
    qi:           state.qi + 1,
    feedback:     null,
    inputVal:     '',
    selectedOpt:  null,
    qStart:       Date.now(),
    currentQuote: pickQuote(),
  });
}

function endDrill() {
  const { drillConfig, score, questions, perQTime, bestStreak } = state;
  const total  = questions.length;
  const avgT   = perQTime.length
    ? r2(perQTime.reduce((a, b) => a + b, 0) / perQTime.length)
    : 0;
  const acc    = r2(score / total * 100);
  const session = {
    id:         Date.now().toString(),
    nickname:   drillConfig.nickname,
    mode:       drillConfig.mode,
    difficulty: drillConfig.diff,
    total,
    correct:    score,
    accuracy:   acc,
    bestStreak,
    avgTime:    avgT,
    date:       new Date().toISOString(),
  };
  const sessions = [session, ...state.sessions].slice(0, 200);
  saveBoard(sessions);
  setState({ screen: 'summary', sessions });
}

/* ── RENDER HELPERS ────────────────────────────────────────── */
function rateDisplay(q) {
  return q.sameRate
    ? `${q.rates[0]}%`
    : q.rates.map((r, i) => `Y${i + 1}: ${r}%`).join(' · ');
}

function tickerHTML() {
  const doubled = [...QUOTES, ...QUOTES];
  return `<div class="ticker-wrap" data-testid="quote-ticker">
    <div class="ticker-inner">${doubled.map(t => `<span>★ ${t}</span>`).join('')}</div>
  </div>`;
}

/* ── SCREEN: LANDING ───────────────────────────────────────── */
function renderLanding() {
  return `
  <div class="bg-paper">
    <!-- Header -->
    <div class="header-bar">
      <div style="display:flex;align-items:center;gap:10px">
        <div style="width:32px;height:32px;background:var(--orange);display:flex;align-items:center;justify-content:center;border:2px solid var(--ink)">
          <svg width="18" height="18" fill="none" stroke="#fff" stroke-width="2.5" viewBox="0 0 24 24"><rect x="4" y="4" width="16" height="16" rx="0"/><line x1="8" y1="12" x2="16" y2="12"/><line x1="12" y1="8" x2="12" y2="16"/><line x1="8" y1="8" x2="8.01" y2="8"/></svg>
        </div>
        <span style="font-family:'Archivo Black',sans-serif;font-size:13px;letter-spacing:.12em;text-transform:uppercase">INTEREST.MASTER <span style="color:var(--orange)">/ SI · CI</span></span>
      </div>
      <button class="btn-secondary btn-sm" onclick="setState({screen:'leaderboard'})" data-testid="header-leaderboard-btn">&#127942; Leaderboard</button>
    </div>

    ${tickerHTML()}

    <!-- Hero -->
    <div class="container">
      <div class="hero-grid" style="display:grid;grid-template-columns:1fr 1fr;gap:40px;align-items:start;margin-bottom:64px">
        <div>
          <div style="display:inline-block;border:1.5px solid var(--orange);background:#fff7ed;padding:4px 12px;margin-bottom:16px">
            <span class="eyebrow" style="color:var(--orange)">FOR SSC · BANKING · RRB · UPSC</span>
          </div>
          <h1 style="font-size:clamp(40px,5vw,72px);line-height:.95;margin-bottom:20px">
            CRACK <span style="color:var(--orange)">SI &amp; CI</span><br>
            IN UNDER <span class="mono" style="font-size:clamp(36px,4.5vw,64px)">30s</span>.
          </h1>
          <p style="font-size:16px;color:var(--muted);max-width:440px;line-height:1.6;margin-bottom:28px">
            Random questions, real exam logic, brutal timer pressure. Four difficulty levels from beginner warm-ups to IBPS PO decimals. Track streaks, accuracy, and crush the leaderboard.
          </p>
          <div style="display:flex;gap:12px;margin-bottom:28px;flex-wrap:wrap">
            <button class="btn-primary" onclick="setState({screen:'setup'})" data-testid="hero-start-btn">START PRACTICE</button>
            <button class="btn-secondary" onclick="setState({screen:'leaderboard'})" data-testid="hero-leaderboard-btn">LEADERBOARD</button>
          </div>
          <div style="display:flex;gap:8px;flex-wrap:wrap">
            ${['Modes: SI · CI','Levels: 4','Avg Q-Time: 22s'].map(t =>
              `<span style="border:1.5px solid var(--border);padding:5px 12px;font-size:12px;font-weight:600;background:#fff;color:var(--muted)">${t}</span>`
            ).join('')}
          </div>
        </div>

        <div class="preview-card">
          <div class="card grain" style="padding:20px;position:relative;overflow:hidden">
            <div style="position:absolute;top:0;left:0;background:var(--ink);color:#fff;padding:4px 10px;font-size:10px;font-weight:700;letter-spacing:.12em;text-transform:uppercase;z-index:2">LIVE PREVIEW</div>
            <div style="margin-top:24px">
              <div class="eyebrow" style="color:var(--muted);margin-bottom:8px;font-size:9px">Question — COMPOUND INTEREST · EXAM</div>
              <div style="margin-bottom:12px">
                <p class="eyebrow" style="font-size:9px;color:var(--muted);margin-bottom:4px">Principal</p>
                <p class="mono" style="font-size:36px;font-weight:700">&#8377; 15,000</p>
              </div>
              <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-bottom:14px">
                <div>
                  <p class="eyebrow" style="font-size:9px;color:var(--muted);margin-bottom:4px">Rate</p>
                  <p class="mono" style="font-size:14px;font-weight:700;color:var(--orange)">Y1: 8.5% · Y2: 7.5%</p>
                </div>
                <div>
                  <p class="eyebrow" style="font-size:9px;color:var(--muted);margin-bottom:4px">Time</p>
                  <p class="mono" style="font-size:14px;font-weight:700;color:var(--indigo)">2 years</p>
                </div>
              </div>
              <div style="border-top:2px solid var(--border);padding-top:12px;margin-bottom:14px">
                <p class="eyebrow" style="font-size:9px;color:var(--muted);margin-bottom:4px">Find</p>
                <p style="font-family:'Archivo Black',sans-serif;font-size:15px">Total Compound Interest earned (&#8377;)</p>
              </div>
              <div style="display:grid;grid-template-columns:1fr 1fr;gap:6px">
                ${[['&#8377; 2,421.38',false],['&#8377; 2,445.00',false],['&#8377; 2,395.63',true],['&#8377; 2,510.00',false]].map(([v,correct],i) =>
                  `<div style="border:2px solid ${correct?'#16A34A':'var(--ink)'};background:${correct?'#f0fdf4':'#fff'};padding:10px;display:flex;gap:6px;align-items:center">
                    <span style="font-size:10px;opacity:.5">${'ABCD'[i]}.</span>
                    <span class="mono" style="font-size:13px;font-weight:700;color:${correct?'#15803d':'var(--ink)'}">${v}</span>
                  </div>`
                ).join('')}
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Features -->
      <div class="features-grid" style="display:grid;grid-template-columns:repeat(4,1fr);gap:16px;margin-bottom:48px">
        ${[
          ['&#127919;','4 Difficulty Tiers','From Easy warm-ups to Extreme IBPS-level decimals.','var(--orange)'],
          ['&#9201;','Brutal Timer','Per-question timing reveals exactly where you slow down.','var(--indigo)'],
          ['&#9889;','Streaks &amp; Score','Win streaks, accuracy %, and a live leaderboard.','#16A34A'],
          ['&#128218;','Solution Reveal','Instant feedback with the correct answer after every submit.','#DC2626'],
        ].map(([ico,title,body,c]) => `
        <div class="card card-sm" style="padding:18px">
          <div style="font-size:24px;margin-bottom:10px">${ico}</div>
          <p style="font-family:'Archivo Black',sans-serif;font-size:14px;margin-bottom:6px;color:${c}">${title}</p>
          <p style="font-size:12px;color:var(--muted);line-height:1.5">${body}</p>
        </div>`).join('')}
      </div>

      <!-- CTA Strip -->
      <div style="background:var(--ink);padding:32px 40px;display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:16px;margin-bottom:40px">
        <div>
          <p class="eyebrow" style="color:#94A3B8;margin-bottom:6px">Daily Target</p>
          <h2 style="color:#fff;font-size:clamp(22px,3vw,36px)">Drill 20 questions. Today.</h2>
        </div>
        <button class="btn-primary" onclick="setState({screen:'setup'})" data-testid="cta-start-btn">BEGIN DRILL</button>
      </div>
    </div>

    <div style="border-top:1px solid var(--border);padding:16px 24px;text-align:center">
      <p style="font-size:12px;color:var(--muted)">&#169; 2025 Interest.Master &middot; Sharpen your edge daily &middot; v1.0</p>
    </div>
  </div>`;
}

/* ── SCREEN: SETUP ─────────────────────────────────────────── */
function renderSetup() {
  const activeDiff = DIFFICULTY_META[state.diff];
  return `
  <div class="bg-paper">
    <div class="header-bar">
      <button class="btn-secondary btn-sm" onclick="setState({screen:'landing'})">&#8592; Home</button>
      <span style="font-family:'Archivo Black',sans-serif;font-size:13px;letter-spacing:.12em;text-transform:uppercase">SETUP DRILL</span>
      <div style="width:80px"></div>
    </div>

    <div class="container-md">
      <p class="eyebrow" style="color:var(--orange);margin-bottom:8px">Step 01 — Choose your weapon</p>
      <h1 style="font-size:clamp(28px,4vw,42px);margin-bottom:32px">Configure today's <span style="color:var(--orange)">drill.</span></h1>

      <!-- Mode -->
      <div style="margin-bottom:32px">
        <div style="display:flex;align-items:center;gap:8px;margin-bottom:14px">
          <svg width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><rect x="4" y="4" width="16" height="16"/><line x1="8" y1="12" x2="16" y2="12"/><line x1="12" y1="8" x2="12" y2="16"/></svg>
          <span class="eyebrow">Mode</span>
        </div>
        <div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:12px">
          ${[
            ['SI','SIMPLE INTEREST','SI = P &times; &Sigma;R / 100'],
            ['CI','COMPOUND INTEREST','A = P &times; &Pi;(1 + R&#8336;/100) &minus; P'],
            ['CIP','CI % RATE DRILL','((1 + r/100)&#8319; &minus; 1) &times; 100'],
          ].map(([m,label,formula]) => `
          <div class="card" style="padding:20px;cursor:pointer;transition:all .12s;${state.mode===m?'background:var(--ink);color:#fff;box-shadow:6px 6px 0 var(--orange)':''}"
               onclick="setState({mode:'${m}'})" data-testid="mode-${m.toLowerCase()}-btn">
            ${m === 'CIP' ? `<div style="display:inline-block;background:var(--orange);color:#fff;font-size:9px;font-weight:700;letter-spacing:.1em;padding:2px 7px;margin-bottom:8px;text-transform:uppercase">NEW</div>` : ''}
            <p style="font-family:'Archivo Black',sans-serif;font-size:15px;margin-bottom:6px">${label}</p>
            <p class="mono" style="font-size:11px;color:${state.mode===m?'#FB923C':'var(--muted)'}">${formula}</p>
          </div>`).join('')}
        </div>
      </div>

      <!-- Difficulty -->
      <div style="margin-bottom:32px">
        <div style="display:flex;align-items:center;gap:8px;margin-bottom:14px">
          <svg width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5"/></svg>
          <span class="eyebrow">Difficulty</span>
        </div>
        <div class="diff-grid" style="display:grid;grid-template-columns:repeat(4,1fr);gap:8px;margin-bottom:14px">
          ${Object.entries(DIFFICULTY_META).map(([id, d]) => `
          <div class="card" style="padding:14px 12px;cursor:pointer;transition:all .12s;${state.diff===id?'background:var(--ink);color:#fff;box-shadow:4px 4px 0 var(--orange)':'box-shadow:4px 4px 0 var(--ink)'}"
               onclick="setState({diff:'${id}'})" data-testid="difficulty-${id}-btn">
            <p style="font-family:'Archivo Black',sans-serif;font-size:13px;margin-bottom:4px">${d.label}</p>
            <p style="font-size:10px;color:${state.diff===id?'#94A3B8':'var(--muted)'}">${d.tag}</p>
          </div>`).join('')}
        </div>
        <div class="card card-sm" style="padding:16px;background:#f8f7f4">
          <p class="eyebrow" style="color:var(--orange);margin-bottom:10px">${activeDiff.label} — Specs</p>
          <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:8px">
            ${['Rate Range','Time Period','Rate Behavior','Principal','Format','Level'].map((k,i) =>
              `<div>
                <p style="font-size:10px;color:var(--muted);margin-bottom:2px">${k}</p>
                <p class="mono" style="font-size:12px;font-weight:700">${activeDiff.specs[i]}</p>
              </div>`
            ).join('')}
          </div>
        </div>
      </div>

      <!-- Count + Nickname -->
      <div class="setup-row" style="display:grid;grid-template-columns:1fr 1fr;gap:16px;margin-bottom:32px">
        <div>
          <p class="eyebrow" style="margin-bottom:10px">Questions per drill</p>
          <div style="display:flex;gap:8px;flex-wrap:wrap">
            ${[5,10,15,20].map(n =>
              `<button class="btn-sm ${state.count===n?'btn-primary':'btn-secondary'}"
                       onclick="setState({count:${n}})"
                       data-testid="count-${n}-btn">${n}</button>`
            ).join('')}
          </div>
        </div>
        <div>
          <p class="eyebrow" style="margin-bottom:10px">Nickname (leaderboard)</p>
          <input type="text" maxlength="30" value="${escapeHtml(state.nickname)}"
                 oninput="state.nickname=this.value"
                 placeholder="Anonymous"
                 data-testid="nickname-input"
                 style="font-size:16px;padding:10px 14px"/>
        </div>
      </div>

      <div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:12px">
        <p style="font-size:12px;color:var(--muted)">${state.count} ${state.mode} questions @ ${state.diff.toUpperCase()}</p>
        <button class="btn-primary" onclick="startDrill()" data-testid="start-drill-btn">START DRILL &#8594;</button>
      </div>
    </div>
  </div>`;
}

/* ── SCREEN: PRACTICE ──────────────────────────────────────── */
function renderPractice() {
  const q      = state.questions[state.qi];
  const total  = state.questions.length;
  const pct    = Math.round((state.qi / total) * 100);
  const acc    = state.qi > 0 ? Math.round(state.score / state.qi * 100) : 0;
  const diffClass = 'pill-' + state.diff;

  const mcqHTML = q.isMCQ ? `
    <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px">
      ${q.options.map((opt, i) => {
        let cls = 'mcq-btn';
        if (state.feedback) {
          if (opt === q.answer) cls += ' correct';
          else if (state.selectedOpt === opt) cls += ' wrong';
        } else if (state.selectedOpt === opt) {
          cls += ' selected';
        }
        const disabled = state.feedback ? 'disabled' : '';
        const onclick  = state.feedback ? '' : `onclick="setState({selectedOpt:${opt}})"`;
        const label    = q.askPercent ? `${inFmt(opt)}%` : `&#8377; ${inFmt(opt)}`;
        return `<button class="${cls}" ${onclick} ${disabled} data-testid="mcq-option-${i}">
          <span class="mcq-letter">${'ABCD'[i]}.</span>
          ${label}
        </button>`;
      }).join('')}
    </div>` : (() => {
      const prefix = (q.askPercent || q.isCIPRate)
        ? `<div style="border:2px solid var(--ink);border-right:none;padding:12px 14px;background:#f8f7f4;font-family:'JetBrains Mono',monospace;font-size:18px;font-weight:700;display:flex;align-items:center">%</div>`
        : `<div style="border:2px solid var(--ink);border-right:none;padding:12px 14px;background:#f8f7f4;font-family:'JetBrains Mono',monospace;font-size:18px;font-weight:700;display:flex;align-items:center">&#8377;</div>`;
      return `
    <div style="display:flex;align-items:stretch">
      ${prefix}
      <input type="number" step="0.01" id="answer-input" class="mono"
             value="${state.inputVal}"
             oninput="state.inputVal=this.value"
             onkeydown="handleKeydown(event)"
             placeholder="0.00"
             style="border-left:none;font-size:20px"
             ${state.feedback ? 'disabled' : ''}
             data-testid="answer-input"/>
    </div>`;
    })();

  const feedbackHTML = state.feedback ? `
    <div style="margin-top:16px;border:2px solid ${state.feedback.correct ? '#16A34A' : '#DC2626'};background:${state.feedback.correct ? '#f0fdf4' : '#fff1f2'};padding:14px 16px;display:flex;align-items:center;gap:12px" data-testid="feedback-banner">
      <span style="font-size:20px">${state.feedback.correct ? '✓' : '✗'}</span>
      <div>
        <p style="font-family:'Archivo Black',sans-serif;font-size:13px;color:${state.feedback.correct ? '#15803d' : '#dc2626'}">${state.feedback.correct ? 'CORRECT — KEEP GOING' : 'WRONG — LOCK IT IN NEXT TIME'}</p>
        <p style="font-size:12px;color:var(--muted);margin-top:2px">Correct answer: <span class="mono" style="font-weight:700">${(q.askPercent || q.isCIPRate) ? `${inFmt(state.feedback.answer)}%` : `&#8377; ${inFmt(state.feedback.answer)}`}</span></p>
      </div>
    </div>` : '';

  const actionBtn = state.feedback
    ? `<button class="btn-primary pop" onclick="nextQ()" data-testid="next-question-btn" style="box-shadow:4px 4px 0 var(--ink)">
         ${state.qi + 1 >= total ? 'SEE RESULTS &#8594;' : 'NEXT &#8594;'}
       </button>`
    : `<button class="btn-primary" onclick="submitAnswer()" data-testid="submit-answer-btn"
               style="box-shadow:4px 4px 0 var(--ink);${(!q.isMCQ && !state.inputVal) || (q.isMCQ && state.selectedOpt === null) ? 'opacity:.4;cursor:not-allowed' : ''}">
         SUBMIT
       </button>`;

  return `
  <div class="bg-paper">
    <div class="header-bar">
      <span style="font-family:'Archivo Black',sans-serif;font-size:12px;letter-spacing:.1em;text-transform:uppercase;color:var(--muted)">DRILL IN PROGRESS</span>
      <button class="btn-secondary btn-sm" style="border-color:#DC2626;color:#DC2626;box-shadow:3px 3px 0 #DC2626" onclick="setState({screen:'landing'})" data-testid="quit-btn">&#215; Quit</button>
    </div>

    <div class="container-sm">
      <!-- Stats row -->
      <div style="display:flex;gap:8px;margin-bottom:16px">
        ${[
          ['&#9201;','Time','0s','var(--indigo)'],
          ['&#128293;','Streak', state.streak,'var(--orange)'],
          ['&#10003;','Score',`${state.score}/${state.qi}`,'#16A34A'],
          ['&#127942;','Acc.',`${acc}%`,'var(--amber)'],
        ].map(([ico,lbl,val,c]) => `
        <div class="stat-card">
          <div class="stat-icon" style="background:${c}22"><span style="font-size:14px">${ico}</span></div>
          <div class="stat-label">${lbl}</div>
          <div class="stat-value">${val}</div>
        </div>`).join('')}
      </div>

      <!-- Progress -->
      <div class="progress-bar" style="margin-bottom:20px" data-testid="progress-bar">
        <div class="progress-fill" style="width:${pct}%"></div>
      </div>

      <!-- Question card -->
      <div class="card grain slide-up" id="qcard" style="padding:24px;position:relative;overflow:hidden">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:16px">
          <span class="eyebrow" style="color:var(--muted);font-size:10px">Question ${state.qi + 1} of ${total} — ${q.mode === 'SI' ? 'SIMPLE INTEREST' : q.mode === 'CIP' ? 'CI % RATE DRILL' : 'COMPOUND INTEREST'}</span>
          <span class="difficulty-pill ${diffClass}">${state.diff.toUpperCase()}</span>
        </div>

        ${q.isCIPRate ? `
        <!-- CIP: no principal, big rate + years display -->
        <div style="display:flex;align-items:center;gap:0;margin-bottom:20px">
          <div style="flex:1;text-align:center;border:2px solid var(--ink);padding:20px 12px;background:#fff7ed">
            <p class="eyebrow" style="font-size:9px;color:var(--muted);margin-bottom:6px">Rate per year</p>
            <p class="mono" style="font-size:clamp(36px,6vw,52px);font-weight:700;color:var(--orange)">${q.ciRate}%</p>
          </div>
          <div style="width:2px;background:var(--ink);align-self:stretch"></div>
          <div style="padding:12px 20px;font-family:'Archivo Black',sans-serif;font-size:22px;color:var(--muted)">for</div>
          <div style="width:2px;background:var(--ink);align-self:stretch"></div>
          <div style="flex:1;text-align:center;border:2px solid var(--ink);padding:20px 12px;background:#eef2ff">
            <p class="eyebrow" style="font-size:9px;color:var(--muted);margin-bottom:6px">Years</p>
            <p class="mono" style="font-size:clamp(36px,6vw,52px);font-weight:700;color:var(--indigo)">${q.years}</p>
          </div>
        </div>
        <div style="border-top:2px solid var(--border);padding-top:16px;margin-bottom:20px">
          <p class="eyebrow" style="font-size:9px;color:var(--muted);margin-bottom:4px">Find</p>
          <h2 style="font-size:18px">Effective CI rate over ${q.years} year${q.years>1?'s':''} (%)</h2>
        </div>` : `
        <!-- SI / CI: principal + rate + years -->
        <div style="margin-bottom:16px">
          <p class="eyebrow" style="font-size:9px;color:var(--muted);margin-bottom:4px">Principal</p>
          <p class="mono" style="font-size:clamp(28px,5vw,40px);font-weight:700">&#8377; ${inFmtWhole(q.P)}</p>
        </div>
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:12px;margin-bottom:16px">
          <div>
            <p class="eyebrow" style="font-size:9px;color:var(--muted);margin-bottom:4px">Rate</p>
            <p class="mono" style="font-size:16px;font-weight:700;color:var(--orange)">${rateDisplay(q)}</p>
          </div>
          <div>
            <p class="eyebrow" style="font-size:9px;color:var(--muted);margin-bottom:4px">Time</p>
            <p class="mono" style="font-size:16px;font-weight:700;color:var(--indigo)">${q.years} year${q.years > 1 ? 's' : ''}</p>
          </div>
        </div>
        <div style="border-top:2px solid var(--border);padding-top:16px;margin-bottom:20px">
          <p class="eyebrow" style="font-size:9px;color:var(--muted);margin-bottom:4px">Find</p>
          <h2 style="font-size:18px">${
            q.askPercent
              ? 'Overall % gain on Principal (CI / P &times; 100)'
              : `Total ${q.mode === 'SI' ? 'Simple' : 'Compound'} Interest earned (&#8377;)`
          }</h2>
        </div>`}
        ${mcqHTML}
        ${feedbackHTML}
      </div>

      <!-- Bottom row -->
      <div style="display:flex;justify-content:space-between;align-items:center;margin-top:16px;gap:12px;flex-wrap:wrap">
        <p style="font-size:11px;color:var(--orange);font-weight:700;letter-spacing:.1em;text-transform:uppercase;flex:1">&#9733; ${state.currentQuote}</p>
        ${actionBtn}
      </div>
    </div>
  </div>`;
}

/* ── SCREEN: SUMMARY ───────────────────────────────────────── */
function renderSummary() {
  const cfg    = state.drillConfig || {};
  const total  = state.questions.length || 10;
  const correct = state.score;
  const acc    = r2(correct / total * 100);
  const avgT   = state.perQTime.length
    ? r2(state.perQTime.reduce((a, b) => a + b, 0) / state.perQTime.length)
    : 0;
  const maxT   = state.perQTime.length ? Math.max(...state.perQTime) : 30;

  let headline, sub;
  if      (acc >= 90) { headline = 'PERFECT EXECUTION.';            sub = 'You operate like a topper.' }
  else if (acc >= 70) { headline = 'STRONG. SHARPEN THE EDGES.';     sub = 'Trim avg time and you hit selection.' }
  else if (acc >= 40) { headline = 'YOU SHOWED UP. NOW GRIND.';      sub = "Most aspirants quit here. You won't." }
  else                { headline = 'RESET. RUN IT BACK.';            sub = 'Bad day. Forget it. Run another set right now.' }

  const barChart = state.perQTime.length ? `
    <div class="card card-sm" style="padding:20px;margin-bottom:28px">
      <p class="eyebrow" style="margin-bottom:14px">Per-Question Timing</p>
      <div style="display:flex;gap:4px;align-items:flex-end;height:100px">
        ${state.perQTime.map((t, i) => {
          const h = Math.max(8, Math.round((t / maxT) * 90));
          return `<div style="flex:1;display:flex;flex-direction:column;align-items:center;gap:3px">
            <div style="width:100%;background:var(--orange);height:${h}px;border:1px solid var(--ink)"></div>
            <span class="mono" style="font-size:9px;color:var(--muted)">${t}s</span>
          </div>`;
        }).join('')}
      </div>
    </div>` : '';

  return `
  <div class="bg-paper">
    <div class="header-bar">
      <button class="btn-secondary btn-sm" onclick="setState({screen:'landing'})" data-testid="summary-home-btn">&#8592; Home</button>
      <span style="font-family:'Archivo Black',sans-serif;font-size:13px;letter-spacing:.12em;text-transform:uppercase">DRILL REPORT</span>
      <button class="btn-secondary btn-sm" onclick="setState({screen:'leaderboard'})" data-testid="summary-leaderboard-btn">&#127942; Board</button>
    </div>

    <div class="container-sm" style="padding-top:40px">
      <p class="eyebrow" style="color:var(--muted);margin-bottom:6px">${cfg.mode || 'SI'} · ${(cfg.diff || 'easy').toUpperCase()} · ${escapeHtml(cfg.nickname || 'Anonymous')}</p>
      <h1 style="font-size:clamp(28px,4vw,42px);margin-bottom:6px">${headline}</h1>
      <p style="color:var(--muted);margin-bottom:32px">${sub}</p>

      <div class="summary-stats" style="display:grid;grid-template-columns:repeat(4,1fr);gap:12px;margin-bottom:28px">
        ${[
          ['Score',`${correct}/${total}`,'#EA580C'],
          ['Accuracy',`${acc}%`,'#16A34A'],
          ['Best Streak', state.bestStreak,'#3730A3'],
          ['Avg Time',`${avgT}s`,'#D97706'],
        ].map(([l,v,c]) => `
        <div class="card card-sm" style="padding:16px;text-align:center">
          <p class="eyebrow" style="font-size:9px;color:var(--muted);margin-bottom:6px">${l}</p>
          <p class="mono" style="font-size:clamp(20px,3vw,32px);font-weight:700;color:${c}">${v}</p>
        </div>`).join('')}
      </div>

      ${barChart}

      <div style="display:flex;gap:10px;flex-wrap:wrap">
        <button class="btn-primary" onclick="startDrill()" data-testid="play-again-btn">&#8635; RUN AGAIN</button>
        <button class="btn-secondary" onclick="setState({screen:'setup'})" data-testid="back-home-btn">&#127968; CHANGE LEVEL</button>
        <button class="btn-secondary" onclick="setState({screen:'leaderboard'})" data-testid="view-board-btn">&#127942; LEADERBOARD</button>
      </div>
    </div>
  </div>`;
}

/* ── SCREEN: LEADERBOARD ───────────────────────────────────── */
function renderLeaderboard() {
  let data = [...state.sessions];
  if (state.lbMode !== 'all') data = data.filter(s => s.mode === state.lbMode);
  if (state.lbDiff !== 'all') data = data.filter(s => s.difficulty === state.lbDiff);
  data.sort((a, b) => b.accuracy - a.accuracy || b.bestStreak - a.bestStreak || a.avgTime - b.avgTime);

  const tableBody = data.length === 0
    ? `<tr><td colspan="8" style="text-align:center;padding:48px;color:var(--muted)">No drills yet. Be the first to set the bar.</td></tr>`
    : data.slice(0, 20).map((s, i) => `
      <tr>
        <td class="num-cell">${i + 1}</td>
        <td style="font-weight:600">${escapeHtml(s.nickname)}</td>
        <td><span class="difficulty-pill" style="color:var(--indigo);border-color:var(--indigo)">${s.mode}</span></td>
        <td><span class="difficulty-pill pill-${s.difficulty}">${s.difficulty.toUpperCase()}</span></td>
        <td class="num-cell">${s.correct}/${s.total}</td>
        <td class="acc-cell">${s.accuracy}%</td>
        <td class="num-cell">${s.bestStreak}</td>
        <td class="num-cell">${s.avgTime}s</td>
      </tr>`).join('');

  return `
  <div class="bg-paper">
    <div class="header-bar">
      <button class="btn-secondary btn-sm" onclick="goBack()" data-testid="lb-back-btn">&#8592; Back</button>
      <span style="font-family:'Archivo Black',sans-serif;font-size:13px;letter-spacing:.12em;text-transform:uppercase">&#127942; LEADERBOARD</span>
      <div style="width:80px"></div>
    </div>

    <div class="container" style="padding-top:40px">
      <h1 style="font-size:clamp(28px,4vw,48px);margin-bottom:24px">Hall of <span style="color:var(--orange)">Aspirants</span></h1>

      <div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:24px;align-items:center">
        <span class="eyebrow" style="font-size:9px;color:var(--muted)">Mode:</span>
        ${[['all','ALL MODES'],['SI','SI'],['CI','CI'],['CIP','CI % RATE']].map(([v,l]) =>
          `<button class="filter-pill ${state.lbMode===v?'active':''}" onclick="setState({lbMode:'${v}'})" data-testid="lb-filter-mode-${v}">${l}</button>`
        ).join('')}
        <span style="color:var(--border);font-size:18px;margin:0 4px">&middot;</span>
        <span class="eyebrow" style="font-size:9px;color:var(--muted)">Level:</span>
        ${[['all','ALL'],['easy','EASY'],['medium','MED'],['exam','EXAM'],['extreme','XTRM']].map(([v,l]) =>
          `<button class="filter-pill ${state.lbDiff===v?'active':''}" onclick="setState({lbDiff:'${v}'})" data-testid="lb-filter-diff-${v}">${l}</button>`
        ).join('')}
      </div>

      <div class="card card-sm" style="overflow:hidden">
        <div style="overflow-x:auto">
          <table>
            <thead>
              <tr><th>#</th><th>Player</th><th>Mode</th><th>Level</th><th>Score</th><th>Acc.</th><th>Streak</th><th>Avg&nbsp;t</th></tr>
            </thead>
            <tbody>${tableBody}</tbody>
          </table>
        </div>
      </div>
    </div>
  </div>`;
}

/* ── KEYBOARD HANDLER ──────────────────────────────────────── */
function handleKeydown(e) {
  if (e.key === 'Enter') {
    if (!state.feedback) submitAnswer();
    else nextQ();
  }
}

/* ── HELPERS ───────────────────────────────────────────────── */
function escapeHtml(str) {
  return String(str)
    .replace(/&/g,'&amp;')
    .replace(/</g,'&lt;')
    .replace(/>/g,'&gt;')
    .replace(/"/g,'&quot;');
}
function goBack() {
  if (state.screen === 'leaderboard') {
    setState({ screen: state.drillConfig ? 'summary' : 'landing' });
  } else {
    setState({ screen: 'landing' });
  }
}

/* ── MAIN RENDER ───────────────────────────────────────────── */
function render() {
  const app = document.getElementById('app');
  if (!app) return;
  switch (state.screen) {
    case 'landing':     app.innerHTML = renderLanding();     break;
    case 'setup':       app.innerHTML = renderSetup();       break;
    case 'practice':    app.innerHTML = renderPractice();    break;
    case 'summary':     app.innerHTML = renderSummary();     break;
    case 'leaderboard': app.innerHTML = renderLeaderboard(); break;
  }
  // auto-focus text input on practice screen
  if (state.screen === 'practice' && !state.feedback) {
    const inp = document.getElementById('answer-input');
    if (inp) { inp.focus(); }
  }
}

// Initial render
render();
