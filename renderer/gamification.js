/* Gamification Engine: XP, Levels, Streaks, Achievements & Confetti */

const XP_RULES = {
  task: 25,
  weekBonus: 50,
  extra: 60,
  post: 40,
  paper: 80,
};

const LEVELS = [
  { level: 1, minXp: 0, icon: '🧫', title: 'Aprendiz Celular', subtitle: 'Primeiras linhas de código e biologia' },
  { level: 2, minXp: 200, icon: '🧬', title: 'Decodificador de DNA', subtitle: 'Dominando sequências e bases públicas' },
  { level: 3, minXp: 500, icon: '🐍', title: 'Engenheiro BioPython', subtitle: 'Construindo ferramentas com testes' },
  { level: 4, minXp: 1000, icon: '📊', title: 'Analista de Ômicas', subtitle: 'Bioestatística e transcriptômica real' },
  { level: 5, minXp: 1700, icon: '🤖', title: 'Treinador de Modelos Bio', subtitle: 'Machine Learning sem data leakage' },
  { level: 6, minXp: 2600, icon: '🔬', title: 'Explorador Estrutural', subtitle: 'AlphaFold, PDB e Protein LMs' },
  { level: 7, minXp: 3700, icon: '🧠', title: 'Arquiteto Neural', subtitle: 'PyTorch, visão e redes profundas' },
  { level: 8, minXp: 5000, icon: '🌌', title: 'Cartógrafo Single-Cell', subtitle: 'Scanpy, AnnData e atlas celulares' },
  { level: 9, minXp: 6500, icon: '📚', title: 'Cientista Aberto', subtitle: 'RAG científico, OSF e reprodutibilidade' },
  { level: 10, minXp: 8200, icon: '🏆', title: 'Referência IA & Biotech', subtitle: 'Pesquisa autoral e impacto na comunidade' },
];

const BADGES = [
  {
    id: 'first-step',
    icon: '🐣',
    title: 'Primeiro Passo',
    desc: 'Conclua sua primeira etapa no Roadmap.',
    check: (m) => m.tasksDone >= 1,
    progress: (m) => [Math.min(m.tasksDone, 1), 1],
  },
  {
    id: 'week-hero',
    icon: '⚡',
    title: 'Semana Perfeita',
    desc: 'Complete 1 semana inteira (estudo + código + entrega).',
    check: (m) => m.weeksDone >= 1,
    progress: (m) => [Math.min(m.weeksDone, 1), 1],
  },
  {
    id: 'month-master',
    icon: '🧬',
    title: 'Módulo Completo',
    desc: 'Conclua 100% de um módulo inteiro.',
    check: (m) => m.modulesDone >= 1,
    progress: (m) => [Math.min(m.modulesDone, 1), 1],
  },
  {
    id: 'lab-rat',
    icon: '🧪',
    title: 'Cientista de Lab',
    desc: 'Entregue 5 desafios extras no Laboratório.',
    check: (m) => m.extrasDone >= 5,
    progress: (m) => [Math.min(m.extrasDone, 5), 5],
  },
  {
    id: 'code-factory',
    icon: '🚀',
    title: 'Fábrica de GitHub',
    desc: 'Entregue 15 desafios extras no Laboratório.',
    check: (m) => m.extrasDone >= 15,
    progress: (m) => [Math.min(m.extrasDone, 15), 15],
  },
  {
    id: 'first-post',
    icon: '📣',
    title: 'Voz na Comunidade',
    desc: 'Publique seu primeiro post (LinkedIn / Blog / X).',
    check: (m) => m.postsDone >= 1,
    progress: (m) => [Math.min(m.postsDone, 1), 1],
  },
  {
    id: 'creator-10',
    icon: '🎙️',
    title: 'Criador Consistente',
    desc: 'Publique 10 posts técnicos ao longo da jornada.',
    check: (m) => m.postsDone >= 10,
    progress: (m) => [Math.min(m.postsDone, 10), 10],
  },
  {
    id: 'paper-owl',
    icon: '🦉',
    title: 'Leitor de Fontes Primárias',
    desc: 'Leia e fiche 3 artigos no Clube de Papers.',
    check: (m) => m.papersDone >= 3,
    progress: (m) => [Math.min(m.papersDone, 3), 3],
  },
  {
    id: 'paper-master',
    icon: '🏛️',
    title: 'Mestre dos Papers',
    desc: 'Leia e fiche 10 artigos científicos.',
    check: (m) => m.papersDone >= 10,
    progress: (m) => [Math.min(m.papersDone, 10), 10],
  },
  {
    id: 'streak-3',
    icon: '🔥',
    title: 'Em Chamas',
    desc: 'Mantenha uma ofensiva de 3 dias seguidos estudando.',
    check: (m) => m.streak >= 3,
    progress: (m) => [Math.min(m.streak, 3), 3],
  },
  {
    id: 'quarter-legend',
    icon: '🌟',
    title: 'Trimestre Lendário',
    desc: 'Conclua 12 semanas completas no Roadmap.',
    check: (m) => m.weeksDone >= 12,
    progress: (m) => [Math.min(m.weeksDone, 12), 12],
  },
  {
    id: 'bio-ai-legend',
    icon: '👑',
    title: 'Lenda Bio-AI',
    desc: 'Alcance o Nível 8+ ou 50% da trilha completa.',
    check: (m) => m.level >= 8 || m.pct >= 50,
    progress: (m) => [Math.min(m.pct, 50), 50],
  },
];

function getTodayKey() {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function shiftDateKey(dateKey, deltaDays) {
  const [y, m, d] = dateKey.split('-').map(Number);
  const dt = new Date(y, m - 1, d);
  dt.setDate(dt.getDate() + deltaDays);
  return `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, '0')}-${String(
    dt.getDate()
  ).padStart(2, '0')}`;
}

function recordActivityDay(stateObj) {
  const today = getTodayKey();
  if (!Array.isArray(stateObj.activityDays)) stateObj.activityDays = [];
  if (!stateObj.activityDays.includes(today)) {
    stateObj.activityDays.push(today);
    stateObj.activityDays.sort();
    if (stateObj.activityDays.length > 400) {
      stateObj.activityDays = stateObj.activityDays.slice(-400);
    }
  }
}

function computeStreak(activityDays) {
  if (!Array.isArray(activityDays) || !activityDays.length) return 0;
  const set = new Set(activityDays);
  const today = getTodayKey();
  let cursor = set.has(today) ? today : shiftDateKey(today, -1);
  if (!set.has(cursor)) return 0;
  let count = 0;
  while (set.has(cursor)) {
    count++;
    cursor = shiftDateKey(cursor, -1);
  }
  return count;
}

function computeGamification(stateObj, mods, allPapers) {
  const tasksDone = Object.keys(stateObj.done || {}).length;
  const totalTasks = mods.reduce((n, m) => n + m.weeks.length * 3, 0);
  const pct = totalTasks ? Math.round((100 * tasksDone) / totalTasks) : 0;

  let weeksDone = 0;
  let modulesDone = 0;
  mods.forEach((m, mi) => {
    let modTasks = 0;
    m.weeks.forEach((_, wi) => {
      const c = ['study', 'practice', 'proof'].filter(
        (k) => stateObj.done && stateObj.done[`${mi}-${wi}-${k}`]
      ).length;
      modTasks += c;
      if (c === 3) weeksDone++;
    });
    if (modTasks === m.weeks.length * 3) modulesDone++;
  });

  const extrasDone = Object.keys(stateObj.extras || {}).length;
  const postsDone = Object.keys(stateObj.posts || {}).length;
  const validPaperIds = new Set(allPapers.map((p) => p.id));
  const papersDone = Object.keys(stateObj.papers || {}).filter((id) =>
    validPaperIds.has(id)
  ).length;
  const streak = computeStreak(stateObj.activityDays || []);

  const xp =
    tasksDone * XP_RULES.task +
    weeksDone * XP_RULES.weekBonus +
    extrasDone * XP_RULES.extra +
    postsDone * XP_RULES.post +
    papersDone * XP_RULES.paper;

  let current = LEVELS[0];
  let next = LEVELS[1] || null;
  for (let i = 0; i < LEVELS.length; i++) {
    if (xp >= LEVELS[i].minXp) {
      current = LEVELS[i];
      next = LEVELS[i + 1] || null;
    }
  }

  const xpIntoLevel = xp - current.minXp;
  const xpForNext = next ? next.minXp - current.minXp : 0;
  const levelPct = next ? Math.min(100, Math.round((100 * xpIntoLevel) / xpForNext)) : 100;

  const metrics = {
    tasksDone,
    weeksDone,
    modulesDone,
    extrasDone,
    postsDone,
    papersDone,
    streak,
    pct,
    xp,
    level: current.level,
  };

  const badges = BADGES.map((b) => {
    const [cur, target] = b.progress(metrics);
    return {
      ...b,
      unlocked: b.check(metrics),
      cur,
      target,
    };
  });

  return {
    xp,
    level: current,
    nextLevel: next,
    xpIntoLevel,
    xpForNext,
    levelPct,
    streak,
    badges,
    unlockedCount: badges.filter((b) => b.unlocked).length,
    totalBadges: badges.length,
    metrics,
  };
}

function showXpPop(amount, label = '') {
  const host = document.getElementById('xpFloatHost');
  if (!host || !amount) return;
  const el = document.createElement('div');
  el.className = 'xp-float';
  el.textContent = `+${amount} XP${label ? ` · ${label}` : ''}`;
  host.appendChild(el);
  setTimeout(() => el.remove(), 2000);
}

function launchConfetti(count = 55) {
  const canvas = document.getElementById('confettiCanvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
  const colors = ['#00f5d4', '#38bdf8', '#a855f7', '#f472b6', '#fbbf24', '#34d399'];
  const particles = Array.from({ length: count }, () => ({
    x: window.innerWidth * (0.25 + Math.random() * 0.5),
    y: window.innerHeight * 0.28 + (Math.random() - 0.5) * 80,
    vx: (Math.random() - 0.5) * 11,
    vy: -4 - Math.random() * 8,
    size: 5 + Math.random() * 6,
    color: colors[Math.floor(Math.random() * colors.length)],
    rot: Math.random() * Math.PI * 2,
    vrot: (Math.random() - 0.5) * 0.25,
    alpha: 1,
  }));

  let frame = 0;
  function tick() {
    frame++;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    let alive = false;
    for (const p of particles) {
      p.x += p.vx;
      p.y += p.vy;
      p.vy += 0.28;
      p.vx *= 0.99;
      p.rot += p.vrot;
      if (frame > 35) p.alpha = Math.max(0, p.alpha - 0.025);
      if (p.alpha > 0.02 && p.y < canvas.height + 20) {
        alive = true;
        ctx.save();
        ctx.globalAlpha = p.alpha;
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.fillStyle = p.color;
        ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size * 0.65);
        ctx.restore();
      }
    }
    if (alive && frame < 110) {
      requestAnimationFrame(tick);
    } else {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
    }
  }
  requestAnimationFrame(tick);
}
