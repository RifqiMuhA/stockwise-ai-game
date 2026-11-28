import { TossScene3D } from './scene3d.js';
import { TossAudio } from './audio.js';

const socket = window.io();
const audio = new TossAudio();
const canvas = document.getElementById('toss-canvas');
const scene3d = new TossScene3D(canvas, audio);

const el = {
  brandName: document.getElementById('ui-brand-name'),
  lampsLeft: document.getElementById('ui-lamps-left'),
  eqQuestions: document.getElementById('eq-questions'),
  eqTarget: document.getElementById('eq-target'),

  hudPlaying: document.getElementById('hud-playing'),
  hudHitDots: document.getElementById('hud-hit-dots'),
  windDirArrow: document.getElementById('wind-dir-arrow'),
  windBars: document.getElementById('wind-bars'),
  windLockIcon: document.getElementById('wind-lock-icon'),
  hudBoxPips: document.getElementById('hud-box-pips'),

  questionHud: document.getElementById('question-hud'),
  qStepPill: document.getElementById('q-step-pill'),
  qText: document.getElementById('q-text'),
  optTexts: [
    document.getElementById('opt-text-0'),
    document.getElementById('opt-text-1'),
    document.getElementById('opt-text-2')
  ],
  optRows: Array.from(document.querySelectorAll('.q-opt')),

  lobbyOverlay: document.getElementById('lobby-overlay'),
  qrImage: document.getElementById('qr-image'),
  qrUrlText: document.getElementById('qr-url-text'),
  lobbyQueuePill: document.getElementById('lobby-queue-pill'),
  leaderboardList: document.getElementById('leaderboard-list'),

  readyOverlay: document.getElementById('ready-overlay'),
  readyPlayerTitle: document.getElementById('ready-player-title'),

  resultOverlay: document.getElementById('result-overlay'),
  resBulbEmblem: document.getElementById('res-bulb-emblem'),
  resultHeadline: document.getElementById('result-headline'),
  resVisualDots: document.getElementById('res-visual-dots'),
  winnerTicketBox: document.getElementById('winner-ticket-box'),
  resTicketCode: document.getElementById('res-ticket-code'),

  adminDrawer: document.getElementById('admin-drawer'),
  admQCount: document.getElementById('adm-q-count'),
  admBrand: document.getElementById('adm-brand'),
  admQPerRound: document.getElementById('adm-q-per-round'),
  admTargetCorrect: document.getElementById('adm-target-correct'),
  admChances: document.getElementById('adm-chances'),
  admLamps: document.getElementById('adm-lamps'),
  admDifficulty: document.getElementById('adm-difficulty'),
  admShuffle: document.getElementById('adm-shuffle'),
  admIpSelect: document.getElementById('adm-ip-select'),
  admCustomUrl: document.getElementById('adm-custom-url'),
  questionsEditorList: document.getElementById('questions-editor-list'),

  btnAddQuestion: document.getElementById('btn-add-question'),
  btnSound: document.getElementById('btn-sound'),
  btnAdmin: document.getElementById('btn-admin'),
  btnCloseAdmin: document.getElementById('btn-close-admin'),
  btnSaveAdmin: document.getElementById('btn-save-admin'),
  btnSkipPlayer: document.getElementById('btn-skip-player'),
  btnResetLb: document.getElementById('btn-reset-lb'),
  btnLocalPlay: document.getElementById('btn-local-play'),
  btnForceStart: document.getElementById('btn-force-start'),
  btnBackLobby: document.getElementById('btn-back-lobby')
};

const WIND_LEVELS = {
  1: [1.8, 2.5],
  2: [2.8, 3.6],
  3: [3.9, 4.7],
  4: [5.0, 5.7],
  5: [5.9, 6.6]
};
const DIFFICULTY_LEVELS = {
  easy: [1, 2, 3],
  normal: [2, 3, 4, 5],
  hard: [3, 4, 5]
};
let lastRoundStartWind = 0;

let settings = {
  brandName: 'DEADSTOCK TOSS',
  lampsRemaining: 15,
  questionsPerRound: 3,
  targetCorrect: 2,
  chancesPerQuestion: 2,
  shuffleQuestions: true,
  difficulty: 'normal',
  customBaseUrl: ''
};

let questionBank = [];
let draftQuestions = [];

let game = {
  phase: 'lobby',
  playerName: 'Tamu',
  isLocalPlay: false,
  roundQuestions: [],
  qIndex: 0,
  correctCount: 0,
  chancesLeft: 2,
  throwsUsed: 0,
  wind: 3.5,
  windLockedFromMiss: false,
  aimAngle: 0,
  transitioningQuestion: false,
  autoReturnTimer: null
};

function getWindBarLevel(w) {
  const abs = Math.abs(w);
  if (abs < 0.4) return 0;
  if (abs < 2.7) return 1;
  if (abs < 3.8) return 2;
  if (abs < 4.9) return 3;
  if (abs < 5.8) return 4;
  return 5;
}

function pickRandom(arr) {
  return arr[Math.floor(Math.random() * arr.length)];
}

function rollNewWind(avoidWind = 0) {
  const allowed = DIFFICULTY_LEVELS[settings.difficulty] || DIFFICULTY_LEVELS.normal;
  const avoidLevel = avoidWind === 0 ? 0 : getWindBarLevel(avoidWind);
  const avoidAbs = Math.abs(avoidWind);

  let candidates = allowed.filter((lv) => lv !== avoidLevel);
  const wideJump = candidates.filter((lv) => Math.abs(lv - avoidLevel) >= 2);
  if (avoidLevel > 0 && wideJump.length > 0 && Math.random() < 0.72) {
    candidates = wideJump;
  }
  if (candidates.length === 0) candidates = allowed;

  let mag = 3.8;
  for (let tries = 0; tries < 8; tries++) {
    const level = pickRandom(candidates);
    const [lo, hi] = WIND_LEVELS[level];
    mag = Number((lo + Math.random() * (hi - lo)).toFixed(1));
    if (avoidAbs === 0 || Math.abs(mag - avoidAbs) >= 1.1) break;
  }

  const dir = Math.random() < 0.5 ? -1 : 1;
  return dir * mag;
}

function shuffleArray(arr) {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

async function refreshQrCode(overrideBase = '') {
  try {
    const query = overrideBase ? `?base=${encodeURIComponent(overrideBase)}` : '';
    const res = await fetch(`/api/qr${query}`);
    const data = await res.json();
    if (data.qrDataUrl) {
      el.qrImage.src = data.qrDataUrl;
      el.qrUrlText.textContent = data.targetUrl;
    }
    if (Array.isArray(data.ips)) {
      el.admIpSelect.innerHTML = '';
      data.ips.forEach((ip) => {
        const opt = document.createElement('option');
        opt.value = ip.url;
        opt.textContent = `${ip.name} — ${ip.url}${ip.isHotspot ? ' ★' : ''}`;
        el.admIpSelect.appendChild(opt);
      });
    }
  } catch (err) {
    console.error('QR error:', err);
  }
}

function renderLeaderboard(list = []) {
  el.leaderboardList.innerHTML = '';
  if (list.length === 0) {
    const li = document.createElement('li');
    li.className = 'lb-row';
    li.innerHTML = `<span class="lb-rank">-</span><span class="lb-name">Belum ada skor</span><span></span>`;
    el.leaderboardList.appendChild(li);
    return;
  }

  list.slice(0, 5).forEach((item, idx) => {
    const li = document.createElement('li');
    li.className = `lb-row ${idx === 0 ? 'rank-1' : ''}`;

    const totalD = Math.max(1, item.targetCorrect || settings.targetCorrect);
    let dotsHtml = '';
    for (let d = 0; d < totalD; d++) {
      dotsHtml += `<span class="lb-dot ${d < (item.correctCount || 0) ? 'on' : ''}"></span>`;
    }

    li.innerHTML = `
      <span class="lb-rank">${idx + 1}</span>
      <span class="lb-name"></span>
      <span class="lb-dots">${dotsHtml}</span>
    `;
    li.querySelector('.lb-name').textContent = item.name;
    el.leaderboardList.appendChild(li);
  });
}

// Render Editable Question Bank inside Admin Drawer
function renderQuestionEditor() {
  el.admQCount.textContent = draftQuestions.length;
  el.questionsEditorList.innerHTML = '';

  draftQuestions.forEach((q, qIdx) => {
    const card = document.createElement('div');
    card.className = 'q-edit-card';

    const topRow = document.createElement('div');
    topRow.className = 'q-edit-top';
    topRow.innerHTML = `<span class="q-edit-num">Soal #${qIdx + 1}</span>`;

    if (draftQuestions.length > 1) {
      const delBtn = document.createElement('button');
      delBtn.type = 'button';
      delBtn.className = 'q-del-btn';
      delBtn.textContent = 'Hapus';
      delBtn.addEventListener('click', () => {
        draftQuestions.splice(qIdx, 1);
        renderQuestionEditor();
      });
      topRow.appendChild(delBtn);
    }
    card.appendChild(topRow);

    const qInput = document.createElement('input');
    qInput.type = 'text';
    qInput.className = 'q-card-input';
    qInput.placeholder = 'Tulis pertanyaan...';
    qInput.value = q.question;
    qInput.addEventListener('input', () => {
      draftQuestions[qIdx].question = qInput.value;
    });
    card.appendChild(qInput);

    ['A', 'B', 'C'].forEach((letter, optIdx) => {
      const row = document.createElement('div');
      row.className = 'q-opt-edit-row';

      const keyBtn = document.createElement('button');
      keyBtn.type = 'button';
      keyBtn.className = `q-key-btn ${q.correctIndex === optIdx ? 'selected' : ''}`;
      keyBtn.textContent = letter;
      keyBtn.title = `Jadikan Tong ${letter} sebagai jawaban benar`;
      keyBtn.addEventListener('click', () => {
        draftQuestions[qIdx].correctIndex = optIdx;
        renderQuestionEditor();
      });

      const optInput = document.createElement('input');
      optInput.type = 'text';
      optInput.className = 'q-card-input';
      optInput.placeholder = `Opsi ${letter}`;
      optInput.value = (q.options && q.options[optIdx]) || '';
      optInput.addEventListener('input', () => {
        draftQuestions[qIdx].options[optIdx] = optInput.value;
      });

      row.appendChild(keyBtn);
      row.appendChild(optInput);
      card.appendChild(row);
    });

    el.questionsEditorList.appendChild(card);
  });
}

function applyServerState(newSettings, newQuestions) {
  const prevDiff = settings.difficulty;
  if (Array.isArray(newQuestions) && newQuestions.length > 0) {
    questionBank = JSON.parse(JSON.stringify(newQuestions));
    draftQuestions = JSON.parse(JSON.stringify(newQuestions));
    renderQuestionEditor();
  }
  if (newSettings) {
    settings = { ...settings, ...newSettings };
  }

  el.brandName.textContent = settings.brandName;
  el.lampsLeft.textContent = settings.lampsRemaining;
  el.eqQuestions.textContent = settings.questionsPerRound;
  el.eqTarget.textContent = settings.targetCorrect;

  el.admBrand.value = settings.brandName;
  el.admQPerRound.value = settings.questionsPerRound;
  el.admTargetCorrect.value = settings.targetCorrect;
  el.admChances.value = settings.chancesPerQuestion;
  el.admLamps.value = settings.lampsRemaining;
  el.admDifficulty.value = settings.difficulty;
  el.admShuffle.checked = Boolean(settings.shuffleQuestions);
  el.admCustomUrl.value = settings.customBaseUrl || '';

  if (game.phase === 'lobby') {
    if (prevDiff !== settings.difficulty) {
      scene3d.rebuildBins(settings.difficulty);
    }
    scene3d.prepareTurn(settings.chancesPerQuestion);
  }
}

function setPhase(phase) {
  game.phase = phase;
  if (game.autoReturnTimer) {
    clearTimeout(game.autoReturnTimer);
    game.autoReturnTimer = null;
  }

  document.body.classList.toggle('is-playing', phase === 'playing');
  el.lobbyOverlay.classList.toggle('hidden', phase !== 'lobby');
  el.readyOverlay.classList.toggle('hidden', phase !== 'ready');
  el.hudPlaying.classList.toggle('hidden', phase !== 'playing');
  el.questionHud.classList.toggle('hidden', phase !== 'playing');
  el.resultOverlay.classList.toggle('hidden', phase !== 'result');

  if (phase === 'lobby' || phase === 'ready') {
    scene3d.setShowAim(false);
    scene3d.setWind(3.8);
    scene3d.setPower(0, true);
    scene3d.resetRoundScene(settings.chancesPerQuestion, settings.difficulty);
  }
}

function getCurrentQuestion() {
  return game.roundQuestions[game.qIndex] || {
    question: 'Pertanyaan',
    options: ['Opsi A', 'Opsi B', 'Opsi C'],
    correctIndex: 0
  };
}

function renderQuestionUI() {
  const q = getCurrentQuestion();
  el.qStepPill.textContent = `${game.qIndex + 1} / ${game.roundQuestions.length}`;
  el.qText.textContent = q.question;
  el.optRows.forEach((row, idx) => {
    row.classList.remove('flash-correct', 'flash-wrong');
    el.optTexts[idx].textContent = (q.options && q.options[idx]) || `Opsi ${['A', 'B', 'C'][idx]}`;
  });
}

function updateGameplayHUD() {
  el.hudHitDots.innerHTML = '';
  for (let i = 0; i < settings.targetCorrect; i++) {
    const dot = document.createElement('span');
    dot.className = `hit-dot ${i < game.correctCount ? 'filled' : ''}`;
    el.hudHitDots.appendChild(dot);
  }

  el.windDirArrow.style.transform = game.wind < 0 ? 'rotate(180deg)' : 'rotate(0deg)';
  const level = getWindBarLevel(game.wind);
  el.windBars.querySelectorAll('span').forEach((b, idx) => {
    const active = idx < level;
    b.className = active ? (level >= 4 ? 'on strong' : 'on') : '';
  });
  el.windLockIcon.classList.toggle('hidden', !game.windLockedFromMiss);

  el.hudBoxPips.innerHTML = '';
  for (let i = 0; i < settings.chancesPerQuestion; i++) {
    const pip = document.createElement('span');
    pip.className = `box-pip ${i >= game.chancesLeft ? 'used' : ''}`;
    el.hudBoxPips.appendChild(pip);
  }
}

function buildControllerQuestionPayload(extra = {}) {
  const q = getCurrentQuestion();
  return {
    qIndex: game.qIndex,
    totalQuestions: game.roundQuestions.length,
    question: q.question,
    options: q.options,
    correctCount: game.correctCount,
    targetCorrect: settings.targetCorrect,
    chancesLeft: game.chancesLeft,
    chancesPerQuestion: settings.chancesPerQuestion,
    wind: game.wind,
    windLevel: getWindBarLevel(game.wind),
    windLocked: game.windLockedFromMiss,
    canThrow: !game.transitioningQuestion,
    ...extra
  };
}

function syncControllerState(type = 'turn') {
  socket.emit('host:feedback', buildControllerQuestionPayload({ type }));
}

function startRound(playerName, isLocal = false, initialThrow = null) {
  audio.unlock();
  const sourcePool = questionBank.length > 0 ? questionBank : [getCurrentQuestion()];
  const ordered = settings.shuffleQuestions ? shuffleArray(sourcePool) : [...sourcePool];
  const count = Math.max(1, Math.min(settings.questionsPerRound, ordered.length));

  game.playerName = playerName || 'Peserta';
  game.isLocalPlay = isLocal;
  game.roundQuestions = ordered.slice(0, count);
  game.qIndex = 0;
  game.correctCount = 0;
  game.chancesLeft = settings.chancesPerQuestion;
  game.throwsUsed = 0;
  game.aimAngle = 0;
  game.transitioningQuestion = false;
  game.windLockedFromMiss = false;
  game.wind = rollNewWind(lastRoundStartWind);
  lastRoundStartWind = game.wind;

  scene3d.setPower(0, false);
  scene3d.setWind(game.wind);
  scene3d.resetRoundScene(settings.chancesPerQuestion, settings.difficulty);
  scene3d.setShowAim(true);

  setPhase('playing');
  renderQuestionUI();
  updateGameplayHUD();

  if (!isLocal) {
    socket.emit('host:round_started', buildControllerQuestionPayload({ playerName: game.playerName }));
  }

  if (initialThrow && initialThrow.angle !== undefined) {
    setTimeout(() => executeThrow(Number(initialThrow.angle) || 0), 120);
  }
}

function advanceToNextQuestion() {
  if (game.phase !== 'playing') return;

  if (game.qIndex + 1 >= game.roundQuestions.length) {
    finishRound(game.correctCount >= settings.targetCorrect);
    return;
  }

  game.qIndex += 1;
  game.chancesLeft = settings.chancesPerQuestion;
  game.windLockedFromMiss = false;
  game.wind = rollNewWind(game.wind);
  game.transitioningQuestion = false;

  scene3d.setWind(game.wind);
  scene3d.prepareTurn(game.chancesLeft);
  scene3d.setShowAim(true);

  renderQuestionUI();
  updateGameplayHUD();
  syncControllerState('next_question');
}

function executeThrow(angleDeg) {
  if (game.phase !== 'playing' || game.transitioningQuestion || !scene3d.canThrow()) return;

  game.chancesLeft -= 1;
  game.throwsUsed += 1;
  updateGameplayHUD();

  socket.emit('host:feedback', {
    type: 'throwing',
    canThrow: false,
    chancesLeft: game.chancesLeft,
    chancesPerQuestion: settings.chancesPerQuestion
  });

  scene3d.throwParcel(angleDeg, (outcome) => {
    if (game.phase !== 'playing') return;
    const activeQ = getCurrentQuestion();

    if (outcome.enteredBin >= 0) {
      // Parcel landed inside Bin A (0), Bin B (1), or Bin C (2)!
      const chosenIdx = outcome.enteredBin;
      const isCorrect = chosenIdx === activeQ.correctIndex;
      game.transitioningQuestion = true;

      scene3d.celebrateBinOutcome(chosenIdx, isCorrect);

      if (el.optRows[chosenIdx]) {
        el.optRows[chosenIdx].classList.add(isCorrect ? 'flash-correct' : 'flash-wrong');
      }

      if (isCorrect) {
        game.correctCount += 1;
        const pct = Math.min(100, Math.round((game.correctCount / settings.targetCorrect) * 100));
        scene3d.setPower(pct, false);
        audio.playScoreHit(game.correctCount);
        updateGameplayHUD();
        socket.emit('host:feedback', buildControllerQuestionPayload({ type: 'correct', chosenIndex: chosenIdx, canThrow: false }));

        if (game.correctCount >= settings.targetCorrect) {
          setTimeout(() => finishRound(true), 900);
          return;
        }
      } else {
        audio.playWrongBin();
        socket.emit('host:feedback', buildControllerQuestionPayload({ type: 'wrong_bin', chosenIndex: chosenIdx, canThrow: false }));
      }

      setTimeout(() => advanceToNextQuestion(), 880);
    } else {
      // Missed all 3 bins (landed on floor)!
      if (game.chancesLeft > 0) {
        // Keep exact same wind so player can calibrate aim on remaining chance!
        game.windLockedFromMiss = true;
        scene3d.prepareTurn(game.chancesLeft);
        scene3d.setShowAim(true);
        updateGameplayHUD();
        syncControllerState(outcome.rimOut ? 'rim_out' : 'miss');
      } else {
        // Out of throw chances for this question -> move to next question!
        game.transitioningQuestion = true;
        socket.emit('host:feedback', buildControllerQuestionPayload({ type: 'out_of_chances', canThrow: false }));
        setTimeout(() => advanceToNextQuestion(), 700);
      }
    }
  });
}

function finishRound(won) {
  if (game.phase === 'result') return;
  game.phase = 'result';
  game.transitioningQuestion = false;
  scene3d.setShowAim(false);

  if (won) {
    scene3d.setPower(100, false);
    scene3d.spawnVictoryConfetti();
    audio.playWin();
  } else {
    audio.playEnd();
  }

  socket.emit('host:round_finished', {
    playerName: game.playerName,
    won,
    correctCount: game.correctCount,
    targetCorrect: settings.targetCorrect,
    questionsPlayed: game.roundQuestions.length,
    throwsUsed: game.throwsUsed
  });
}

// Socket.IO Events
socket.on('connect', () => {
  socket.emit('host:register');
  refreshQrCode(settings.customBaseUrl);
});

socket.on('session:update', (payload = {}) => {
  const prevCustom = settings.customBaseUrl;
  applyServerState(payload.settings, payload.questions);
  if (prevCustom !== settings.customBaseUrl) {
    refreshQrCode(settings.customBaseUrl);
  }
  if (payload.leaderboard) {
    renderLeaderboard(payload.leaderboard);
  }
  const qCount = Array.isArray(payload.queue) ? payload.queue.length : 0;
  el.lobbyQueuePill.textContent = `${qCount}`;
  el.lobbyQueuePill.classList.toggle('hidden', qCount === 0);

  if (payload.activePlayer && payload.activePlayer.status === 'ready' && game.phase === 'lobby') {
    el.readyPlayerTitle.textContent = payload.activePlayer.name;
    setPhase('ready');
  } else if (!payload.activePlayer && game.phase === 'ready') {
    setPhase('lobby');
  }
});

socket.on('host:start_from_controller', (data = {}) => {
  if (game.phase === 'playing') return;
  startRound(data.playerName || 'Peserta', false, data.initialThrow || null);
});

socket.on('host:aim', (data = {}) => {
  if (game.phase !== 'playing') return;
  game.aimAngle = Number(data.angle) || 0;
  scene3d.setAimAngle(game.aimAngle);
});

socket.on('host:throw', (data = {}) => {
  if (game.phase !== 'playing') return;
  executeThrow(Number(data.angle) || 0);
});

socket.on('round:recorded', ({ result, settings: s, questions: qs, leaderboard }) => {
  applyServerState(s, qs);
  if (leaderboard) renderLeaderboard(leaderboard);

  setPhase('result');
  el.resultHeadline.textContent = result.name;
  el.resBulbEmblem.classList.toggle('won', Boolean(result.won));

  el.resVisualDots.innerHTML = '';
  const tCorrect = Math.max(1, result.targetCorrect || settings.targetCorrect);
  for (let i = 0; i < tCorrect; i++) {
    const sp = document.createElement('span');
    sp.className = i < result.correctCount ? 'on' : '';
    el.resVisualDots.appendChild(sp);
  }

  if (result.won) {
    el.winnerTicketBox.classList.remove('hidden');
    el.resTicketCode.textContent = result.ticketCode || 'LAMP-WIN';
  } else {
    el.winnerTicketBox.classList.add('hidden');
  }

  game.autoReturnTimer = setTimeout(() => {
    if (game.phase === 'result') {
      setPhase('lobby');
      socket.emit('host:register');
    }
  }, 7500);
});

// Laptop Mouse Drag-Flick & Keyboard Controls
let dragStart = null;
canvas.addEventListener('pointerdown', (e) => {
  audio.unlock();
  if (game.phase !== 'playing' || game.transitioningQuestion || !scene3d.canThrow()) return;
  dragStart = { x: e.clientX, y: e.clientY };
});

window.addEventListener('pointermove', (e) => {
  if (!dragStart || game.phase !== 'playing' || !scene3d.canThrow()) return;
  const dx = e.clientX - dragStart.x;
  const dy = dragStart.y - e.clientY;
  if (dy > 10) {
    const angle = (Math.atan2(dx, Math.max(45, dy)) * 180) / Math.PI;
    game.aimAngle = Math.max(-48, Math.min(48, angle));
    scene3d.setAimAngle(game.aimAngle);
  } else if (Math.abs(dx) > 6) {
    game.aimAngle = Math.max(-48, Math.min(48, dx * 0.26));
    scene3d.setAimAngle(game.aimAngle);
  }
});

window.addEventListener('pointerup', (e) => {
  if (!dragStart) return;
  const dx = e.clientX - dragStart.x;
  const dy = dragStart.y - e.clientY;
  dragStart = null;

  if (game.phase !== 'playing' || game.transitioningQuestion || !scene3d.canThrow()) return;
  if (dy > 28) {
    const angle = (Math.atan2(dx, Math.max(60, dy)) * 180) / Math.PI;
    game.aimAngle = Math.max(-48, Math.min(48, angle));
    executeThrow(game.aimAngle);
  }
});

window.addEventListener('keydown', (e) => {
  if (e.target.tagName === 'INPUT' || e.target.tagName === 'SELECT' || e.target.tagName === 'TEXTAREA') return;

  if (e.key === 'p' || e.key === 'P') {
    el.adminDrawer.classList.toggle('hidden');
    return;
  }

  if (game.phase === 'ready' && e.key === 'Enter') {
    startRound(el.readyPlayerTitle.textContent || 'Peserta', false);
    return;
  }

  if (game.phase !== 'playing' || game.transitioningQuestion || !scene3d.canThrow()) return;

  if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') {
    e.preventDefault();
    game.aimAngle = Math.max(-48, game.aimAngle - 2.5);
    scene3d.setAimAngle(game.aimAngle);
  } else if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') {
    e.preventDefault();
    game.aimAngle = Math.min(48, game.aimAngle + 2.5);
    scene3d.setAimAngle(game.aimAngle);
  } else if (e.code === 'Space' || e.key === 'Enter' || e.key === 'ArrowUp' || e.key === 'w' || e.key === 'W') {
    e.preventDefault();
    executeThrow(game.aimAngle);
  }
});

// Admin Drawer Tabs & Question Editor Actions
document.querySelectorAll('.tab-btn').forEach((btn) => {
  btn.addEventListener('click', () => {
    const target = btn.getAttribute('data-tab');
    document.querySelectorAll('.tab-btn').forEach((b) => b.classList.toggle('active', b === btn));
    document.getElementById('tab-rules').classList.toggle('active', target === 'rules');
    document.getElementById('tab-questions').classList.toggle('active', target === 'questions');
  });
});

el.btnAddQuestion.addEventListener('click', () => {
  draftQuestions.push({
    id: `q_${Date.now()}`,
    question: 'Pertanyaan baru...',
    options: ['Pilihan A', 'Pilihan B', 'Pilihan C'],
    correctIndex: 0
  });
  renderQuestionEditor();
  el.questionsEditorList.scrollTop = el.questionsEditorList.scrollHeight;
});

el.btnSound.addEventListener('click', () => {
  const muted = audio.toggleMute();
  document.getElementById('icon-sound-on').classList.toggle('hidden', muted);
  document.getElementById('icon-sound-off').classList.toggle('hidden', !muted);
});

el.btnAdmin.addEventListener('click', () => el.adminDrawer.classList.toggle('hidden'));
el.btnCloseAdmin.addEventListener('click', () => el.adminDrawer.classList.add('hidden'));

el.admIpSelect.addEventListener('change', () => {
  if (!el.admCustomUrl.value.trim()) {
    refreshQrCode(el.admIpSelect.value);
  }
});

el.btnSaveAdmin.addEventListener('click', () => {
  const newSettings = {
    brandName: el.admBrand.value,
    questionsPerRound: Number(el.admQPerRound.value),
    targetCorrect: Number(el.admTargetCorrect.value),
    chancesPerQuestion: Number(el.admChances.value),
    lampsRemaining: Number(el.admLamps.value),
    difficulty: el.admDifficulty.value,
    shuffleQuestions: el.admShuffle.checked,
    customBaseUrl: el.admCustomUrl.value.trim()
  };

  socket.emit('admin:update_all', {
    settings: newSettings,
    questions: draftQuestions
  });
  refreshQrCode(newSettings.customBaseUrl || el.admIpSelect.value);
  el.adminDrawer.classList.add('hidden');
});

el.btnSkipPlayer.addEventListener('click', () => {
  socket.emit('admin:skip_player');
  setPhase('lobby');
});

el.btnResetLb.addEventListener('click', () => {
  if (window.confirm('Reset skor?')) {
    socket.emit('admin:reset_leaderboard');
  }
});

el.btnLocalPlay.addEventListener('click', () => startRound('Tamu', true));
el.btnForceStart.addEventListener('click', () => startRound(el.readyPlayerTitle.textContent || 'Peserta', false));
el.btnBackLobby.addEventListener('click', () => {
  setPhase('lobby');
  socket.emit('host:register');
});

setPhase('lobby');
refreshQrCode();

function animate() {
  requestAnimationFrame(animate);
  scene3d.update();
}
requestAnimationFrame(animate);
