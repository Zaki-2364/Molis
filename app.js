(() => {
  'use strict';

  const STORAGE_TASKS = 'molis_tasks_v1';
  const STORAGE_SETTINGS = 'molis_settings_v1';

  const CATEGORY_MAP = {
    kuliah: { label: '📚 Kerja/Kuliah' },
    belanja: { label: '🛍️ Belanja' },
    selfcare: { label: '🧴 Self-Care' },
    janji: { label: '💌 Janji' },
    lainnya: { label: '🎀 Lainnya' },
  };

  const DEFAULT_LOVE_NOTES = [
    'Pelan-pelan aja ya cantik, satu per satu pasti beres! 💖',
    'Jangan lupa minum air putih hari ini ya sayang 💧🌸',
    'Kamu hebat banget hari ini! Semangat terus yaa 🎀✨',
    'Kalau capek boleh istirahat sebentar, jangan dipaksa 💕',
    'Satu tugas selesai = satu langkah makin keren! 🌷💖',
  ];

  const CELEBRATION_SUBTITLES = [
    'Keren banget sayang, satu tugas selesai dengan manis 💕',
    'Yeay! Istirahat sebentar atau minum air dulu yuk 🌸',
    'Hebat banget sih kamu, makin bangga deh 💖✨',
    'Satu lagi beres! Kamu emang paling jago 🎀🌷',
  ];

  // State
  let tasks = [];
  let settings = {
    nickname: 'Cantik',
    winText: 'Selamat cantik, sudah beres!',
    customLoveNote: '',
    soundEnabled: true,
  };
  let activeTab = 'today';
  let activeCategory = 'all';
  let loveNoteIndex = 0;
  let celebrationTimer = null;

  // DOM Elements
  const greetingText = document.getElementById('greetingText');
  const loveNoteCard = document.getElementById('loveNoteCard');
  const loveNoteText = document.getElementById('loveNoteText');
  const progressCount = document.getElementById('progressCount');
  const progressFill = document.getElementById('progressFill');

  const soundToggleBtn = document.getElementById('soundToggleBtn');
  const notifToggleBtn = document.getElementById('notifToggleBtn');
  const shareWaBtn = document.getElementById('shareWaBtn');
  const settingsBtn = document.getElementById('settingsBtn');

  const dueAlertBanner = document.getElementById('dueAlertBanner');
  const dueAlertTask = document.getElementById('dueAlertTask');
  const dueAlertClose = document.getElementById('dueAlertClose');

  const taskList = document.getElementById('taskList');
  const emptyState = document.getElementById('emptyState');
  const emptyTitle = document.getElementById('emptyTitle');
  const emptyDesc = document.getElementById('emptyDesc');

  const badgeToday = document.getElementById('badgeToday');
  const badgeUpcoming = document.getElementById('badgeUpcoming');
  const badgeAll = document.getElementById('badgeAll');
  const badgeDone = document.getElementById('badgeDone');

  const taskForm = document.getElementById('taskForm');
  const taskInput = document.getElementById('taskInput');
  const inputCategory = document.getElementById('inputCategory');
  const inputDate = document.getElementById('inputDate');
  const inputTime = document.getElementById('inputTime');
  const quickTodayBtn = document.getElementById('quickTodayBtn');
  const quickTomorrowBtn = document.getElementById('quickTomorrowBtn');

  const celebrationModal = document.getElementById('celebrationModal');
  const celebrationTitle = document.getElementById('celebrationTitle');
  const celebrationSubtitle = document.getElementById('celebrationSubtitle');

  const settingsModal = document.getElementById('settingsModal');
  const closeSettingsBtn = document.getElementById('closeSettingsBtn');
  const settingNickname = document.getElementById('settingNickname');
  const settingWinText = document.getElementById('settingWinText');
  const settingLoveNote = document.getElementById('settingLoveNote');
  const testCelebrationBtn = document.getElementById('testCelebrationBtn');
  const saveSettingsBtn = document.getElementById('saveSettingsBtn');

  // Helpers
  function todayISO() {
    const now = new Date();
    const y = now.getFullYear();
    const m = String(now.getMonth() + 1).padStart(2, '0');
    const d = String(now.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
  }

  function tomorrowISO() {
    const t = new Date();
    t.setDate(t.getDate() + 1);
    const y = t.getFullYear();
    const m = String(t.getMonth() + 1).padStart(2, '0');
    const d = String(t.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
  }

  function uid() {
    return Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
  }

  function loadData() {
    try {
      const savedSettings = localStorage.getItem(STORAGE_SETTINGS);
      if (savedSettings) {
        settings = { ...settings, ...JSON.parse(savedSettings) };
      }

      const savedTasks = localStorage.getItem(STORAGE_TASKS);
      if (savedTasks) {
        tasks = JSON.parse(savedTasks);
      } else {
        // Starter sample tasks on first visit
        const today = todayISO();
        tasks = [
          {
            id: uid(),
            title: 'Minum air putih & skincare pagi 🧴✨',
            category: 'selfcare',
            date: today,
            time: '',
            completed: false,
            pinned: true,
            notified: false,
            createdAt: Date.now(),
          },
          {
            id: uid(),
            title: 'Coba centang tugas ini biar lihat efek bunga & love 🌸💖',
            category: 'lainnya',
            date: today,
            time: '',
            completed: false,
            pinned: false,
            notified: false,
            createdAt: Date.now() - 1000,
          },
        ];
        saveTasks();
      }
    } catch {
      tasks = [];
    }
  }

  function saveTasks() {
    localStorage.setItem(STORAGE_TASKS, JSON.stringify(tasks));
  }

  function saveSettings() {
    localStorage.setItem(STORAGE_SETTINGS, JSON.stringify(settings));
  }

  // Greeting & Love Note
  function updateGreeting() {
    const hour = new Date().getHours();
    let timeWord = 'Malam';
    let emoji = '🌙';
    if (hour >= 4 && hour < 11) {
      timeWord = 'Pagi';
      emoji = '🌸';
    } else if (hour >= 11 && hour < 15) {
      timeWord = 'Siang';
      emoji = '☀️';
    } else if (hour >= 15 && hour < 18) {
      timeWord = 'Sore';
      emoji = '🎀';
    }
    const name = (settings.nickname || 'Cantik').trim();
    greetingText.textContent = `Selamat ${timeWord}, ${name} ${emoji}`;
  }

  function renderLoveNote() {
    if (settings.customLoveNote && settings.customLoveNote.trim()) {
      loveNoteText.textContent = settings.customLoveNote.trim();
    } else {
      loveNoteText.textContent = DEFAULT_LOVE_NOTES[loveNoteIndex % DEFAULT_LOVE_NOTES.length];
    }
  }

  // Cute Web Audio Synthesizer (no external audio files needed)
  let audioCtx = null;
  function playCuteChime(type = 'win') {
    if (!settings.soundEnabled) return;
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;
      if (!audioCtx) audioCtx = new AudioCtx();
      if (audioCtx.state === 'suspended') audioCtx.resume();

      const notes = type === 'win'
        ? [523.25, 659.25, 783.99, 1046.5] // C5 E5 G5 C6
        : [659.25, 783.99, 659.25]; // Gentle reminder

      notes.forEach((freq, idx) => {
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, audioCtx.currentTime + idx * 0.09);

        gain.gain.setValueAtTime(0.001, audioCtx.currentTime + idx * 0.09);
        gain.gain.exponentialRampToValueAtTime(0.14, audioCtx.currentTime + idx * 0.09 + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + idx * 0.09 + 0.35);

        osc.connect(gain);
        gain.connect(audioCtx.destination);
        osc.start(audioCtx.currentTime + idx * 0.09);
        osc.stop(audioCtx.currentTime + idx * 0.09 + 0.36);
      });
    } catch {
      // Ignore audio errors on restricted devices
    }
  }

  // Canvas Celebration Particles (Sakura Petals, Hearts, Sparkles)
  const canvas = document.getElementById('celebrationCanvas');
  const ctx = canvas.getContext('2d');
  let particles = [];
  let animFrameId = null;

  function resizeCanvas() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
  }
  window.addEventListener('resize', resizeCanvas);
  resizeCanvas();

  function drawHeart(c, x, y, size, color, rotation, alpha) {
    c.save();
    c.translate(x, y);
    c.rotate(rotation);
    c.globalAlpha = alpha;
    c.fillStyle = color;
    c.beginPath();
    const s = size * 0.5;
    c.moveTo(0, s * 0.4);
    c.bezierCurveTo(-s, -s * 0.5, -s * 1.6, s * 0.6, 0, s * 1.6);
    c.bezierCurveTo(s * 1.6, s * 0.6, s, -s * 0.5, 0, s * 0.4);
    c.fill();
    c.restore();
  }

  function drawPetal(c, x, y, size, color, rotation, alpha) {
    c.save();
    c.translate(x, y);
    c.rotate(rotation);
    c.globalAlpha = alpha;
    c.fillStyle = color;
    c.beginPath();
    c.ellipse(0, 0, size * 0.45, size * 0.85, 0, 0, Math.PI * 2);
    c.fill();
    c.restore();
  }

  function spawnCelebrationParticles() {
    const colors = ['#ff4785', '#ff7aa8', '#ffb3c6', '#ffd6e4', '#ff85a1', '#fff0f5'];
    const cx = window.innerWidth / 2;
    const cy = window.innerHeight * 0.45;

    // Burst from center + rain from top
    for (let i = 0; i < 65; i++) {
      const isRain = i >= 35;
      const angle = Math.random() * Math.PI * 2;
      const speed = isRain ? 1 + Math.random() * 2.5 : 3 + Math.random() * 7;
      particles.push({
        x: isRain ? Math.random() * window.innerWidth : cx,
        y: isRain ? -20 - Math.random() * 120 : cy,
        vx: isRain ? (Math.random() - 0.5) * 1.8 : Math.cos(angle) * speed,
        vy: isRain ? 2 + Math.random() * 3 : Math.sin(angle) * speed - 2.5,
        size: 8 + Math.random() * 10,
        color: colors[Math.floor(Math.random() * colors.length)],
        type: Math.random() > 0.45 ? 'heart' : 'petal',
        rotation: Math.random() * Math.PI * 2,
        rotSpeed: (Math.random() - 0.5) * 0.12,
        alpha: 1,
        decay: 0.006 + Math.random() * 0.006,
      });
    }

    if (!animFrameId) {
      animateParticles();
    }
  }

  function animateParticles() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    particles = particles.filter((p) => p.alpha > 0.02 && p.y < canvas.height + 40);

    for (const p of particles) {
      p.x += p.vx;
      p.y += p.vy;
      p.vy += 0.08; // soft gravity
      p.vx *= 0.99;
      p.rotation += p.rotSpeed;
      p.alpha -= p.decay;

      if (p.type === 'heart') {
        drawHeart(ctx, p.x, p.y, p.size, p.color, p.rotation, Math.max(0, p.alpha));
      } else {
        drawPetal(ctx, p.x, p.y, p.size, p.color, p.rotation, Math.max(0, p.alpha));
      }
    }

    if (particles.length > 0) {
      animFrameId = requestAnimationFrame(animateParticles);
    } else {
      animFrameId = null;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
    }
  }

  function triggerCelebration() {
    playCuteChime('win');
    spawnCelebrationParticles();

    celebrationTitle.textContent = (settings.winText || 'Selamat cantik, sudah beres!').trim();
    const randomSub = CELEBRATION_SUBTITLES[Math.floor(Math.random() * CELEBRATION_SUBTITLES.length)];
    celebrationSubtitle.textContent = randomSub;

    celebrationModal.classList.remove('hidden');
    clearTimeout(celebrationTimer);
    celebrationTimer = setTimeout(() => {
      celebrationModal.classList.add('hidden');
    }, 2600);
  }

  // Filtering & Rendering
  function isTaskOverdue(task) {
    if (task.completed || !task.date) return false;
    const now = new Date();
    const today = todayISO();
    if (task.date < today) return true;
    if (task.date === today && task.time) {
      const currentHHMM = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
      return task.time < currentHHMM;
    }
    return false;
  }

  function formatTaskDate(dateStr, timeStr) {
    if (!dateStr && !timeStr) return '';
    const today = todayISO();
    const tmr = tomorrowISO();
    let dateLabel = dateStr;
    if (dateStr === today) dateLabel = 'Hari ini';
    else if (dateStr === tmr) dateLabel = 'Besok';
    else if (dateStr) {
      const [y, m, d] = dateStr.split('-');
      dateLabel = `${d}/${m}/${y}`;
    }
    return [dateLabel, timeStr ? `⏰ ${timeStr}` : ''].filter(Boolean).join(' • ');
  }

  function updateProgressAndBadges() {
    const today = todayISO();
    const todayTasks = tasks.filter((t) => !t.date || t.date <= today);
    const todayDone = todayTasks.filter((t) => t.completed).length;
    const totalToday = todayTasks.length;

    progressCount.textContent = `${todayDone} / ${totalToday} beres`;
    const pct = totalToday === 0 ? 0 : Math.round((todayDone / totalToday) * 100);
    progressFill.style.width = `${pct}%`;

    badgeToday.textContent = tasks.filter((t) => !t.completed && (!t.date || t.date <= today)).length;
    badgeUpcoming.textContent = tasks.filter((t) => !t.completed && t.date && t.date > today).length;
    badgeAll.textContent = tasks.filter((t) => !t.completed).length;
    badgeDone.textContent = tasks.filter((t) => t.completed).length;
  }

  function getFilteredTasks() {
    const today = todayISO();
    return tasks
      .filter((t) => {
        if (activeTab === 'today') return !t.completed && (!t.date || t.date <= today);
        if (activeTab === 'upcoming') return !t.completed && t.date && t.date > today;
        if (activeTab === 'all') return !t.completed;
        if (activeTab === 'done') return t.completed;
        return true;
      })
      .filter((t) => activeCategory === 'all' || t.category === activeCategory)
      .sort((a, b) => {
        if (a.pinned !== b.pinned) return a.pinned ? -1 : 1;
        return b.createdAt - a.createdAt;
      });
  }

  function renderTasks() {
    updateProgressAndBadges();
    const filtered = getFilteredTasks();
    taskList.innerHTML = '';

    if (filtered.length === 0) {
      emptyState.classList.remove('hidden');
      if (activeTab === 'done') {
        emptyTitle.textContent = 'Belum ada tugas yang selesai 🌸';
        emptyDesc.textContent = 'Yuk selesaikan satu tugas biar muncul efek bunga & love!';
      } else {
        emptyTitle.textContent = 'Yeay, belum ada tugas nih!';
        emptyDesc.textContent = 'Ketik di kolom chat bawah ya kalau ada yang mau diingetin ✨';
      }
      return;
    }

    emptyState.classList.add('hidden');

    for (const task of filtered) {
      const li = document.createElement('li');
      const overdue = isTaskOverdue(task);
      li.className = `task-item${task.completed ? ' completed' : ''}${overdue ? ' overdue' : ''}`;

      const checkBtn = document.createElement('button');
      checkBtn.className = 'task-check';
      checkBtn.type = 'button';
      checkBtn.setAttribute('aria-label', task.completed ? 'Tandai belum selesai' : 'Tandai selesai');
      checkBtn.textContent = task.completed ? '✓' : '';
      checkBtn.addEventListener('click', () => toggleTask(task.id));

      const content = document.createElement('div');
      content.className = 'task-content';

      const title = document.createElement('div');
      title.className = 'task-title';
      title.textContent = task.title;

      const meta = document.createElement('div');
      meta.className = 'task-meta';

      const catTag = document.createElement('span');
      catTag.className = 'meta-tag';
      catTag.textContent = (CATEGORY_MAP[task.category] || CATEGORY_MAP.lainnya).label;
      meta.appendChild(catTag);

      const dtText = formatTaskDate(task.date, task.time);
      if (dtText) {
        const timeTag = document.createElement('span');
        timeTag.className = `meta-tag ${overdue ? 'overdue-tag' : 'time-tag'}`;
        timeTag.textContent = overdue ? `${dtText} • Yuk pelan-pelan 🥺` : dtText;
        meta.appendChild(timeTag);
      }

      content.appendChild(title);
      content.appendChild(meta);

      const actions = document.createElement('div');
      actions.className = 'task-actions';

      const pinBtn = document.createElement('button');
      pinBtn.className = 'task-action-btn';
      pinBtn.type = 'button';
      pinBtn.title = task.pinned ? 'Lepas sematan' : 'Sematkan tugas penting';
      pinBtn.textContent = task.pinned ? '⭐' : '☆';
      pinBtn.addEventListener('click', () => togglePin(task.id));

      const delBtn = document.createElement('button');
      delBtn.className = 'task-action-btn';
      delBtn.type = 'button';
      delBtn.title = 'Hapus tugas';
      delBtn.textContent = '🗑️';
      delBtn.addEventListener('click', () => deleteTask(task.id));

      actions.appendChild(pinBtn);
      actions.appendChild(delBtn);

      li.appendChild(checkBtn);
      li.appendChild(content);
      li.appendChild(actions);
      taskList.appendChild(li);
    }
  }

  // Task Mutations
  function addTask(title, category, date, time) {
    const newTask = {
      id: uid(),
      title: title.trim(),
      category: category || 'lainnya',
      date: date || todayISO(),
      time: time || '',
      completed: false,
      pinned: false,
      notified: false,
      createdAt: Date.now(),
    };
    tasks.unshift(newTask);
    saveTasks();
    renderTasks();
  }

  function toggleTask(id) {
    const target = tasks.find((t) => t.id === id);
    if (!target) return;
    target.completed = !target.completed;
    saveTasks();
    renderTasks();
    if (target.completed) {
      triggerCelebration();
    }
  }

  function togglePin(id) {
    const target = tasks.find((t) => t.id === id);
    if (!target) return;
    target.pinned = !target.pinned;
    saveTasks();
    renderTasks();
  }

  function deleteTask(id) {
    tasks = tasks.filter((t) => t.id !== id);
    saveTasks();
    renderTasks();
  }

  // Reminder Checker (runs every 15s)
  function checkDueReminders() {
    const now = new Date();
    const today = todayISO();
    const currentHHMM = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;

    const dueTask = tasks.find(
      (t) => !t.completed && !t.notified && t.date === today && t.time && t.time <= currentHHMM
    );

    if (dueTask) {
      dueTask.notified = true;
      saveTasks();
      dueAlertTask.textContent = `${dueTask.title} (${dueTask.time})`;
      dueAlertBanner.classList.remove('hidden');
      playCuteChime('reminder');

      if ('Notification' in window && Notification.permission === 'granted') {
        new Notification('Molis 🌸 Pengingat Cantik', {
          body: `Waktunya: ${dueTask.title}`,
          icon: './icon.svg',
        });
      }
    }
  }

  // Event Listeners
  taskForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const val = taskInput.value.trim();
    if (!val) return;
    addTask(val, inputCategory.value, inputDate.value, inputTime.value);
    taskInput.value = '';
    inputTime.value = '';
    taskInput.focus();
  });

  quickTodayBtn.addEventListener('click', () => {
    inputDate.value = todayISO();
  });

  quickTomorrowBtn.addEventListener('click', () => {
    inputDate.value = tomorrowISO();
  });

  document.querySelectorAll('.tab-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.tab-btn').forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      activeTab = btn.dataset.tab;
      renderTasks();
    });
  });

  document.querySelectorAll('.cat-pill').forEach((pill) => {
    pill.addEventListener('click', () => {
      document.querySelectorAll('.cat-pill').forEach((p) => p.classList.remove('active'));
      pill.classList.add('active');
      activeCategory = pill.dataset.cat;
      renderTasks();
    });
  });

  loveNoteCard.addEventListener('click', () => {
    if (settings.customLoveNote && settings.customLoveNote.trim()) return;
    loveNoteIndex = (loveNoteIndex + 1) % DEFAULT_LOVE_NOTES.length;
    renderLoveNote();
  });

  dueAlertClose.addEventListener('click', () => {
    dueAlertBanner.classList.add('hidden');
  });

  // Sound Toggle
  function updateSoundBtn() {
    soundToggleBtn.textContent = settings.soundEnabled ? '🔊' : '🔇';
    soundToggleBtn.classList.toggle('muted', !settings.soundEnabled);
  }
  soundToggleBtn.addEventListener('click', () => {
    settings.soundEnabled = !settings.soundEnabled;
    saveSettings();
    updateSoundBtn();
  });

  // Notification Toggle
  function updateNotifBtn() {
    if (!('Notification' in window)) {
      notifToggleBtn.style.display = 'none';
      return;
    }
    const granted = Notification.permission === 'granted';
    notifToggleBtn.classList.toggle('muted', !granted);
    notifToggleBtn.title = granted ? 'Notifikasi aktif' : 'Klik untuk aktifkan notifikasi pengingat';
  }
  notifToggleBtn.addEventListener('click', async () => {
    if (!('Notification' in window)) return;
    if (Notification.permission !== 'granted') {
      await Notification.requestPermission();
      updateNotifBtn();
    }
  });

  // Share to WhatsApp
  shareWaBtn.addEventListener('click', () => {
    const doneTasks = tasks.filter((t) => t.completed);
    const pendingTasks = tasks.filter((t) => !t.completed);
    const lines = [`*Laporan Molis 🌸 (${settings.nickname || 'Cantik'})*`];
    if (doneTasks.length > 0) {
      lines.push('\n✅ *Sudah Beres:*');
      doneTasks.slice(0, 10).forEach((t) => lines.push(`• ${t.title}`));
    }
    if (pendingTasks.length > 0) {
      lines.push('\n📝 *Masih Dikerjain:*');
      pendingTasks.slice(0, 10).forEach((t) => lines.push(`• ${t.title}`));
    }
    if (doneTasks.length === 0 && pendingTasks.length === 0) {
      lines.push('\nBelum ada tugas hari ini 💖');
    }
    const url = `https://wa.me/?text=${encodeURIComponent(lines.join('\n'))}`;
    window.open(url, '_blank', 'noopener');
  });

  // Settings Modal
  settingsBtn.addEventListener('click', () => {
    settingNickname.value = settings.nickname || 'Cantik';
    settingWinText.value = settings.winText || 'Selamat cantik, sudah beres!';
    settingLoveNote.value = settings.customLoveNote || '';
    settingsModal.classList.remove('hidden');
  });

  closeSettingsBtn.addEventListener('click', () => {
    settingsModal.classList.add('hidden');
  });

  settingsModal.addEventListener('click', (e) => {
    if (e.target === settingsModal) settingsModal.classList.add('hidden');
  });

  testCelebrationBtn.addEventListener('click', () => {
    settings.winText = settingWinText.value.trim() || 'Selamat cantik, sudah beres!';
    settingsModal.classList.add('hidden');
    triggerCelebration();
  });

  saveSettingsBtn.addEventListener('click', () => {
    settings.nickname = settingNickname.value.trim() || 'Cantik';
    settings.winText = settingWinText.value.trim() || 'Selamat cantik, sudah beres!';
    settings.customLoveNote = settingLoveNote.value.trim();
    saveSettings();
    updateGreeting();
    renderLoveNote();
    settingsModal.classList.add('hidden');
  });

  // Register Service Worker for PWA
  if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
      navigator.serviceWorker.register('./sw.js').catch(() => {});
    });
  }

  // Init
  inputDate.value = todayISO();
  loadData();
  updateGreeting();
  renderLoveNote();
  updateSoundBtn();
  updateNotifBtn();
  renderTasks();
  setInterval(checkDueReminders, 15000);
})();
