/* global RES, modules, phases, extras, moduleMeta, contentPosts, curatedPapers, XP_RULES, LEVELS, recordActivityDay, computeGamification, showXpPop, launchConfetti */

const extraIds = new Set(extras.map((x) => x.id));
const postIds = new Set(contentPosts.map((p) => p.id));
const STORAGE = 'jd-bio-ai-2027-v1';
const allowed = new Set();
modules.forEach((m, mi) =>
  m.weeks.forEach((_, wi) =>
    ['study', 'practice', 'proof'].forEach((k) => allowed.add(`${mi}-${wi}-${k}`))
  )
);

const isDesktop = Boolean(window.roadmapAPI && window.roadmapAPI.isDesktop);
let state = {
  done: {},
  notes: {},
  extras: {},
  posts: {},
  postUrls: {},
  papers: {},
  paperNotes: {},
  customPapers: [],
  activityDays: [],
  theme: 'dark',
  month: 0,
};
let prevLevelNum = 1;
let prevUnlockedBadges = new Set();
let storageOK = true;
let activeMonth = 0;
let view = 'roadmap';
let activeWeek = 0;
let guideOpen = true;
let toastTimer = null;
let saveDebounceTimer = null;
let lastSavedText = '';

const $ = (id) => document.getElementById(id);
const esc = (s) =>
  String(s ?? '').replace(
    /[&<>"']/g,
    (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])
  );

function sanitize(s) {
  const x = {
    done: {},
    notes: {},
    extras: {},
    posts: {},
    postUrls: {},
    papers: {},
    paperNotes: {},
    customPapers: [],
    activityDays: [],
    theme: 'dark',
    month: 0,
  };
  if (s && typeof s === 'object') {
    if (Array.isArray(s.activityDays)) {
      x.activityDays = s.activityDays
        .filter((d) => typeof d === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(d))
        .slice(-400);
    }
    if (s.theme === 'light' || s.theme === 'dark') {
      x.theme = s.theme;
    }
    for (const [k, v] of Object.entries(s.done || {})) {
      if (allowed.has(k) && v === true) x.done[k] = true;
    }
    for (const [k, v] of Object.entries(s.notes || {})) {
      if (/^\d{1,2}$/.test(k) && Number(k) < modules.length && typeof v === 'string') {
        x.notes[k] = v.slice(0, 50000);
      }
    }
    for (const [k, v] of Object.entries(s.extras || {})) {
      if (extraIds.has(k) && v === true) x.extras[k] = true;
    }
    for (const [k, v] of Object.entries(s.posts || {})) {
      if (postIds.has(k) && v === true) x.posts[k] = true;
    }
    for (const [k, v] of Object.entries(s.postUrls || {})) {
      if (postIds.has(k) && typeof v === 'string') {
        x.postUrls[k] = v.slice(0, 500);
      }
    }
    if (Array.isArray(s.customPapers)) {
      x.customPapers = s.customPapers
        .filter((p) => p && typeof p.id === 'string' && typeof p.title === 'string')
        .slice(0, 200)
        .map((p) => ({
          id: p.id.slice(0, 60),
          month: Number.isInteger(p.month) && p.month >= 0 && p.month < modules.length ? p.month : 0,
          year: String(p.year || '').slice(0, 20),
          venue: String(p.venue || 'Adicionado').slice(0, 80),
          title: p.title.slice(0, 300),
          authors: String(p.authors || '').slice(0, 200),
          url: String(p.url || '').slice(0, 500),
          why: String(p.why || 'Artigo adicionado ao seu acervo pessoal.').slice(0, 500),
          custom: true,
        }));
    }
    const validPaperIds = new Set([
      ...curatedPapers.map((p) => p.id),
      ...x.customPapers.map((p) => p.id),
    ]);
    for (const [k, v] of Object.entries(s.papers || {})) {
      if (validPaperIds.has(k) && v === true) x.papers[k] = true;
    }
    for (const [k, v] of Object.entries(s.paperNotes || {})) {
      if (validPaperIds.has(k) && v && typeof v === 'object') {
        x.paperNotes[k] = {
          problem: String(v.problem || '').slice(0, 5000),
          method: String(v.method || '').slice(0, 5000),
          limits: String(v.limits || '').slice(0, 5000),
          insight: String(v.insight || '').slice(0, 5000),
        };
      }
    }
    if (Number.isInteger(s.month) && s.month >= 0 && s.month < modules.length) {
      x.month = s.month;
    }
  }
  return x;
}

function getAllPapers() {
  return [...curatedPapers, ...(state.customPapers || [])];
}

function toast(msg) {
  $('toast').textContent = msg;
  $('toast').classList.remove('hidden');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => $('toast').classList.add('hidden'), 3300);
}

function updateSaveIndicator(statusText) {
  lastSavedText = statusText;
  const sideSave = $('sideSaveStatus');
  if (sideSave) sideSave.textContent = statusText;
  const noteStatus = $('noteStatus');
  if (noteStatus) noteStatus.textContent = statusText;
}

async function persistNow() {
  if (isDesktop) {
    try {
      const res = await window.roadmapAPI.saveState(state);
      if (res && res.ok) {
        const time = new Date().toLocaleTimeString('pt-BR', {
          hour: '2-digit',
          minute: '2-digit',
        });
        storageOK = true;
        updateSaveIndicator(`Salvo em arquivo local às ${time}`);
      } else {
        storageOK = false;
        updateSaveIndicator('Erro ao salvar no arquivo local. Exporte um backup.');
        toast('Erro ao salvar progresso no arquivo local.');
      }
    } catch (_err) {
      storageOK = false;
      updateSaveIndicator('Erro ao salvar no arquivo local. Exporte um backup.');
    }
  } else {
    try {
      localStorage.setItem(STORAGE, JSON.stringify(state));
      storageOK = true;
      updateSaveIndicator('Salvo automaticamente neste navegador.');
    } catch (_err) {
      if (storageOK) toast('Não foi possível salvar automaticamente. Exporte o backup.');
      storageOK = false;
    }
  }
}

function save(debounced = false) {
  if (saveDebounceTimer) {
    clearTimeout(saveDebounceTimer);
    saveDebounceTimer = null;
  }
  if (debounced) {
    updateSaveIndicator('Salvando alterações...');
    saveDebounceTimer = setTimeout(() => {
      saveDebounceTimer = null;
      persistNow();
    }, 350);
  } else {
    persistNow();
  }
}

function countWeek(mi, wi) {
  return ['study', 'practice', 'proof'].filter((k) => state.done[`${mi}-${wi}-${k}`]).length;
}

function countMonth(mi) {
  return modules[mi].weeks.reduce((n, _, w) => n + countWeek(mi, w), 0);
}

function firstWeek(mi) {
  const x = modules[mi].weeks.findIndex((_, i) => countWeek(mi, i) < 3);
  return x < 0 ? 0 : x;
}

function updateProgress() {
  const total = allowed.size;
  const done = Object.keys(state.done).length;
  const pct = Math.round((100 * done) / total);
  const weeks = modules.reduce((n, m) => n + m.weeks.length, 0);
  const weeksDone = modules.reduce(
    (n, m, mi) => n + m.weeks.filter((_, wi) => countWeek(mi, wi) === 3).length,
    0
  );
  const projects = modules
    .slice(1)
    .filter((m, i) => countMonth(i + 1) === m.weeks.length * 3).length;

  $('globalPercent').textContent = `${pct}%`;
  $('globalDone').textContent = `${done} / ${total}`;
  $('weeklyDone').textContent = `${weeksDone} / ${weeks}`;

  const extraDone = Object.keys(state.extras).length;
  $('projectDone').textContent = `${projects + extraDone} / 60`;
  if ($('labDone')) {
    $('labDone').textContent = `${extraDone} / 48`;
    $('labBar').style.width = `${(100 * extraDone) / 48}%`;
  }

  const postsDone = Object.keys(state.posts).length;
  if ($('postsDone')) {
    $('postsDone').textContent = `${postsDone} / ${contentPosts.length}`;
    $('postsBar').style.width = `${(100 * postsDone) / contentPosts.length}%`;
  }
  if ($('sidePostBadge')) {
    $('sidePostBadge').textContent = `${postsDone}/${contentPosts.length}`;
  }

  const allPapers = getAllPapers();
  const papersDone = allPapers.filter((p) => state.papers[p.id]).length;
  if ($('papersTotal')) $('papersTotal').textContent = String(allPapers.length);
  if ($('papersDone')) {
    $('papersDone').textContent = `${papersDone} / ${allPapers.length}`;
    $('papersBar').style.width = allPapers.length
      ? `${(100 * papersDone) / allPapers.length}%`
      : '0%';
  }
  if ($('sidePaperBadge')) {
    $('sidePaperBadge').textContent = `${papersDone}/${allPapers.length}`;
  }

  document.querySelectorAll('[data-extra]').forEach((el) => {
    el.checked = Boolean(state.extras[el.dataset.extra]);
    const card = el.closest('.lab-project');
    if (card) card.classList.toggle('complete', el.checked);
  });

  document.querySelectorAll('[data-post]').forEach((el) => {
    el.checked = Boolean(state.posts[el.dataset.post]);
    const card = el.closest('.lab-project, .post-inline');
    if (card) card.classList.toggle('complete', el.checked);
  });

  document.querySelectorAll('[data-paper]').forEach((el) => {
    el.checked = Boolean(state.papers[el.dataset.paper]);
    const card = el.closest('.paper-card');
    if (card) card.classList.toggle('complete', el.checked);
  });

  $('globalBar').style.width = `${pct}%`;
  $('sideBar').style.width = `${pct}%`;
  $('sideProgress').textContent = `${pct}% concluído · ${done} etapas`;

  document.querySelectorAll('.month-card').forEach((el) => {
    const i = Number(el.dataset.month);
    const max = modules[i].weeks.length * 3;
    el.querySelectorAll('.segments i').forEach((bar, w) => {
      const p = countWeek(i, w);
      bar.title = `Semana ${w + 1} · ${p}/3`;
      bar.style.background = `linear-gradient(90deg,var(--accent) ${(p * 100) / 3}%,#e2eaf0 0)`;
    });
    el.querySelector('.mini i').style.width = `${(100 * countMonth(i)) / max}%`;
    el.querySelector('.mon-percent').textContent = `${Math.round((100 * countMonth(i)) / max)}%`;
  });

  document.querySelectorAll('.month-btn').forEach((el) => {
    const i = Number(el.dataset.month);
    const max = modules[i].weeks.length * 3;
    el.classList.toggle('complete', countMonth(i) === max);
    el.title = `${countMonth(i)} de ${max} etapas concluídas`;
  });

  document.querySelectorAll('.week-count').forEach((el) => {
    const wi = Number(el.dataset.week);
    el.textContent = `${countWeek(activeMonth, wi)}/3`;
  });

  const current = $('monthCompletion');
  if (current) {
    const max = modules[activeMonth].weeks.length * 3;
    current.textContent = `${countMonth(activeMonth)}/${max} etapas concluídas`;
  }

  updateGamificationUI();
}

function applyTheme() {
  const isLight = state.theme === 'light';
  document.body.classList.toggle('theme-light', isLight);
  const btn = $('themeBtn');
  if (btn) btn.textContent = isLight ? '🌙 Escuro' : '☀️ Claro';
}

function updateGamificationUI(celebrate = false) {
  const g = computeGamification(state, modules, getAllPapers());

  if ($('sideAvatar')) $('sideAvatar').textContent = g.level.icon;
  if ($('sideLevelTitle')) $('sideLevelTitle').textContent = `Nv. ${g.level.level} · ${g.level.title}`;
  if ($('sideXpText')) $('sideXpText').textContent = `${g.xp} XP · 🔥 ${g.streak} ${g.streak === 1 ? 'dia' : 'dias'}`;
  if ($('sideBar')) $('sideBar').style.width = `${g.levelPct}%`;
  if ($('sideNextXp')) $('sideNextXp').textContent = g.nextLevel ? `Próx: ${g.nextLevel.minXp} XP` : 'Nível Máximo!';
  if ($('sideBadgeCount')) $('sideBadgeCount').textContent = `${g.unlockedCount}/${g.totalBadges}`;
  if ($('topXpChip')) $('topXpChip').textContent = `⚡ ${g.xp} XP · Nv. ${g.level.level}`;
  if ($('topStreakChip')) $('topStreakChip').textContent = `🔥 ${g.streak} ${g.streak === 1 ? 'dia' : 'dias'}`;

  if (celebrate) {
    if (g.level.level > prevLevelNum) {
      launchConfetti(85);
      toast(`🎉 LEVEL UP! Você chegou ao Nível ${g.level.level}: ${g.level.icon} ${g.level.title}!`);
    }
    const newlyUnlocked = g.badges.filter((b) => b.unlocked && !prevUnlockedBadges.has(b.id));
    if (newlyUnlocked.length) {
      launchConfetti(70);
      toast(`🏆 Conquista desbloqueada: ${newlyUnlocked[0].icon} ${newlyUnlocked[0].title}!`);
    }
  }

  prevLevelNum = g.level.level;
  prevUnlockedBadges = new Set(g.badges.filter((b) => b.unlocked).map((b) => b.id));

  if (view === 'achievements') {
    renderAchievements(g);
  }
}

function renderAchievements(gData = null) {
  const g = gData || computeGamification(state, modules, getAllPapers());
  if ($('achAvatar')) $('achAvatar').textContent = g.level.icon;
  if ($('achRankLabel')) $('achRankLabel').textContent = `NÍVEL ${g.level.level} DE ${LEVELS.length} · BIO-AI QUEST`;
  if ($('achLevelTitle')) $('achLevelTitle').textContent = g.level.title;
  if ($('achSubtitle')) $('achSubtitle').textContent = g.level.subtitle;
  if ($('achXpBar')) $('achXpBar').style.width = `${g.levelPct}%`;
  if ($('achXpNow')) $('achXpNow').textContent = `${g.xp} XP acumulados`;
  if ($('achXpNext')) {
    $('achXpNext').textContent = g.nextLevel
      ? `Faltam ${g.nextLevel.minXp - g.xp} XP para ${g.nextLevel.icon} ${g.nextLevel.title}`
      : '🏆 Você atingiu o topo da jornada!';
  }
  if ($('achStreakChip')) $('achStreakChip').textContent = `🔥 ${g.streak} ${g.streak === 1 ? 'dia seguido' : 'dias seguidos'}`;
  if ($('achBadgeChip')) $('achBadgeChip').textContent = `🏆 ${g.unlockedCount} / ${g.totalBadges} conquistas`;

  if ($('badgeGrid')) {
    $('badgeGrid').innerHTML = g.badges
      .map(
        (b) => `<article class="badge-card ${b.unlocked ? 'unlocked' : 'locked'}">
          <div class="badge-icon">${b.icon}</div>
          <div class="badge-info">
            <h4>${esc(b.title)}</h4>
            <p>${esc(b.desc)}</p>
            <div class="badge-prog">${b.unlocked ? '✓ Desbloqueada!' : `Progresso: ${b.cur} / ${b.target}`}</div>
          </div>
        </article>`
      )
      .join('');
  }

  if ($('levelsTrack')) {
    $('levelsTrack').innerHTML = LEVELS.map(
      (lv) => `<div class="level-node ${g.level.level >= lv.level ? 'reached' : ''}">
        <span class="lv-icon">${lv.icon}</span>
        <strong>Nv. ${lv.level} · ${esc(lv.title)}</strong>
        <small>${lv.minXp} XP</small>
      </div>`
    ).join('');
  }
}

function buildNavigation() {
  $('sideMonths').innerHTML = modules
    .map(
      (m, i) =>
        `<button class="month-btn ${activeMonth === i ? 'active' : ''}" data-month="${i}"><span>${
          i === 0 ? 'Início · Dez/26' : esc(m.name)
        }</span><span class="done-dot"></span><span class="mon">${
          i === 0 ? '2026' : '2027'
        }</span></button>`
    )
    .join('');

  $('phases').innerHTML = phases
    .map(
      (p, i) =>
        `<button class="phase ${
          modules[activeMonth].phase === i + 1 ? 'selected' : ''
        }" data-month="${i * 3 + 1}"><small><i class="pdot" style="background:${p.color}"></i>${esc(
          p.range
        )}</small><b>${esc(p.name)}</b><span>${esc(p.desc)}</span></button>`
    )
    .join('');

  document.querySelectorAll('#phases .phase').forEach((el, n) => {
    const box = document.createElement('div');
    box.className = 'quarter';
    box.style.setProperty('--accent', phases[n].color);
    el.replaceWith(box);
    box.append(el);
    el.insertAdjacentHTML('afterbegin', `<div class="num">0${n + 1}</div>`);
    box.insertAdjacentHTML(
      'beforeend',
      modules
        .slice(1 + n * 3, 4 + n * 3)
        .map((m, j) => {
          const i = n * 3 + j;
          const meta = moduleMeta[i + 1];
          const trackTag = meta && meta.track === 'explore' ? ' · Exploração' : '';
          return `<button class="month-card ${
            activeMonth === i + 1 ? 'active' : ''
          }" data-month="${i + 1}"><small>${
            m.name
          }${trackTag} · <span class="mon-percent">0%</span></small><strong>${esc(
            m.short
          )}</strong><div class="segments">${m.weeks
            .map(() => '<i></i>')
            .join('')}</div><div hidden class="mini"><i style="width:0%"></i></div></button>`;
        })
        .join('')
    );
  });
}

function resourceLinks(links) {
  return links
    .map((k) =>
      RES[k]
        ? `<a class="resource-link" href="${esc(
            RES[k][1]
          )}" target="_blank" rel="noopener noreferrer">${esc(RES[k][0])} ↗</a>`
        : ''
    )
    .join('');
}

function checkHTML(mi, wi, key, label) {
  const id = `${mi}-${wi}-${key}`;
  return `<label class="check"><input type="checkbox" data-task="${id}" ${
    state.done[id] ? 'checked' : ''
  }><span>${esc(label)}</span></label>`;
}

function extraCard(x, compact = false) {
  const m = modules[x.month];
  const done = Boolean(state.extras[x.id]);
  return `<article class="lab-project ${compact ? 'compact' : ''} ${
    done ? 'complete' : ''
  }" data-phase="${m.phase}"><div class="lab-meta"><span class="pill">${
    compact ? 'DESAFIO EXTRA · ' : ''
  }${esc(m.name)} · S${x.week + 1}</span><span class="muted" style="font-size:11px;font-weight:bold">Porte: Pequeno · ${esc(
    x.time
  )} · ${esc(m.level)}</span></div><${compact ? 'h4' : 'h3'}>${esc(x.title)}</${
    compact ? 'h4' : 'h3'
  }><code>${esc(x.slug)}</code><p style="font-size:12px;color:var(--mute);font-weight:bold">${esc(
    x.focus
  )}</p><div class="lab-subhead">O que construir</div><p>${esc(
    x.task
  )}</p><div class="resources">${resourceLinks(
    x.refs
  )}</div><div class="lab-output"><b>Entrega no GitHub</b><p>${esc(
    x.artifact
  )}</p><b style="margin-top:5px">Critério de conclusão</b><p>${esc(
    x.verify
  )}</p></div><div class="lab-card-actions"><label class="check"><input type="checkbox" data-extra="${esc(
    x.id
  )}" ${done ? 'checked' : ''}><span>Desafio implementado, testado e documentado</span></label>${
    compact
      ? ''
      : `<button class="btn" data-month="${x.month}" data-open-week="${x.week}">Abrir semana →</button>`
  }</div></article>`;
}

function renderInlineExtra(mi, wi) {
  const x = extras.find((p) => p.month === mi && p.week === wi);
  return x ? extraCard(x, true) : '';
}

function renderInlinePost(mi, wi) {
  const p = contentPosts.find((item) => item.month === mi && item.week === wi);
  if (!p) return '';
  const done = Boolean(state.posts[p.id]);
  return `<div class="post-inline ${done ? 'complete' : ''}">
    <div class="post-inline-head">
      <span class="pill purple">POST SUGERIDO · ${esc(p.format)}</span>
      <button class="btn" style="padding:5px 10px;min-height:30px;font-size:11px" data-copy-post="${esc(
        p.id
      )}">Copiar roteiro</button>
    </div>
    <h4>${esc(p.title)}</h4>
    <p class="post-hook">“${esc(p.hook)}”</p>
    <ul class="post-outline">${p.outline.map((item) => `<li>${esc(item)}</li>`).join('')}</ul>
    <div class="post-cta"><b>CTA / Link:</b> ${esc(p.cta)}</div>
    <label class="check"><input type="checkbox" data-post="${esc(p.id)}" ${
    done ? 'checked' : ''
  }><span>Post publicado (LinkedIn / Blog / X)</span></label>
  </div>`;
}

function renderStudyGuide(mi) {
  const meta = moduleMeta[mi];
  if (!meta || !meta.guide) return '';
  const g = meta.guide;
  return `<div class="guide-card ${guideOpen ? 'open' : ''}" id="studyGuideCard">
    <button class="guide-toggle" id="toggleGuideBtn" aria-expanded="${guideOpen}">
      <div>
        <strong>Guia de Estudo Passo a Passo · ${esc(modules[mi].name)}</strong>
        <small>Setup de ambiente, capítulos exatos, roteiro prático do código e armadilhas para evitar</small>
      </div>
      <span class="chev">⌄</span>
    </button>
    <div class="guide-body">
      <div class="guide-setup"><b>1. Setup e Ambiente</b>${esc(g.setup)}</div>
      <div class="guide-grid">
        <div class="guide-col">
          <h4>2. O que estudar (exatamente)</h4>
          <ul>${g.chapters.map((c) => `<li>${esc(c)}</li>`).join('')}</ul>
        </div>
        <div class="guide-col">
          <h4>3. Roteiro do projeto prático</h4>
          <ol>${g.steps.map((s) => `<li>${esc(s)}</li>`).join('')}</ol>
        </div>
        <div class="guide-col pitfalls">
          <h4>4. Erros clássicos para evitar</h4>
          <ul>${g.pitfalls.map((p) => `<li>${esc(p)}</li>`).join('')}</ul>
        </div>
      </div>
    </div>
  </div>`;
}

function renderLab() {
  const query = ($('labSearch')?.value || '').trim().toLowerCase();
  const month = $('labMonth')?.value || 'all';
  const status = $('labStatus')?.value || 'all';

  const list = extras.filter((x) => {
    const m = modules[x.month];
    const hay = [x.title, x.slug, x.focus, x.task, x.artifact, m.name, m.level]
      .join(' ')
      .toLowerCase();
    return (
      (!query || hay.includes(query)) &&
      (month === 'all' || Number(month) === x.month) &&
      (status === 'all' || (status === 'done' ? Boolean(state.extras[x.id]) : !state.extras[x.id]))
    );
  });

  $('labCount').textContent = `${list.length} de 48 desafios exibidos`;
  $('labGrid').innerHTML = list.length
    ? list.map((x) => extraCard(x)).join('')
    : '<div class="lab-empty">Nenhum projeto corresponde aos filtros. Tente outro tema ou limpe os filtros.</div>';
}

function renderPosts() {
  const query = ($('postSearch')?.value || '').trim().toLowerCase();
  const month = $('postMonth')?.value || 'all';
  const format = $('postFormat')?.value || 'all';
  const status = $('postStatus')?.value || 'all';

  const list = contentPosts.filter((p) => {
    const m = modules[p.month];
    const hay = [p.title, p.hook, p.format, p.cta, ...p.outline, m.name, m.repo]
      .join(' ')
      .toLowerCase();
    const fmtOk =
      format === 'all' || p.format.toLowerCase().includes(format.toLowerCase());
    return (
      (!query || hay.includes(query)) &&
      (month === 'all' || Number(month) === p.month) &&
      fmtOk &&
      (status === 'all' || (status === 'done' ? Boolean(state.posts[p.id]) : !state.posts[p.id]))
    );
  });

  $('postCount').textContent = `${list.length} de ${contentPosts.length} roteiros exibidos`;
  $('postsGrid').innerHTML = list.length
    ? list
        .map((p) => {
          const m = modules[p.month];
          const done = Boolean(state.posts[p.id]);
          const savedUrl = state.postUrls[p.id] || '';
          return `<article class="lab-project ${done ? 'complete' : ''}" data-phase="${
            m.phase || 1
          }">
            <div class="lab-meta">
              <span class="pill">${esc(m.name)} · S${p.week + 1}</span>
              <span class="pill purple">${esc(p.format)}</span>
            </div>
            <h3>${esc(p.title)}</h3>
            <p class="post-hook">“${esc(p.hook)}”</p>
            <div class="lab-subhead">Roteiro do post</div>
            <ul class="post-outline">${p.outline.map((item) => `<li>${esc(item)}</li>`).join('')}</ul>
            <div class="post-cta"><b>CTA / Link:</b> ${esc(p.cta)}</div>
            <div class="post-url-row">
              <input class="post-url-input" type="url" data-post-url="${esc(
                p.id
              )}" value="${esc(savedUrl)}" placeholder="Cole aqui o link do post publicado (opcional)">
              ${
                savedUrl
                  ? `<a class="btn" style="padding:7px 10px;min-height:34px;font-size:11px" href="${esc(
                      savedUrl
                    )}" target="_blank" rel="noopener noreferrer">Abrir ↗</a>`
                  : ''
              }
            </div>
            <div class="lab-card-actions">
              <label class="check"><input type="checkbox" data-post="${esc(p.id)}" ${
            done ? 'checked' : ''
          }><span>Post publicado</span></label>
              <div style="display:flex;gap:6px">
                <button class="btn" data-copy-post="${esc(p.id)}">Copiar roteiro</button>
                <button class="btn" data-month="${p.month}" data-open-week="${p.week}">Semana →</button>
              </div>
            </div>
          </article>`;
        })
        .join('')
    : '<div class="lab-empty">Nenhum post corresponde aos filtros.</div>';
}

function renderPapers() {
  const query = ($('paperSearch')?.value || '').trim().toLowerCase();
  const status = $('paperStatus')?.value || 'all';
  const all = getAllPapers();

  const list = all.filter((p) => {
    const m = modules[p.month] || modules[0];
    const hay = [p.title, p.authors, p.venue, p.why, m.name].join(' ').toLowerCase();
    return (
      (!query || hay.includes(query)) &&
      (status === 'all' || (status === 'done' ? Boolean(state.papers[p.id]) : !state.papers[p.id]))
    );
  });

  $('paperCount').textContent = `${list.length} de ${all.length} papers exibidos`;
  $('papersGrid').innerHTML = list.length
    ? list
        .map((p) => {
          const m = modules[p.month] || modules[0];
          const done = Boolean(state.papers[p.id]);
          const notes = state.paperNotes[p.id] || {};
          return `<article class="paper-card ${done ? 'complete' : ''}">
            <div class="paper-top">
              <div>
                <div class="month-badges">
                  <span class="pill teal">${esc(m.name)}</span>
                  <span class="pill">${esc(p.venue)}${p.year ? ` · ${esc(p.year)}` : ''}</span>
                  ${p.custom ? '<span class="pill gold">Adicionado por você</span>' : ''}
                </div>
                <h3>${esc(p.title)}</h3>
                <p class="paper-authors">${esc(p.authors)}</p>
              </div>
              <div style="display:flex;gap:6px;flex-wrap:wrap">
                ${
                  p.url
                    ? `<a class="btn primary" href="${esc(
                        p.url
                      )}" target="_blank" rel="noopener noreferrer">Abrir artigo ↗</a>`
                    : ''
                }
                ${
                  p.custom
                    ? `<button class="btn danger" data-delete-paper="${esc(p.id)}">Remover</button>`
                    : ''
                }
              </div>
            </div>
            <p class="paper-why"><b>Por que ler:</b> ${esc(p.why)}</p>
            <div class="paper-notes-grid">
              <div class="paper-field">
                <label>Problema &amp; Hipótese</label>
                <textarea data-paper-note="${esc(p.id)}" data-field="problem" placeholder="Qual pergunta científica os autores tentaram responder?">${esc(
            notes.problem || ''
          )}</textarea>
              </div>
              <div class="paper-field">
                <label>Método &amp; Dados</label>
                <textarea data-paper-note="${esc(p.id)}" data-field="method" placeholder="Qual dataset, algoritmo ou experimento foi usado?">${esc(
            notes.method || ''
          )}</textarea>
              </div>
              <div class="paper-field">
                <label>Limitações &amp; Vieses</label>
                <textarea data-paper-note="${esc(p.id)}" data-field="limits" placeholder="O que o estudo NÃO prova? Tamanho amostral, generalização...">${esc(
            notes.limits || ''
          )}</textarea>
              </div>
              <div class="paper-field">
                <label>Insight para Projeto ou Post</label>
                <textarea data-paper-note="${esc(p.id)}" data-field="insight" placeholder="Como aplicar isso no seu GitHub ou explicar no LinkedIn?">${esc(
            notes.insight || ''
          )}</textarea>
              </div>
            </div>
            <div class="paper-actions">
              <label class="check"><input type="checkbox" data-paper="${esc(p.id)}" ${
            done ? 'checked' : ''
          }><span>Paper lido e fichado</span></label>
              <button class="btn" data-month="${p.month}">Ir para ${esc(m.name)} →</button>
            </div>
          </article>`;
        })
        .join('')
    : '<div class="lab-empty">Nenhum paper corresponde aos filtros.</div>';
}

function renderMonth() {
  const m = modules[activeMonth];
  const mi = activeMonth;
  const phase = m.phase ? phases[m.phase - 1] : null;
  const meta = moduleMeta[mi] || {
    track: 'core',
    trackLabel: 'Foco Principal',
    size: 'Médio',
    stack: [],
  };
  const tag = mi === 0 ? 'Semana de início' : `${m.name} de 2027 · ${phase.name}`;

  $('monthPanel').innerHTML = `<div class="card"><div class="month-head"><div class="month-title"><div class="month-badges"><span class="pill teal">${esc(
    tag
  )}</span><span class="pill ${
    meta.track === 'core' ? 'track-core' : 'track-explore'
  }">${esc(meta.trackLabel)}</span><span class="pill size-pill">Porte: ${esc(
    meta.size
  )}</span></div><h2>${esc(m.short)}</h2><p>${esc(m.desc)}</p>${
    meta.stack && meta.stack.length
      ? `<div class="stack-row">${meta.stack
          .map((s) => `<span class="stack-chip">${esc(s)}</span>`)
          .join('')}</div>`
      : ''
  }</div><div><span class="pill ${
    m.phase >= 3 ? 'purple' : m.phase === 2 ? 'gold' : 'teal'
  }">${esc(
    m.level
  )}</span><p class="muted" style="font-size:12px;margin:8px 0 0" id="monthCompletion"></p></div></div><div class="repo-strip"><div><h3>Repositório proposto</h3><strong>${esc(
    m.repo
  )}</strong><p>${
    mi === 0
      ? 'Anotações autorais e exercícios iniciais.'
      : 'Um repositório principal; evolução semanal e release no final do mês.'
  }</p></div><div><h3>Entrega do ciclo</h3><p>${esc(
    m.release
  )}</p></div></div></div>${renderStudyGuide(mi)}<div class="section-title"><div><h2>${
    mi === 0 ? 'Sessões de início' : 'Estudo + prática semanal'
  }</h2><p>${
    mi === 0
      ? 'Sessões de 45–90 min, adaptadas à semana de Natal.'
      : '2 h de estudo · 2 h de código · 2 h de projeto · 1 h de publicação por semana'
  }</p></div><button class="btn subtle" id="toggleWeeks">Expandir todas</button></div><div class="week-stack">${m.weeks
    .map(
      (w, i) =>
        `<article id="week-${i}" class="week ${
          i === activeWeek ? 'open' : ''
        }"><button class="week-header" data-week-toggle="${i}" aria-expanded="${
          i === activeWeek
        }"><span class="week-badge">${mi === 0 ? i + 1 : `S${i + 1}`}</span><span class="week-head-label"><h3>${esc(
          w.title
        )}</h3><small>${
          mi === 0 ? 'Sessão prática' : 'Conceito → código → entrega → post'
        }</small></span><span class="week-count" data-week="${i}">${countWeek(
          mi,
          i
        )}/3</span><span class="chev">⌄</span></button><div class="week-body"><div class="pair"><div class="task study"><div class="task-head"><span class="task-label">Estudo científico</span><span class="pill">${
          mi === 0 ? 'Teoria' : '2 horas'
        }</span></div><h4>Aprenda o fundamento</h4><p>${esc(
          w.study
        )}</p><div class="resources">${resourceLinks(w.links)}</div>${checkHTML(
          mi,
          i,
          'study',
          'Estudei e expliquei com minhas palavras'
        )}</div><div class="task practice"><div class="task-head"><span class="task-label">Prática computacional</span><span class="pill teal">${
          mi === 0 ? 'Código' : '4 horas'
        }</span></div><h4>Implemente o que aprendeu</h4><p>${esc(w.practice)}</p>${checkHTML(
          mi,
          i,
          'practice',
          'Executei o código e verifiquei o resultado'
        )}</div></div><div class="output"><div><h5>Entrega verificável · ${
          mi === 0 ? 'Registro' : '1 hora'
        }</h5><p>${esc(w.proof)}</p>${checkHTML(
          mi,
          i,
          'proof',
          'Documentei e registrei a entrega'
        )}</div><div><h5>Teste de compreensão</h5><p>${esc(
          w.question
        )}</p><p style="margin-top:8px;color:var(--mute);font-size:11px">Responda sem consultar IA ou material de apoio antes de considerar a etapa concluída.</p></div></div>${renderInlineExtra(
          mi,
          i
        )}${renderInlinePost(mi, i)}</div></article>`
    )
    .join('')}</div><div class="card notes"><label for="monthNotes">Minhas anotações · ${esc(
    m.name
  )}</label><textarea id="monthNotes" placeholder="O que aprendi? O que ainda preciso entender? Links para commits, resultados ou dúvidas..."></textarea><small id="noteStatus">${esc(
    lastSavedText ||
      (isDesktop
        ? 'Salvo automaticamente em data/progress.json.'
        : 'Salvo automaticamente neste navegador.')
  )}</small></div><div class="foot-actions"><button class="btn" data-month="${Math.max(
    0,
    mi - 1
  )}" ${mi === 0 ? 'disabled' : ''}>← ${
    mi === 0 ? 'Início' : esc(modules[mi - 1].name)
  }</button><button class="btn primary" data-month="${Math.min(
    modules.length - 1,
    mi + 1
  )}" ${mi === modules.length - 1 ? 'disabled' : ''}>${
    mi === modules.length - 1 ? 'Fim da trilha' : esc(modules[mi + 1].name)
  } →</button></div>`;

  $('monthNotes').value = state.notes[mi] || '';
  $('monthNotes').addEventListener('input', (e) => {
    state.notes[mi] = e.target.value;
    save(true);
  });

  const guideBtn = $('toggleGuideBtn');
  if (guideBtn) {
    guideBtn.addEventListener('click', () => {
      guideOpen = !guideOpen;
      $('studyGuideCard').classList.toggle('open', guideOpen);
      guideBtn.setAttribute('aria-expanded', String(guideOpen));
    });
  }

  $('toggleWeeks').addEventListener('click', () => {
    const cards = [...document.querySelectorAll('.week')];
    const expand = cards.some((c) => !c.classList.contains('open'));
    cards.forEach((c) => {
      c.classList.toggle('open', expand);
      c.querySelector('.week-header').setAttribute('aria-expanded', String(expand));
    });
    $('toggleWeeks').textContent = expand ? 'Recolher todas' : 'Expandir todas';
  });

  updateProgress();
}

function renderLibrary() {
  const q = ($('libSearch')?.value || '').trim().toLowerCase();
  const items = Object.values(RES).filter((r) =>
    !q || r.join(' ').toLowerCase().includes(q)
  );
  $('resourceCards').innerHTML = items.length
    ? items
        .map(
          (r) =>
            `<article class="res-card"><span class="pill">${esc(r[2])}</span><h3>${esc(
              r[0]
            )}</h3><p>${esc(r[3])}</p><a class="btn" href="${esc(
              r[1]
            )}" target="_blank" rel="noopener noreferrer">Acessar recurso ↗</a></article>`
        )
        .join('')
    : '<div class="lab-empty">Nenhum recurso encontrado para essa busca.</div>';
}

function closeMenu() {
  $('sidebar').classList.remove('open');
  $('overlay').classList.remove('open');
  $('menuBtn').setAttribute('aria-expanded', 'false');
}

function setView(v, scroll = true) {
  view = v;
  ['roadmap', 'lab', 'posts', 'papers', 'achievements', 'library', 'publishing'].forEach((x) =>
    $('view-' + x).classList.toggle('hidden', x !== v)
  );
  document
    .querySelectorAll('[data-view]')
    .forEach((b) => b.classList.toggle('active', b.dataset.view === v));
  $('breadcrumb').textContent = {
    roadmap: 'Roadmap 2027',
    lab: 'Laboratório de projetos',
    posts: 'Posts & Conteúdo',
    papers: 'Clube de Papers',
    achievements: 'Conquistas & Nível',
    library: 'Biblioteca de estudos',
    publishing: 'GitHub e pesquisa aberta',
  }[v];
  if (v === 'lab') renderLab();
  if (v === 'posts') renderPosts();
  if (v === 'papers') renderPapers();
  if (v === 'achievements') renderAchievements();
  if (v === 'library') renderLibrary();
  closeMenu();
  if (scroll) window.scrollTo({ top: 0, behavior: 'smooth' });
}

function selectMonth(idx, week = null, scroll = true) {
  if (!Number.isInteger(idx) || idx < 0 || idx >= modules.length) return;
  activeMonth = idx;
  state.month = idx;
  activeWeek = week ?? firstWeek(idx);
  save();
  setView('roadmap', false);
  buildNavigation();
  renderMonth();
  if (scroll) {
    requestAnimationFrame(() =>
      $('monthPanel').scrollIntoView({ behavior: 'smooth', block: 'start' })
    );
  }
}

function continueStudy() {
  for (let mi = 0; mi < modules.length; mi++) {
    for (let wi = 0; wi < modules[mi].weeks.length; wi++) {
      if (countWeek(mi, wi) < 3) {
        selectMonth(mi, wi, false);
        requestAnimationFrame(() =>
          $('week-' + wi).scrollIntoView({ behavior: 'smooth', block: 'start' })
        );
        return;
      }
    }
  }
  toast('Parabéns! Todas as etapas registradas estão concluídas.');
}

async function copyPostOutline(postId) {
  const p = contentPosts.find((item) => item.id === postId);
  if (!p) return;
  const text = `${p.title}\n\n${p.hook}\n\nPontos-chave:\n${p.outline
    .map((o) => `- ${o}`)
    .join('\n')}\n\n${p.cta}`;
  try {
    await navigator.clipboard.writeText(text);
    toast('Roteiro do post copiado para a área de transferência!');
  } catch (_err) {
    toast('Não foi possível copiar automaticamente.');
  }
}

async function exportProgress() {
  const payload = {
    version: 1,
    exportedAt: new Date().toISOString(),
    progress: state,
  };
  if (isDesktop) {
    const res = await window.roadmapAPI.exportBackup(payload);
    if (res && res.ok) {
      toast('Backup salvo com sucesso.');
    } else if (res && !res.canceled) {
      toast('Não foi possível exportar o backup.');
    }
    return;
  }

  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = 'progresso-roadmap-bio-ai-2027.json';
  document.body.appendChild(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
  toast('Backup do progresso exportado.');
}

async function importProgress() {
  if (isDesktop) {
    const res = await window.roadmapAPI.importBackup();
    if (!res || res.canceled) return;
    if (!res.ok) {
      toast('Arquivo inválido. Selecione um backup deste roadmap.');
      return;
    }
    const j = res.data;
    if (j?.version !== 1 || !j.progress || typeof j.progress !== 'object') {
      toast('Arquivo inválido. Selecione um backup deste roadmap.');
      return;
    }
    if (confirm('Substituir o progresso e anotações atuais pelo backup?')) {
      state = sanitize(j.progress);
      await persistNow();
      selectMonth(state.month, null, false);
      renderLab();
      renderPosts();
      renderPapers();
      toast('Backup importado e salvo em arquivo local.');
    }
    return;
  }
  $('importFile').click();
}

function bindEvents() {
  $('menuBtn').setAttribute('aria-expanded', 'false');
  $('menuBtn').addEventListener('click', () => {
    const open = $('sidebar').classList.toggle('open');
    $('overlay').classList.toggle('open', open);
    $('menuBtn').setAttribute('aria-expanded', String(open));
  });
  $('overlay').addEventListener('click', closeMenu);

  document.addEventListener('click', (e) => {
    const copyBtn = e.target.closest('[data-copy-post]');
    if (copyBtn) {
      copyPostOutline(copyBtn.dataset.copyPost);
      return;
    }
    const delPaperBtn = e.target.closest('[data-delete-paper]');
    if (delPaperBtn) {
      const pid = delPaperBtn.dataset.deletePaper;
      if (confirm('Remover este paper do seu acervo?')) {
        state.customPapers = (state.customPapers || []).filter((p) => p.id !== pid);
        delete state.papers[pid];
        delete state.paperNotes[pid];
        save();
        renderPapers();
        updateProgress();
        toast('Paper removido.');
      }
      return;
    }
    const month = e.target.closest('[data-month]');
    if (month && !month.disabled) {
      const w = month.dataset.openWeek;
      selectMonth(
        Number(month.dataset.month),
        w === undefined ? null : Number(w),
        w === undefined
      );
      if (w !== undefined) {
        requestAnimationFrame(() =>
          $('week-' + w)?.scrollIntoView({ behavior: 'smooth', block: 'start' })
        );
      }
      return;
    }
    const nav = e.target.closest('[data-view]');
    if (nav) {
      setView(nav.dataset.view);
      return;
    }
    const header = e.target.closest('[data-week-toggle]');
    if (header) {
      const card = header.closest('.week');
      const open = card.classList.toggle('open');
      header.setAttribute('aria-expanded', String(open));
      $('toggleWeeks').textContent = [...document.querySelectorAll('.week')].every((c) =>
        c.classList.contains('open')
      )
        ? 'Recolher todas'
        : 'Expandir todas';
    }
  });

  document.addEventListener('change', (e) => {
    const el = e.target;
    if (el.matches('[data-extra]') && extraIds.has(el.dataset.extra)) {
      if (el.checked) {
        state.extras[el.dataset.extra] = true;
        recordActivityDay(state);
        showXpPop(XP_RULES.extra, 'Desafio Lab');
      } else {
        delete state.extras[el.dataset.extra];
      }
      save();
      updateProgress();
      updateGamificationUI(el.checked);
      if (view === 'lab') renderLab();
      if (el.checked) toast('🧪 Desafio extra concluído! +60 XP');
      return;
    }
    if (el.matches('[data-post]') && postIds.has(el.dataset.post)) {
      if (el.checked) {
        state.posts[el.dataset.post] = true;
        recordActivityDay(state);
        showXpPop(XP_RULES.post, 'Post Publicado');
      } else {
        delete state.posts[el.dataset.post];
      }
      save();
      updateProgress();
      updateGamificationUI(el.checked);
      if (view === 'posts') renderPosts();
      if (el.checked) toast('📣 Post publicado! +40 XP de autoridade!');
      return;
    }
    if (el.matches('[data-paper]')) {
      const pid = el.dataset.paper;
      if (el.checked) {
        state.papers[pid] = true;
        recordActivityDay(state);
        showXpPop(XP_RULES.paper, 'Paper Fichado');
      } else {
        delete state.papers[pid];
      }
      save();
      updateProgress();
      updateGamificationUI(el.checked);
      if (view === 'papers') renderPapers();
      if (el.checked) toast('🦉 Paper fichado! +80 XP científico!');
      return;
    }
    if (el.matches('[data-task]') && allowed.has(el.dataset.task)) {
      if (el.checked) {
        state.done[el.dataset.task] = true;
        recordActivityDay(state);
        showXpPop(XP_RULES.task, 'Etapa');
      } else {
        delete state.done[el.dataset.task];
      }
      save();
      updateProgress();
      if (el.checked) {
        const [mi, wi] = el.dataset.task.split('-').map(Number);
        if (countWeek(mi, wi) === 3) {
          showXpPop(XP_RULES.weekBonus, 'Bônus Semana!');
          launchConfetti(48);
          toast('⚡ Semana 100% completa! +50 XP de bônus!');
        }
      }
      updateGamificationUI(el.checked);
    }
  });

  document.addEventListener('input', (e) => {
    const el = e.target;
    if (el.matches('[data-post-url]') && postIds.has(el.dataset.postUrl)) {
      state.postUrls[el.dataset.postUrl] = el.value.slice(0, 500);
      save(true);
      return;
    }
    if (el.matches('[data-paper-note]')) {
      const pid = el.dataset.paperNote;
      const field = el.dataset.field;
      if (!state.paperNotes[pid]) state.paperNotes[pid] = {};
      state.paperNotes[pid][field] = el.value.slice(0, 5000);
      save(true);
    }
  });

  $('continueBtn').addEventListener('click', continueStudy);
  $('backupBtn').addEventListener('click', exportProgress);
  $('exportBtn').addEventListener('click', exportProgress);
  $('importBtn').addEventListener('click', importProgress);

  const themeBtn = $('themeBtn');
  if (themeBtn) {
    themeBtn.addEventListener('click', () => {
      state.theme = state.theme === 'light' ? 'dark' : 'light';
      applyTheme();
      save();
    });
  }

  const openDataBtn = $('openDataDirBtn');
  if (openDataBtn && isDesktop) {
    openDataBtn.addEventListener('click', () => window.roadmapAPI.openDataFolder());
  }

  $('importFile').addEventListener('change', async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    try {
      const j = JSON.parse(await file.text());
      if (j?.version !== 1 || !j.progress || typeof j.progress !== 'object') {
        throw Error('invalid');
      }
      if (confirm('Substituir o progresso e anotações atuais pelo backup?')) {
        state = sanitize(j.progress);
        save();
        selectMonth(state.month, null, false);
        toast('Backup importado.');
      }
    } catch (_err) {
      toast('Arquivo inválido. Selecione um backup deste roadmap.');
    }
    e.target.value = '';
  });

  $('resetBtn').addEventListener('click', async () => {
    if (
      confirm(
        'Deseja limpar todo o progresso, posts, fichas de papers e anotações? Exporte um backup antes, se necessário.'
      )
    ) {
      state = {
        done: {},
        notes: {},
        extras: {},
        posts: {},
        postUrls: {},
        papers: {},
        paperNotes: {},
        customPapers: [],
        month: 0,
      };
      await persistNow();
      selectMonth(0, 0, false);
      renderLab();
      renderPosts();
      renderPapers();
      toast('Progresso limpo.');
    }
  });

  // Lab filters
  $('labMonth').innerHTML += modules
    .slice(1)
    .map((m, i) => `<option value="${i + 1}">${esc(m.name)} · ${esc(m.short)}</option>`)
    .join('');
  $('labSearch').addEventListener('input', renderLab);
  $('labMonth').addEventListener('change', renderLab);
  $('labStatus').addEventListener('change', renderLab);
  $('labClear').addEventListener('click', () => {
    $('labSearch').value = '';
    $('labMonth').value = 'all';
    $('labStatus').value = 'all';
    renderLab();
  });

  // Posts filters
  $('postMonth').innerHTML += modules
    .map((m, i) => `<option value="${i}">${esc(m.name)} · ${esc(m.short)}</option>`)
    .join('');
  $('postSearch').addEventListener('input', renderPosts);
  $('postMonth').addEventListener('change', renderPosts);
  $('postFormat').addEventListener('change', renderPosts);
  $('postStatus').addEventListener('change', renderPosts);
  $('postClear').addEventListener('click', () => {
    $('postSearch').value = '';
    $('postMonth').value = 'all';
    $('postFormat').value = 'all';
    $('postStatus').value = 'all';
    renderPosts();
  });

  // Papers filters & add form
  $('newPaperMonth').innerHTML = modules
    .map((m, i) => `<option value="${i}">${esc(m.name)} · ${esc(m.short)}</option>`)
    .join('');
  $('paperSearch').addEventListener('input', renderPapers);
  $('paperStatus').addEventListener('change', renderPapers);
  $('paperClear').addEventListener('click', () => {
    $('paperSearch').value = '';
    $('paperStatus').value = 'all';
    renderPapers();
  });
  $('paperAddForm').addEventListener('submit', (e) => {
    e.preventDefault();
    const title = $('newPaperTitle').value.trim();
    if (!title) return;
    const item = {
      id: `custom-${Date.now()}`,
      month: Number($('newPaperMonth').value) || 0,
      year: '',
      venue: 'Acervo pessoal',
      title: title.slice(0, 300),
      authors: $('newPaperAuthors').value.trim().slice(0, 200) || 'Autores não informados',
      url: $('newPaperUrl').value.trim().slice(0, 500),
      why: 'Artigo adicionado manualmente ao seu Clube de Papers.',
      custom: true,
    };
    state.customPapers = [item, ...(state.customPapers || [])];
    save();
    $('paperAddForm').reset();
    renderPapers();
    updateProgress();
    toast('Novo paper adicionado ao acervo!');
  });

  // Library search
  if ($('libSearch')) {
    $('libSearch').addEventListener('input', renderLibrary);
  }

  window.addEventListener('beforeunload', () => {
    if (saveDebounceTimer) {
      clearTimeout(saveDebounceTimer);
      persistNow();
    }
  });
}

async function init() {
  if (isDesktop) {
    try {
      const res = await window.roadmapAPI.loadState();
      if (res && res.ok && res.data) {
        state = sanitize(res.data);
      } else {
        try {
          const raw = localStorage.getItem(STORAGE);
          if (raw) {
            state = sanitize(JSON.parse(raw));
            await persistNow();
          }
        } catch (_err) {
          // Ignore
        }
      }

      const info = await window.roadmapAPI.getInfo();
      if (info && info.progressFile) {
        const pathEl = $('dataPathInfo');
        if (pathEl) pathEl.textContent = info.progressFile;
      }
      updateSaveIndicator('Sincronizado com arquivo local');
    } catch (_err) {
      storageOK = false;
      updateSaveIndicator('Falha ao carregar arquivo local.');
    }
  } else {
    try {
      const raw = localStorage.getItem(STORAGE);
      if (raw) state = sanitize(JSON.parse(raw));
    } catch (_err) {
      storageOK = false;
    }
  }

  activeMonth = state.month;
  activeWeek = firstWeek(activeMonth);
  applyTheme();
  const initG = computeGamification(state, modules, getAllPapers());
  prevLevelNum = initG.level.level;
  prevUnlockedBadges = new Set(initG.badges.filter((b) => b.unlocked).map((b) => b.id));
  bindEvents();
  buildNavigation();
  renderMonth();
  renderLibrary();
  renderLab();
  renderPosts();
  renderPapers();
  renderAchievements();
  updateProgress();

  if (!storageOK) {
    toast('Salvamento local indisponível. Exporte um backup regularmente.');
  }
}

init();
