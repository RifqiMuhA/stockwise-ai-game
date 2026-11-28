const express = require('express');
const http = require('http');
const path = require('path');
const fs = require('fs');
const os = require('os');
const { Server } = require('socket.io');
const QRCode = require('qrcode');

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
  cors: { origin: '*' },
  pingInterval: 10000,
  pingTimeout: 5000
});

const PORT = process.env.PORT || 3000;
const DATA_DIR = path.join(__dirname, 'data');
const STATE_FILE = path.join(DATA_DIR, 'state.json');

if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}

const DEFAULT_QUESTIONS = [
  {
    id: 'q1',
    question: 'Apa arti dari istilah "Deadstock" dalam bisnis & gudang?',
    options: [
      'Stok barang lama yang menumpuk & sulit terjual',
      'Barang paling laris yang selalu habis tiap hari',
      'Barang pesanan khusus yang sedang dikirim kurir'
    ],
    correctIndex: 0
  },
  {
    id: 'q2',
    question: 'Dampak utama membiarkan deadstock menumpuk terlalu lama di gudang adalah...',
    options: [
      'Menambah ruang penyimpanan baru secara gratis',
      'Modal usaha terkunci & nilai barang terus menyusut',
      'Membuat perputaran arus kas semakin cepat'
    ],
    correctIndex: 1
  },
  {
    id: 'q3',
    question: 'Strategi paling efektif untuk menggerakkan stok pakaian musim lalu yang menumpuk?',
    options: [
      'Menaikkan harganya 2x lipat tanpa promosi',
      'Menyimpannya di gudang sampai 5 tahun ke depan',
      'Membuat paket bundling menarik atau flash clearance'
    ],
    correctIndex: 2
  },
  {
    id: 'q4',
    question: 'Bagaimana cara mencegah terjadinya deadstock berlebih sejak awal?',
    options: [
      'Memantau tren penjualan & peramalan stok berkala',
      'Membeli stok sebanyak mungkin tanpa cek data',
      'Menghapus pencatatan keluar-masuk barang gudang'
    ],
    correctIndex: 0
  },
  {
    id: 'q5',
    question: 'Untuk produk F&B yang mendekati masa kedaluwarsa, langkah penyelamatan terbaik adalah...',
    options: [
      'Menyembunyikannya di rak paling belakang gudang',
      'Diskon cepat (flash sale) sebelum melewati batas aman',
      'Menunggu lewat tanggal kedaluwarsa baru dijual'
    ],
    correctIndex: 1
  }
];

const DEFAULT_STATE = {
  settings: {
    brandName: 'DEADSTOCK TOSS',
    lampsRemaining: 15,
    questionsPerRound: 3,   // Ada berapa soal yang dimainkan per sesi
    targetCorrect: 2,       // Menang itu minimal benar berapa soal
    chancesPerQuestion: 2,  // Berapa kesempatan lempar tiap soal (jika meleset ke lantai)
    shuffleQuestions: true,
    difficulty: 'normal',   // 'easy' | 'normal' | 'hard'
    customBaseUrl: ''
  },
  questions: DEFAULT_QUESTIONS,
  stats: {
    totalPlayers: 0,
    totalWins: 0,
    totalCorrectAnswers: 0
  },
  leaderboard: []
};

function sanitizeQuestions(list) {
  if (!Array.isArray(list)) return JSON.parse(JSON.stringify(DEFAULT_QUESTIONS));
  const cleaned = list
    .map((item, idx) => {
      if (!item || typeof item !== 'object') return null;
      const qText = String(item.question || '').trim().slice(0, 220);
      if (!qText) return null;
      const rawOpts = Array.isArray(item.options) ? item.options : [];
      const opts = [0, 1, 2].map((i) => String(rawOpts[i] || `Opsi ${['A', 'B', 'C'][i]}`).trim().slice(0, 100) || `Opsi ${['A', 'B', 'C'][i]}`);
      let cIdx = parseInt(item.correctIndex, 10);
      if (![0, 1, 2].includes(cIdx)) cIdx = 0;
      return {
        id: String(item.id || `q_${Date.now()}_${idx}`),
        question: qText,
        options: opts,
        correctIndex: cIdx
      };
    })
    .filter(Boolean);

  return cleaned.length > 0 ? cleaned : JSON.parse(JSON.stringify(DEFAULT_QUESTIONS));
}

function normalizeSettings(rawSettings = {}, questionCount = DEFAULT_QUESTIONS.length) {
  const s = { ...DEFAULT_STATE.settings, ...rawSettings };
  s.brandName = String(s.brandName || 'DEADSTOCK TOSS').trim().slice(0, 28) || 'DEADSTOCK TOSS';
  s.lampsRemaining = Math.max(0, Math.min(999, parseInt(s.lampsRemaining, 10) || 0));
  const maxQ = Math.max(1, questionCount);
  s.questionsPerRound = Math.max(1, Math.min(maxQ, parseInt(s.questionsPerRound, 10) || Math.min(3, maxQ)));
  s.targetCorrect = Math.max(1, Math.min(s.questionsPerRound, parseInt(s.targetCorrect, 10) || Math.min(2, s.questionsPerRound)));
  s.chancesPerQuestion = Math.max(1, Math.min(10, parseInt(s.chancesPerQuestion, 10) || 2));
  s.shuffleQuestions = Boolean(s.shuffleQuestions);
  if (!['easy', 'normal', 'hard'].includes(s.difficulty)) s.difficulty = 'normal';
  s.customBaseUrl = String(s.customBaseUrl || '').trim().replace(/\/+$/, '');
  return s;
}

function loadState() {
  try {
    if (fs.existsSync(STATE_FILE)) {
      const raw = JSON.parse(fs.readFileSync(STATE_FILE, 'utf8'));
      const questions = sanitizeQuestions(raw.questions);
      const settings = normalizeSettings(raw.settings, questions.length);
      return {
        settings,
        questions,
        stats: { ...DEFAULT_STATE.stats, ...(raw.stats || {}) },
        leaderboard: Array.isArray(raw.leaderboard)
          ? raw.leaderboard.filter((e) => e && typeof e.correctCount === 'number')
          : []
      };
    }
  } catch (err) {
    console.error('State load error:', err.message);
  }
  return JSON.parse(JSON.stringify(DEFAULT_STATE));
}

let appState = loadState();

function saveState() {
  try {
    fs.writeFileSync(STATE_FILE, JSON.stringify(appState, null, 2), 'utf8');
  } catch (err) {
    console.error('State save error:', err.message);
  }
}

function getLocalIPs() {
  const interfaces = os.networkInterfaces();
  const candidates = [];

  for (const [name, list] of Object.entries(interfaces)) {
    if (!list) continue;
    for (const iface of list) {
      if (iface.family === 'IPv4' && !iface.internal) {
        const lower = name.toLowerCase();
        const isVirtual =
          lower.includes('wsl') ||
          lower.includes('docker') ||
          lower.includes('vethernet') ||
          lower.includes('vmware') ||
          lower.includes('virtualbox') ||
          iface.address.startsWith('169.254.');
        const isHotspot = iface.address.startsWith('192.168.137.');
        const isWifi = lower.includes('wi-fi') || lower.includes('wlan') || lower.includes('wireless');

        let priority = 2;
        if (isHotspot) priority = 0;
        else if (isWifi && !isVirtual) priority = 1;
        else if (isVirtual) priority = 4;

        candidates.push({
          name,
          address: iface.address,
          url: `http://${iface.address}:${PORT}`,
          isHotspot,
          isVirtual,
          priority
        });
      }
    }
  }

  candidates.sort((a, b) => a.priority - b.priority);
  if (candidates.length === 0) {
    candidates.push({
      name: 'Localhost',
      address: 'localhost',
      url: `http://localhost:${PORT}`,
      isHotspot: false,
      isVirtual: false,
      priority: 5
    });
  }
  return candidates;
}

function getControllerUrl(reqHost) {
  const custom = (appState.settings.customBaseUrl || '').trim().replace(/\/+$/, '');
  if (custom) {
    return `${custom}/c`;
  }
  const ips = getLocalIPs();
  const best = ips[0];
  if (reqHost && !reqHost.includes('localhost') && !reqHost.includes('127.0.0.1')) {
    const protocol = reqHost.includes('trycloudflare.com') || reqHost.includes('ngrok') ? 'https' : 'http';
    return `${protocol}://${reqHost}/c`;
  }
  return `${best.url}/c`;
}

app.use(express.json());
app.use('/vendor/three', express.static(path.join(__dirname, 'node_modules', 'three')));
app.use(express.static(path.join(__dirname, 'public')));

app.get(['/c', '/controller', '/play'], (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'controller.html'));
});

app.get('/api/qr', async (req, res) => {
  try {
    const ips = getLocalIPs();
    const overrideBase = (req.query.base || '').trim().replace(/\/+$/, '');
    const targetUrl = overrideBase ? `${overrideBase}/c` : getControllerUrl(req.headers.host);
    const qrDataUrl = await QRCode.toDataURL(targetUrl, {
      width: 400,
      margin: 1,
      errorCorrectionLevel: 'M',
      color: { dark: '#2B3038', light: '#FFFFFF' }
    });
    res.json({
      targetUrl,
      qrDataUrl,
      ips,
      settings: appState.settings
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

let activePlayer = null;
let playerQueue = [];
let readyTimeout = null;

function clearReadyTimer() {
  if (readyTimeout) {
    clearTimeout(readyTimeout);
    readyTimeout = null;
  }
}

function startReadyTimer() {
  clearReadyTimer();
  readyTimeout = setTimeout(() => {
    if (activePlayer && activePlayer.status === 'ready') {
      io.to(activePlayer.socketId).emit('player:kicked', { reason: 'Waktu tunggu habis.' });
      activePlayer = null;
      promoteNextInQueue();
      broadcastSessionState();
    }
  }, 45000);
}

function promoteNextInQueue() {
  if (activePlayer) return;
  while (playerQueue.length > 0) {
    const next = playerQueue.shift();
    const sock = io.sockets.sockets.get(next.socketId);
    if (sock && sock.connected) {
      activePlayer = {
        socketId: next.socketId,
        name: next.name,
        status: 'ready',
        joinedAt: Date.now()
      };
      sock.emit('player:promoted', {
        name: activePlayer.name,
        settings: appState.settings
      });
      startReadyTimer();
      break;
    }
  }
  updateQueuePositions();
}

function updateQueuePositions() {
  playerQueue.forEach((p, idx) => {
    io.to(p.socketId).emit('queue:position', {
      position: idx + 1,
      totalInQueue: playerQueue.length,
      currentPlayerName: activePlayer ? activePlayer.name : null
    });
  });
}

function buildHostPayload() {
  return {
    activePlayer,
    queue: playerQueue.map((q, i) => ({ name: q.name, position: i + 1 })),
    settings: appState.settings,
    questions: appState.questions,
    stats: appState.stats,
    leaderboard: appState.leaderboard.slice(0, 10)
  };
}

function broadcastSessionState() {
  io.to('hosts').emit('session:update', buildHostPayload());
  updateQueuePositions();
}

function generateTicketCode() {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let code = 'LAMP-';
  for (let i = 0; i < 4; i++) {
    code += chars[Math.floor(Math.random() * chars.length)];
  }
  return code;
}

io.on('connection', (socket) => {
  socket.on('host:register', () => {
    socket.join('hosts');
    socket.emit('session:update', buildHostPayload());
  });

  socket.on('player:join', (payload = {}) => {
    const cleanName = String(payload.name || 'Peserta')
      .trim()
      .replace(/\s+/g, ' ')
      .slice(0, 18) || 'Peserta';

    playerQueue = playerQueue.filter((p) => p.socketId !== socket.id);
    if (activePlayer && activePlayer.socketId === socket.id) {
      activePlayer.name = cleanName;
      socket.emit('player:promoted', {
        name: activePlayer.name,
        settings: appState.settings
      });
      broadcastSessionState();
      return;
    }

    if (!activePlayer) {
      activePlayer = {
        socketId: socket.id,
        name: cleanName,
        status: 'ready',
        joinedAt: Date.now()
      };
      socket.emit('player:promoted', {
        name: cleanName,
        settings: appState.settings
      });
      startReadyTimer();
    } else {
      playerQueue.push({
        socketId: socket.id,
        name: cleanName,
        joinedAt: Date.now()
      });
      socket.emit('queue:position', {
        position: playerQueue.length,
        totalInQueue: playerQueue.length,
        currentPlayerName: activePlayer.name
      });
    }

    broadcastSessionState();
  });

  socket.on('controller:start', () => {
    if (!activePlayer || activePlayer.socketId !== socket.id) return;
    clearReadyTimer();
    activePlayer.status = 'playing';
    io.to('hosts').emit('host:start_from_controller', {
      playerName: activePlayer.name
    });
    broadcastSessionState();
  });

  socket.on('controller:aim', (data = {}) => {
    if (!activePlayer || activePlayer.socketId !== socket.id) return;
    if (activePlayer.status !== 'playing') return;
    io.to('hosts').emit('host:aim', {
      angle: Number(data.angle) || 0
    });
  });

  socket.on('controller:throw', (data = {}) => {
    if (!activePlayer || activePlayer.socketId !== socket.id) return;
    if (activePlayer.status === 'ready') {
      clearReadyTimer();
      activePlayer.status = 'playing';
      io.to('hosts').emit('host:start_from_controller', {
        playerName: activePlayer.name,
        initialThrow: data
      });
      broadcastSessionState();
      return;
    }
    io.to('hosts').emit('host:throw', {
      angle: Number(data.angle) || 0
    });
  });

  socket.on('host:round_started', (state = {}) => {
    clearReadyTimer();
    if (activePlayer) {
      activePlayer.status = 'playing';
      io.to(activePlayer.socketId).emit('game:started', {
        ...state,
        settings: appState.settings
      });
    }
    broadcastSessionState();
  });

  socket.on('host:feedback', (feedback = {}) => {
    if (activePlayer && activePlayer.socketId) {
      io.to(activePlayer.socketId).emit('game:feedback', feedback);
    }
  });

  socket.on('host:round_finished', (result = {}) => {
    clearReadyTimer();
    const playerName = (result.playerName || (activePlayer && activePlayer.name) || 'Tamu').slice(0, 18);
    const won = Boolean(result.won);
    const correctCount = Math.max(0, parseInt(result.correctCount, 10) || 0);
    const targetCorrect = Math.max(1, parseInt(result.targetCorrect, 10) || appState.settings.targetCorrect);
    const questionsPlayed = Math.max(1, parseInt(result.questionsPlayed, 10) || appState.settings.questionsPerRound);
    const throwsUsed = Math.max(1, parseInt(result.throwsUsed, 10) || 1);
    const power = Math.min(100, Math.round((correctCount / targetCorrect) * 100));
    let ticketCode = null;

    appState.stats.totalPlayers += 1;
    appState.stats.totalCorrectAnswers += correctCount;

    if (won) {
      appState.stats.totalWins += 1;
      ticketCode = generateTicketCode();
      if (appState.settings.lampsRemaining > 0) {
        appState.settings.lampsRemaining -= 1;
      }
    }

    const entry = {
      name: playerName,
      correctCount,
      targetCorrect,
      questionsPlayed,
      throwsUsed,
      power: won ? 100 : power,
      won,
      ticketCode,
      timestamp: Date.now()
    };

    appState.leaderboard.push(entry);
    appState.leaderboard.sort((a, b) => {
      if (a.won !== b.won) return a.won ? -1 : 1;
      if (b.correctCount !== a.correctCount) return b.correctCount - a.correctCount;
      if (a.throwsUsed !== b.throwsUsed) return a.throwsUsed - b.throwsUsed;
      return b.timestamp - a.timestamp;
    });
    appState.leaderboard = appState.leaderboard.slice(0, 30);
    saveState();

    const rank = appState.leaderboard.findIndex((item) => item === entry) + 1;
    const finalPayload = {
      ...entry,
      rank: rank > 0 ? rank : null,
      lampsRemaining: appState.settings.lampsRemaining
    };

    io.to('hosts').emit('round:recorded', {
      result: finalPayload,
      settings: appState.settings,
      questions: appState.questions,
      stats: appState.stats,
      leaderboard: appState.leaderboard.slice(0, 10)
    });

    if (activePlayer && activePlayer.socketId) {
      io.to(activePlayer.socketId).emit('game:result', finalPayload);
    }

    const finishedSocketId = activePlayer ? activePlayer.socketId : null;
    setTimeout(() => {
      if (activePlayer && activePlayer.socketId === finishedSocketId) {
        activePlayer = null;
        promoteNextInQueue();
        broadcastSessionState();
      }
    }, 4500);
  });

  // Update Game Settings + Full 3-Option Question Bank
  socket.on('admin:update_all', (payload = {}) => {
    if (Array.isArray(payload.questions)) {
      appState.questions = sanitizeQuestions(payload.questions);
    }
    if (payload.settings && typeof payload.settings === 'object') {
      appState.settings = normalizeSettings(
        { ...appState.settings, ...payload.settings },
        appState.questions.length
      );
    } else {
      appState.settings = normalizeSettings(appState.settings, appState.questions.length);
    }
    saveState();
    broadcastSessionState();
  });

  socket.on('admin:skip_player', () => {
    clearReadyTimer();
    if (activePlayer) {
      io.to(activePlayer.socketId).emit('player:kicked', { reason: 'Sesi direset panitia.' });
      activePlayer = null;
    }
    promoteNextInQueue();
    broadcastSessionState();
  });

  socket.on('admin:reset_leaderboard', () => {
    appState.leaderboard = [];
    appState.stats = { totalPlayers: 0, totalWins: 0, totalCorrectAnswers: 0 };
    saveState();
    broadcastSessionState();
  });

  socket.on('disconnect', () => {
    let changed = false;
    const prevLen = playerQueue.length;
    playerQueue = playerQueue.filter((p) => p.socketId !== socket.id);
    if (playerQueue.length !== prevLen) changed = true;

    if (activePlayer && activePlayer.socketId === socket.id) {
      clearReadyTimer();
      const wasPlaying = activePlayer.status === 'playing';
      activePlayer = null;
      if (wasPlaying) {
        io.to('hosts').emit('host:controller_disconnected');
      }
      promoteNextInQueue();
      changed = true;
    }

    if (changed) {
      broadcastSessionState();
    }
  });
});

server.listen(PORT, '0.0.0.0', () => {
  const ips = getLocalIPs();
  console.log('\n======================================================');
  console.log('🗑️  DEADSTOCK QUIZ TOSS 3D — SERVER READY!');
  console.log(`🖥️  Layar Utama 3D: http://localhost:${PORT}`);
  ips.forEach((ip) => {
    console.log(`📱 Controller HP (${ip.name}): ${ip.url}/c`);
  });
  console.log('======================================================\n');
});
