// LOST SIGNAL — game engine (vanilla JS, works from file://)
(() => {
  "use strict";

  // ------------------------------------------------------------------ utils
  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];
  const app = $("#app");
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const shuffle = (a) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const norm = (s) => String(s).toLowerCase().replace(/[’‘`]/g, "'").replace(/[.,!?;:"«»—–-]/g, " ").replace(/\s+/g, " ").trim();
  function lev(a, b) {
    const m = a.length, n = b.length, d = Array.from({ length: m + 1 }, (_, i) => [i, ...Array(n).fill(0)]);
    for (let j = 1; j <= n; j++) d[0][j] = j;
    for (let i = 1; i <= m; i++) for (let j = 1; j <= n; j++)
      d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    return d[m][n];
  }
  const today = () => new Date().toISOString().slice(0, 10);

  // ------------------------------------------------------------------ save
  const SAVE_KEY = "lostsignal.save.v1";
  const defaultSave = () => ({
    done: {}, crystals: 0, words: {}, mistakes: [], endings: [],
    streak: { count: 0, last: null },
    settings: { rate: 0.9, ru: true, autoplay: true, sound: true },
  });
  let save;
  try { save = Object.assign(defaultSave(), JSON.parse(localStorage.getItem(SAVE_KEY) || "{}")); }
  catch { save = defaultSave(); }
  save.settings = Object.assign(defaultSave().settings, save.settings);
  const persist = () => { try { localStorage.setItem(SAVE_KEY, JSON.stringify(save)); } catch {} };

  function touchStreak() {
    const t = today();
    if (save.streak.last === t) return;
    const y = new Date(Date.now() - 864e5).toISOString().slice(0, 10);
    save.streak.count = save.streak.last === y ? save.streak.count + 1 : 1;
    save.streak.last = t;
  }

  // flat mission list for unlocking
  const ALL = [];
  CHAPTERS.forEach((ch, ci) => ch.missions.forEach((m, mi) => ALL.push({ ch, ci, m, mi })));
  const isUnlocked = (m) => { const i = ALL.findIndex((x) => x.m === m); return i === 0 || !!save.done[ALL[i - 1].m.id]; };
  const partOf = (id) => SHIP_PARTS.find((p) => p.id === id);

  // ------------------------------------------------------------------ audio
  let actx;
  function tone(freq, dur = 0.12, type = "sine", vol = 0.08, delay = 0) {
    if (!save.settings.sound) return;
    try {
      actx = actx || new (window.AudioContext || window.webkitAudioContext)();
      const o = actx.createOscillator(), g = actx.createGain(), t = actx.currentTime + delay;
      o.type = type; o.frequency.setValueAtTime(freq, t);
      g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      o.connect(g).connect(actx.destination); o.start(t); o.stop(t + dur + 0.02);
    } catch {}
  }
  const sfx = {
    click: () => tone(660, 0.05, "square", 0.03),
    good: () => { tone(660, 0.1, "triangle"); tone(990, 0.16, "triangle", 0.08, 0.09); },
    bad: () => { tone(180, 0.22, "sawtooth", 0.06); tone(140, 0.25, "sawtooth", 0.05, 0.1); },
    win: () => [523, 659, 784, 1046].forEach((f, i) => tone(f, 0.22, "triangle", 0.08, i * 0.12)),
    lose: () => [400, 300, 200].forEach((f, i) => tone(f, 0.3, "sawtooth", 0.05, i * 0.18)),
    tick: () => tone(1200, 0.03, "square", 0.02),
  };

  // ------------------------------------------------------------------ speech
  let voice = null;
  function pickVoice() {
    const vs = (window.speechSynthesis && speechSynthesis.getVoices()) || [];
    const en = vs.filter((v) => /^en[-_]/i.test(v.lang));
    const pref = ["Samantha", "Ava", "Allison", "Daniel", "Karen", "Google US English", "Alex"];
    voice = pref.map((n) => en.find((v) => v.name.includes(n))).find(Boolean) || en.find((v) => /en[-_]US/i.test(v.lang)) || en[0] || null;
  }
  if (window.speechSynthesis) { pickVoice(); speechSynthesis.onvoiceschanged = pickVoice; }
  function speak(text, rate) {
    if (!window.speechSynthesis) return;
    speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.lang = "en-US"; if (voice) u.voice = voice;
    u.rate = rate || save.settings.rate;
    speechSynthesis.speak(u);
  }
  const hush = () => { if (window.speechSynthesis) speechSynthesis.cancel(); };
  const Recog = window.SpeechRecognition || window.webkitSpeechRecognition;

  // ------------------------------------------------------------------ background starfield
  (function stars() {
    const c = $("#stars"), x = c.getContext("2d"); let S = [];
    const resize = () => { c.width = innerWidth * devicePixelRatio; c.height = innerHeight * devicePixelRatio;
      S = Array.from({ length: 160 }, () => ({ x: Math.random() * c.width, y: Math.random() * c.height, z: Math.random() * 1.5 + 0.3 })); };
    resize(); addEventListener("resize", resize);
    (function loop() {
      x.clearRect(0, 0, c.width, c.height);
      for (const s of S) {
        s.y += s.z * 0.25 * devicePixelRatio; if (s.y > c.height) { s.y = 0; s.x = Math.random() * c.width; }
        x.globalAlpha = 0.35 + s.z * 0.35; x.fillStyle = "#cfe9ff";
        x.fillRect(s.x, s.y, s.z * devicePixelRatio, s.z * devicePixelRatio);
      }
      requestAnimationFrame(loop);
    })();
  })();

  // ------------------------------------------------------------------ keyboard
  let keyHandler = null;
  document.addEventListener("keydown", (e) => { if (keyHandler) keyHandler(e); });

  function render(html) { stopTimer(); keyHandler = null; app.innerHTML = html; app.scrollTop = 0; }

  // ------------------------------------------------------------------ TITLE
  function titleScreen() {
    render(`
      <div class="screen title-screen">
        <div class="logo glitch" data-text="LOST SIGNAL">LOST SIGNAL</div>
        <div class="subtitle">Выживи на чужой планете. Выучи английский.</div>
        <div class="planet"></div>
        <button class="btn primary big" id="start">${Object.keys(save.done).length ? "▶ Продолжить" : "▶ Начать игру"}</button>
        <div class="row">
          <button class="btn ghost" id="settings">⚙️ Настройки</button>
        </div>
        <div class="hint">Подсказка: включи звук 🔊 — в игре много аудирования</div>
      </div>`);
    $("#start").onclick = () => { sfx.click(); speak("Signal found. Welcome, pilot."); mapScreen(); };
    $("#settings").onclick = () => settingsScreen(titleScreen);
    keyHandler = (e) => { if (e.key === "Enter") $("#start").click(); };
  }

  // ------------------------------------------------------------------ MAP
  function mapScreen() {
    const repaired = SHIP_PARTS.filter((p) => ALL.some((a) => a.m.part === p.id && save.done[a.m.id]));
    const pct = Math.round((repaired.length / SHIP_PARTS.length) * 100);
    const wordsCount = Object.keys(save.words).length;
    let html = `
      <div class="screen map-screen">
        <header class="topbar">
          <div class="brand">LOST SIGNAL</div>
          <div class="stats">
            <span title="Кристаллы">💎 ${save.crystals}</span>
            <span title="Дней подряд">🔥 ${save.streak.count}</span>
            <span title="Выучено слов">📖 ${wordsCount}</span>
          </div>
        </header>
        <section class="ship-panel">
          <div class="ship-head"><span>Корабль «Kestrel»</span><span>${pct}%</span></div>
          <div class="bar"><div style="width:${pct}%"></div></div>
          <div class="parts">${SHIP_PARTS.map((p) => `<div class="part ${repaired.includes(p) ? "on" : ""}" title="${esc(p.name)}">${p.icon}</div>`).join("")}</div>
        </section>
        <div class="row tools">
          <button class="btn ghost" id="codex">📖 Словарь</button>
          <button class="btn ghost" id="review" ${save.mistakes.length ? "" : "disabled"}>🔧 Работа над ошибками ${save.mistakes.length ? `(${save.mistakes.length})` : ""}</button>
          <button class="btn ghost" id="settings">⚙️</button>
        </div>`;
    CHAPTERS.forEach((ch, ci) => {
      const chOpen = isUnlocked(ch.missions[0]);
      html += `
        <section class="chapter ${chOpen ? "" : "locked"}" style="--c:${ch.color}">
          <div class="chapter-head">
            <span class="level">${ch.level}</span>
            <div><div class="ch-title">Глава ${ci + 1}. ${esc(ch.title)} <span class="en">${esc(ch.titleEn)}</span></div>
            <div class="ch-blurb">${chOpen ? esc(ch.blurb) : "🔒 Пройди предыдущую главу"}</div></div>
          </div>
          <div class="missions">
            ${ch.missions.map((m, mi) => {
              const open = isUnlocked(m), st = save.done[m.id] || 0;
              return `<button class="mission ${open ? "" : "locked"} ${st ? "done" : ""} ${m.boss ? "boss" : ""}" data-c="${ci}" data-m="${mi}" ${open ? "" : "disabled"}>
                <div class="m-icon">${open ? (m.boss ? "☠️" : partOf(m.part).icon) : "🔒"}</div>
                <div class="m-title">${esc(m.title)}</div>
                <div class="m-ru">${esc(m.ru)}</div>
                <div class="m-stars">${[1, 2, 3].map((i) => (i <= st ? "★" : "☆")).join("")}</div>
              </button>`;
            }).join("")}
          </div>
        </section>`;
    });
    if (save.endings.length) html += `<div class="endings-got">Открытые концовки: ${save.endings.map(esc).join(", ")}</div>`;
    html += `</div>`;
    render(html);
    $$(".mission:not(.locked)").forEach((b) => (b.onclick = () => { sfx.click(); briefing(+b.dataset.c, +b.dataset.m); }));
    $("#codex").onclick = codexScreen;
    $("#review").onclick = startReview;
    $("#settings").onclick = () => settingsScreen(mapScreen);
  }

  // ------------------------------------------------------------------ BRIEFING
  function briefing(ci, mi) {
    const ch = CHAPTERS[ci], m = ch.missions[mi], part = partOf(m.part);
    render(`
      <div class="screen briefing" style="--c:${ch.color}">
        <div class="level-badge">${ch.level} · Миссия ${mi + 1}</div>
        <h1>${esc(m.title)}</h1>
        <div class="ru-title">${esc(m.ru)}</div>
        <div class="brief-card">
          <div><b>Награда:</b> ${part.icon} ${esc(part.name)}</div>
          <div><b>Грамматика:</b> ${esc(m.grammar)}</div>
          <div><b>Новые слова:</b> ${m.words.map((w) => `<span class="chip">${esc(w[0])}</span>`).join(" ")}</div>
          ${m.boss ? `<div class="warn">⏱ Испытание на время: ${m.timeLimit} сек. Верный ответ +4 сек, ошибка −8 сек.</div>` : `<div><b>Батарея:</b> 🔋🔋🔋 — 3 ошибки, и миссия провалена</div>`}
        </div>
        <div class="row">
          <button class="btn ghost" id="back">← Карта</button>
          <button class="btn primary" id="go">Начать ▶</button>
        </div>
      </div>`);
    $("#back").onclick = mapScreen;
    $("#go").onclick = () => { sfx.click(); dialog(m.intro, () => startMission(ci, mi)); };
    keyHandler = (e) => { if (e.key === "Enter") $("#go").click(); if (e.key === "Escape") mapScreen(); };
  }

  // ------------------------------------------------------------------ DIALOG
  function dialog(lines, onDone) {
    let i = 0;
    const show = () => {
      const l = lines[i], c = CHARACTERS[l.who];
      render(`
        <div class="screen dialog-screen">
          <div class="dlg" style="--c:${c.color}">
            <div class="avatar">${c.avatar}</div>
            <div class="bubble">
              <div class="who">${esc(c.name)} <span>${esc(c.role)}</span></div>
              <div class="en-line" id="en"></div>
              <div class="ru-line ${save.settings.ru ? "" : "hidden"}" id="ru">${esc(l.ru)}</div>
              <div class="dlg-actions">
                <button class="icon-btn" id="say" title="Прослушать">🔊</button>
                <button class="icon-btn" id="tr" title="Перевод">RU</button>
                <span class="counter">${i + 1}/${lines.length}</span>
                <button class="btn primary" id="next">${i < lines.length - 1 ? "Далее →" : "Продолжить ▶"}</button>
              </div>
            </div>
          </div>
          <button class="skip" id="skip">Пропустить диалог »</button>
        </div>`);
      // typewriter
      const el = $("#en"); let k = 0; const txt = l.en;
      const tw = setInterval(() => { k += 2; el.textContent = txt.slice(0, k); if (k % 6 === 0) sfx.tick(); if (k >= txt.length) { el.textContent = txt; clearInterval(tw); } }, 22);
      if (save.settings.autoplay) speak(l.en);
      $("#say").onclick = () => speak(l.en);
      $("#tr").onclick = () => $("#ru").classList.toggle("hidden");
      const next = () => { clearInterval(tw); i++; if (i < lines.length) show(); else { hush(); onDone(); } };
      $("#next").onclick = next;
      $("#skip").onclick = () => { clearInterval(tw); hush(); onDone(); };
      keyHandler = (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); next(); } };
    };
    show();
  }

  // ------------------------------------------------------------------ MISSION RUN
  let run = null, timerId = null;
  function stopTimer() { if (timerId) { clearInterval(timerId); timerId = null; } }

  function startMission(ci, mi) {
    const m = CHAPTERS[ci].missions[mi];
    run = {
      mode: "mission", ci, mi, m,
      items: m.tasks.map((t, ti) => ({ t, key: `${ci}.${mi}.${ti}` })),
      queue: m.tasks.map((_, i) => i), pos: 0, total: m.tasks.length, solved: 0,
      lives: 3, mistakes: 0, combo: 0, earned: 0,
      timeLeft: m.boss ? m.timeLimit : null,
    };
    touchStreak(); persist();
    nextTask();
  }

  function startReview() {
    const keys = shuffle(save.mistakes).slice(0, 10);
    const items = keys.map((key) => { const [ci, mi, ti] = key.split(".").map(Number); const t = CHAPTERS[ci]?.missions[mi]?.tasks[ti]; return t && { t, key }; }).filter(Boolean);
    if (!items.length) { save.mistakes = []; persist(); return mapScreen(); }
    run = { mode: "review", items, queue: items.map((_, i) => i), pos: 0, total: items.length, solved: 0, lives: 99, mistakes: 0, combo: 0, earned: 0, timeLeft: null, m: { title: "Работа над ошибками", words: [] } };
    touchStreak(); persist();
    nextTask();
  }

  function hud() {
    const pct = Math.round((run.solved / run.total) * 100);
    let energy;
    if (run.timeLeft !== null) energy = `<div class="timer"><div id="tbar" style="width:${Math.min(100, (run.timeLeft / run.m.timeLimit) * 100)}%"></div><span id="tnum">${Math.ceil(run.timeLeft)}s</span></div>`;
    else if (run.mode === "review") energy = `<span class="mode-tag">🔧 Ошибки</span>`;
    else energy = `<div class="lives">${[0, 1, 2].map((i) => `<span class="${i < run.lives ? "" : "off"}">🔋</span>`).join("")}</div>`;
    return `<header class="task-hud">
      <button class="icon-btn" id="quit" title="Выйти">✕</button>
      <div class="progress"><div style="width:${pct}%"></div></div>
      ${energy}
      ${run.combo >= 2 ? `<span class="combo">x${run.combo}🔥</span>` : ""}
    </header>`;
  }

  function startTimer() {
    if (run.timeLeft === null || timerId) return;
    let last = performance.now();
    timerId = setInterval(() => {
      const now = performance.now(); run.timeLeft -= (now - last) / 1000; last = now;
      const b = $("#tbar"), n = $("#tnum");
      if (b) { b.style.width = Math.max(0, (run.timeLeft / run.m.timeLimit) * 100) + "%"; b.classList.toggle("low", run.timeLeft < 15); }
      if (n) n.textContent = Math.max(0, Math.ceil(run.timeLeft)) + "s";
      if (run.timeLeft <= 0) { stopTimer(); failMission("Батарея разряжена — время вышло!"); }
    }, 100);
  }

  function nextTask() {
    if (run.pos >= run.queue.length) return finishMission();
    const item = run.items[run.queue[run.pos]], t = item.t;
    const body = TASKS[t.type](t);
    const wasTimer = timerId; timerId = null; if (wasTimer) clearInterval(wasTimer);
    render(`<div class="screen task-screen">${hud()}<main class="task">${body.html}</main><footer class="feedback" id="fb"></footer></div>`);
    $("#quit").onclick = () => { if (confirm("Выйти из миссии? Прогресс миссии будет потерян.")) { hush(); mapScreen(); } };
    startTimer();
    let answered = false;
    const done = (ok, info = {}) => {
      if (answered) return; answered = true;
      resolveAnswer(item, ok, info);
    };
    body.mount(done);
    const baseKey = keyHandler;
    keyHandler = (e) => {
      if (answered) { if (e.key === "Enter") { e.preventDefault(); $("#cont") && $("#cont").click(); } return; }
      if (e.key === "Escape") return $("#quit").click();
      baseKey && baseKey(e);
    };
  }

  function resolveAnswer(item, ok, info) {
    const t = item.t;
    $$(".task button, .task input").forEach((b) => (b.disabled = true));
    if (ok) {
      sfx.good(); run.combo++; run.solved++;
      const gain = 10 + Math.min(run.combo - 1, 5) * 2;
      run.earned += run.mode === "review" ? 5 : gain;
      if (run.timeLeft !== null) run.timeLeft = Math.min(run.m.timeLimit, run.timeLeft + 4);
      if (run.mode === "review") save.mistakes = save.mistakes.filter((k) => k !== item.key);
    } else {
      sfx.bad(); run.combo = 0; run.mistakes++;
      if (!save.mistakes.includes(item.key)) save.mistakes.push(item.key);
      if (run.timeLeft !== null) run.timeLeft -= 8;
      else if (run.mode !== "review") run.lives--;
      run.queue.push(run.queue[run.pos]); // retry later
      $(".task-screen").classList.add("shake");
      $$(".lives span").forEach((el, i) => el.classList.toggle("off", i >= run.lives));
    }
    persist();
    const correctText = info.correct ?? answerText(t);
    const fb = $("#fb");
    fb.className = "feedback show " + (ok ? "ok" : "bad");
    fb.innerHTML = `
      <div class="fb-text">
        <div class="fb-title">${ok ? (info.note || pickPraise()) : "Не совсем…"}</div>
        ${!ok || info.showAnswer ? `<div class="fb-answer">Правильно: <b>${esc(correctText)}</b> <button class="icon-btn small" id="fbsay">🔊</button></div>` : ""}
        ${t.ru && t.type !== "build" ? `<div class="fb-ru">💡 ${esc(t.ru)}</div>` : ""}
      </div>
      <button class="btn ${ok ? "primary" : "danger"}" id="cont">Дальше →</button>`;
    if ($("#fbsay")) $("#fbsay").onclick = () => speak(correctText);
    if (ok && info.speakAfter) speak(info.speakAfter);
    $("#cont").focus();
    $("#cont").onclick = () => {
      if (!ok && run.lives <= 0) return failMission("Батарея разряжена — слишком много ошибок.");
      if (run.timeLeft !== null && run.timeLeft <= 0) return failMission("Батарея разряжена — время вышло!");
      run.pos++; nextTask();
    };
  }

  const PRAISE = ["Отлично! 🚀", "Верно! ✨", "Great job! 💎", "Точно в цель! 🎯", "Excellent! ⚡", "Так держать! 🛰️"];
  const pickPraise = () => PRAISE[Math.floor(Math.random() * PRAISE.length)];
  function answerText(t) {
    if (t.type === "fill") return t.text.replace("___", t.answer);
    if (t.type === "choice") return t.options[t.answer];
    if (t.type === "speak") return t.phrase;
    return t.answer;
  }

  function failMission(reason) {
    stopTimer(); sfx.lose(); hush();
    const r = run;
    render(`
      <div class="screen result fail">
        <div class="big-icon">🪫</div>
        <h1>Миссия провалена</h1>
        <p>${esc(reason)}</p>
        <p class="dim">ARIA: “Don't give up, pilot. Try again!”</p>
        <div class="row">
          <button class="btn ghost" id="map">Карта</button>
          <button class="btn primary" id="retry">Ещё раз ↻</button>
        </div>
      </div>`);
    speak("Don't give up, pilot. Try again!");
    $("#map").onclick = mapScreen;
    $("#retry").onclick = () => startMission(r.ci, r.mi);
    keyHandler = (e) => { if (e.key === "Enter") $("#retry").click(); };
  }

  function finishMission() {
    stopTimer();
    if (run.mode === "review") {
      save.crystals += run.earned; persist(); sfx.win();
      render(`<div class="screen result"><div class="big-icon">🔧</div><h1>Ошибки исправлены!</h1>
        <p>+${run.earned} 💎 · осталось ошибок: ${save.mistakes.length}</p>
        <button class="btn primary" id="map">На карту</button></div>`);
      $("#map").onclick = mapScreen; keyHandler = (e) => { if (e.key === "Enter") mapScreen(); };
      return;
    }
    const r = run, m = r.m;
    const after = () => (m.endings ? chooseEnding(r) : resultScreen(r));
    dialog(m.outro, after);
  }

  function chooseEnding(r) {
    const E = r.m.endings;
    render(`
      <div class="screen ending-choice">
        <h1>${esc(E.question)}</h1>
        <p class="dim">Выбери, что ответить Эхо. Это определит концовку.</p>
        ${E.options.map((o, i) => `<button class="option big-opt" data-i="${i}"><b>${esc(o.en)}</b><span>${esc(o.ru)}</span></button>`).join("")}
      </div>`);
    speak(E.question);
    $$(".big-opt").forEach((b) => (b.onclick = () => {
      const o = E.options[+b.dataset.i];
      speak(o.en);
      setTimeout(() => dialog(o.text, () => {
        if (!save.endings.includes(o.titleRu)) save.endings.push(o.titleRu);
        persist(); resultScreen(r, o);
      }), 300);
    }));
  }

  function resultScreen(r, ending) {
    const m = r.m, part = partOf(m.part);
    const stars = r.mistakes === 0 ? 3 : r.mistakes <= 2 ? 2 : 1;
    const bonus = stars * 10;
    const firstTime = !save.done[m.id];
    save.done[m.id] = Math.max(save.done[m.id] || 0, stars);
    save.crystals += r.earned + bonus;
    m.words.forEach(([en, ru]) => (save.words[en] = ru));
    persist(); sfx.win();
    const isLast = ALL[ALL.length - 1].m === m;
    render(`
      <div class="screen result">
        ${ending ? `<div class="ending-title">${esc(ending.titleRu)}<span>${esc(ending.title)}</span></div>` : ""}
        <div class="stars-big">${[1, 2, 3].map((i) => `<span class="${i <= stars ? "on" : ""}" style="animation-delay:${i * 0.2}s">★</span>`).join("")}</div>
        <h1>${isLast ? "Ты летишь домой! 🚀" : "Миссия выполнена!"}</h1>
        <div class="reward">
          <div class="part-got">${part.icon}<span>${firstTime ? "Починено" : "Уже починено"}: ${esc(part.name)}</span></div>
          <div>💎 +${r.earned + bonus} кристаллов · ошибок: ${r.mistakes}</div>
        </div>
        <div class="new-words">
          <div class="dim">Слова в словаре:</div>
          ${m.words.map(([en, ru]) => `<button class="word-chip" data-w="${esc(en)}">${esc(en)} <span>${esc(ru)}</span></button>`).join("")}
        </div>
        ${isLast ? `<p class="dim">Поздравляем! Ты прошёл все главы A1 → A2 → B1. Попробуй открыть вторую концовку или собери все ★.</p>` : ""}
        <div class="row">
          <button class="btn ghost" id="again">Ещё раз ↻</button>
          <button class="btn primary" id="map">На карту →</button>
        </div>
      </div>`);
    $$(".word-chip").forEach((b) => (b.onclick = () => speak(b.dataset.w)));
    $("#map").onclick = mapScreen;
    $("#again").onclick = () => startMission(r.ci, r.mi);
    keyHandler = (e) => { if (e.key === "Enter") mapScreen(); };
  }

  // ------------------------------------------------------------------ TASK TYPES
  // each returns { html, mount(done) }; done(ok, {correct, note, showAnswer, speakAfter})
  const numKeys = (handler) => (keyHandler = (e) => { const n = parseInt(e.key, 10); if (n >= 1 && n <= 9) handler(n - 1); });

  const TASKS = {
    pick(t) {
      const opts = shuffle(t.options);
      return {
        html: `
          <div class="task-type">🔍 Найди предмет</div>
          <div class="prompt-row"><button class="speaker" id="sp">🔊</button><div class="prompt-en">${esc(t.say)}</div></div>
          <div class="grid pick">${opts.map((o, i) => `<button class="card" data-v="${esc(o[1])}"><span class="emoji">${o[0]}</span><span class="label">${esc(o[1])}</span><kbd>${i + 1}</kbd></button>`).join("")}</div>`,
        mount(done) {
          $("#sp").onclick = () => speak(t.say);
          if (save.settings.autoplay) speak(t.say);
          const choose = (b) => { b.classList.add(b.dataset.v === t.answer ? "right" : "wrong"); $$(".card").forEach((c) => { if (c.dataset.v === t.answer) c.classList.add("right"); c.classList.add("reveal"); }); done(b.dataset.v === t.answer, { speakAfter: t.answer }); };
          $$(".card").forEach((b) => (b.onclick = () => choose(b)));
          numKeys((i) => { const b = $$(".card")[i]; b && choose(b); });
        },
      };
    },

    listen(t) {
      const opts = shuffle(t.options);
      return {
        html: `
          <div class="task-type">🎧 Послушай и выбери</div>
          <div class="listen-box">
            <button class="speaker huge" id="sp">🔊</button>
            <button class="speaker slow" id="slow" title="Медленно">🐢</button>
          </div>
          <div class="options">${opts.map((o, i) => `<button class="option" data-v="${esc(o)}"><kbd>${i + 1}</kbd>${esc(o)}</button>`).join("")}</div>`,
        mount(done) {
          $("#sp").onclick = () => speak(t.say);
          $("#slow").onclick = () => speak(t.say, 0.55);
          setTimeout(() => speak(t.say), 250);
          const choose = (b) => { const ok = b.dataset.v === t.answer; b.classList.add(ok ? "right" : "wrong"); $$(".option").forEach((c) => c.dataset.v === t.answer && c.classList.add("right")); done(ok, { correct: t.answer, showAnswer: true }); };
          $$(".option").forEach((b) => (b.onclick = () => choose(b)));
          numKeys((i) => { const b = $$(".option")[i]; b && choose(b); });
        },
      };
    },

    fill(t) {
      const opts = shuffle(t.options);
      const sentence = esc(t.text).replace("___", `<span class="gap" id="gap">&nbsp;?&nbsp;</span>`);
      return {
        html: `
          <div class="task-type">🧩 Заполни пропуск</div>
          <div class="sentence">${sentence}</div>
          <div class="options inline">${opts.map((o, i) => `<button class="option" data-v="${esc(o)}"><kbd>${i + 1}</kbd>${esc(o)}</button>`).join("")}</div>`,
        mount(done) {
          const choose = (b) => {
            const ok = b.dataset.v === t.answer;
            $("#gap").textContent = b.dataset.v; $("#gap").classList.add(ok ? "right" : "wrong");
            b.classList.add(ok ? "right" : "wrong");
            $$(".option").forEach((c) => c.dataset.v === t.answer && c.classList.add("right"));
            done(ok, { speakAfter: t.text.replace("___", t.answer) });
          };
          $$(".option").forEach((b) => (b.onclick = () => choose(b)));
          numKeys((i) => { const b = $$(".option")[i]; b && choose(b); });
        },
      };
    },

    choice(t) {
      const order = shuffle(t.options.map((_, i) => i));
      const [speaker, ...rest] = t.q.split(":");
      const hasSpeaker = rest.length && speaker.length < 14;
      const line = hasSpeaker ? rest.join(":").trim() : t.q;
      return {
        html: `
          <div class="task-type">💬 Выбери ответ</div>
          <div class="q-bubble">${hasSpeaker ? `<b>${esc(speaker)}:</b> ` : ""}${esc(line)} <button class="icon-btn small" id="sp">🔊</button></div>
          <div class="options">${order.map((oi, i) => `<button class="option" data-i="${oi}"><kbd>${i + 1}</kbd>${esc(t.options[oi])}</button>`).join("")}</div>`,
        mount(done) {
          $("#sp").onclick = () => speak(line);
          if (save.settings.autoplay && hasSpeaker) speak(line);
          const choose = (b) => { const ok = +b.dataset.i === t.answer; b.classList.add(ok ? "right" : "wrong"); $$(".option").forEach((c) => +c.dataset.i === t.answer && c.classList.add("right")); done(ok, { speakAfter: t.options[t.answer] }); };
          $$(".option").forEach((b) => (b.onclick = () => choose(b)));
          numKeys((i) => { const b = $$(".option")[i]; b && choose(b); });
        },
      };
    },

    build(t) {
      const tiles = shuffle([...t.answer.split(" "), ...(t.extra || [])]);
      return {
        html: `
          <div class="task-type">🔧 Собери фразу по-английски</div>
          <div class="ru-prompt">${esc(t.ru)}</div>
          <div class="answer-line" id="line"></div>
          <div class="bank" id="bank">${tiles.map((w, i) => `<button class="tile" data-i="${i}">${esc(w)}</button>`).join("")}</div>
          <div class="row"><button class="btn ghost" id="clear">Очистить</button><button class="btn primary" id="check" disabled>Проверить</button></div>`,
        mount(done) {
          const line = $("#line"), bank = $("#bank"), check = $("#check");
          const upd = () => (check.disabled = !line.children.length);
          const move = (b) => { sfx.click(); (b.parentElement === bank ? line : bank).appendChild(b); upd(); };
          $$(".tile").forEach((b) => (b.onclick = () => move(b)));
          $("#clear").onclick = () => { $$(".tile", line).forEach((b) => bank.appendChild(b)); upd(); };
          check.onclick = () => {
            const said = $$(".tile", line).map((b) => b.textContent).join(" ");
            const ok = norm(said) === norm(t.answer);
            line.classList.add(ok ? "right" : "wrong");
            $("#clear").disabled = true; check.disabled = true;
            done(ok, { correct: t.answer, speakAfter: t.answer });
          };
          keyHandler = (e) => {
            if (e.key === "Enter" && !check.disabled) { e.preventDefault(); check.click(); }
            if (e.key === "Backspace") { const last = line.lastElementChild; last && move(last); }
          };
        },
      };
    },

    type(t) {
      return {
        html: `
          <div class="task-type">⌨️ Напиши по-английски</div>
          <div class="type-prompt"><span class="emoji xl">${t.emoji || ""}</span><span class="ru-prompt">${esc(t.ru)}</span></div>
          <input class="type-input" id="inp" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="type here…" />
          <div class="hint-line" id="hintl"></div>
          <div class="row"><button class="btn ghost" id="hint">💡 Подсказка</button><button class="btn primary" id="check">Проверить</button></div>`,
        mount(done) {
          const inp = $("#inp"); let hints = 0;
          setTimeout(() => inp.focus(), 50);
          $("#hint").onclick = () => { hints = Math.min(hints + 1, t.answer.length - 1); $("#hintl").textContent = t.answer.slice(0, hints) + " _".repeat(t.answer.length - hints); inp.focus(); };
          const check = () => {
            const v = norm(inp.value), a = norm(t.answer);
            if (!v) return inp.focus();
            const dist = lev(v, a);
            const ok = dist === 0 || (a.length > 4 && dist === 1);
            inp.classList.add(ok ? "right" : "wrong");
            done(ok, { correct: t.answer, note: dist === 1 && ok ? `Почти! Опечатка — правильно: ${t.answer}` : null, showAnswer: dist === 1, speakAfter: t.answer });
          };
          $("#check").onclick = check;
          inp.addEventListener("keydown", (e) => { if (e.key === "Enter") { e.preventDefault(); e.stopPropagation(); check(); } });
        },
      };
    },

    speak(t) {
      const can = !!Recog;
      return {
        html: `
          <div class="task-type">🎙️ Скажи вслух</div>
          <div class="speak-phrase">${esc(t.phrase)} <button class="icon-btn small" id="sp">🔊</button></div>
          <div class="ru-prompt small">${esc(t.ru)}</div>
          <button class="mic" id="mic" ${can ? "" : "disabled"}>🎤</button>
          <div class="heard" id="heard">${can ? "Нажми на микрофон и произнеси фразу" : "Распознавание речи недоступно в этом браузере. Произнеси фразу вслух сам и нажми «Я сказал(а)». В Safari на Mac включи Siri для распознавания речи."}</div>
          <div class="row"><button class="btn ghost" id="skip">Я сказал(а) / пропустить</button></div>`,
        mount(done) {
          $("#sp").onclick = () => speak(t.phrase);
          if (save.settings.autoplay) speak(t.phrase);
          $("#skip").onclick = () => done(true, { note: "Засчитано. Продолжаем! 🗣️" });
          if (!can) return;
          let rec, tries = 0;
          $("#mic").onclick = () => {
            hush();
            try {
              rec = new Recog(); rec.lang = "en-US"; rec.interimResults = true; rec.maxAlternatives = 3;
              $("#mic").classList.add("rec"); $("#heard").textContent = "Слушаю…";
              let finalText = "";
              rec.onresult = (e) => {
                const r = e.results[e.results.length - 1];
                $("#heard").textContent = "«" + r[0].transcript + "»";
                if (r.isFinal) finalText = [...r].map((a) => a.transcript).join("|");
              };
              rec.onerror = (e) => { $("#mic").classList.remove("rec"); $("#heard").textContent = "Не получилось услышать (" + e.error + "). Попробуй ещё раз или нажми «Я сказал(а)»."; };
              rec.onend = () => {
                $("#mic").classList.remove("rec");
                if (!finalText) return;
                const target = norm(t.phrase).split(" ");
                const best = Math.max(...finalText.split("|").map((alt) => { const w = norm(alt).split(" "); return target.filter((x) => w.includes(x)).length / target.length; }));
                tries++;
                if (best >= 0.7) done(true, { note: `Отлично произнесено! (${Math.round(best * 100)}%) 🗣️` });
                else if (tries >= 3) done(true, { note: "Засчитано — попрактикуйся ещё в «Словаре» 🙂" });
                else $("#heard").textContent += ` — совпадение ${Math.round(best * 100)}%. Попробуй ещё раз!`;
              };
              rec.start();
            } catch (err) { $("#heard").textContent = "Микрофон недоступен. Нажми «Я сказал(а)»."; }
          };
        },
      };
    },
  };

  // ------------------------------------------------------------------ CODEX
  function codexScreen() {
    const entries = Object.entries(save.words).sort((a, b) => a[0].localeCompare(b[0]));
    render(`
      <div class="screen codex">
        <header class="topbar"><button class="btn ghost" id="back">← Карта</button><div class="brand">📖 Словарь · ${entries.length}</div><span></span></header>
        <input class="search" id="q" placeholder="Поиск слова…" />
        <div class="word-list" id="list">
          ${entries.length ? entries.map(([en, ru]) => `<button class="word-row" data-w="${esc(en)}"><b>${esc(en)}</b><span>${esc(ru)}</span><i>🔊</i></button>`).join("") : `<p class="dim">Пока пусто. Проходи миссии — слова будут появляться здесь.</p>`}
        </div>
      </div>`);
    $("#back").onclick = mapScreen;
    $$(".word-row").forEach((b) => (b.onclick = () => speak(b.dataset.w)));
    $("#q").oninput = (e) => { const q = e.target.value.toLowerCase(); $$(".word-row").forEach((r) => (r.style.display = r.textContent.toLowerCase().includes(q) ? "" : "none")); };
    keyHandler = (e) => { if (e.key === "Escape") mapScreen(); };
  }

  // ------------------------------------------------------------------ SETTINGS
  function settingsScreen(back) {
    const s = save.settings;
    render(`
      <div class="screen settings">
        <h1>⚙️ Настройки</h1>
        <label class="set"><span>Перевод диалогов (RU)</span><input type="checkbox" id="ru" ${s.ru ? "checked" : ""}></label>
        <label class="set"><span>Автоматически озвучивать</span><input type="checkbox" id="auto" ${s.autoplay ? "checked" : ""}></label>
        <label class="set"><span>Звуковые эффекты</span><input type="checkbox" id="snd" ${s.sound ? "checked" : ""}></label>
        <label class="set"><span>Скорость речи: <b id="rv">${s.rate}</b></span><input type="range" id="rate" min="0.5" max="1.2" step="0.05" value="${s.rate}"></label>
        <div class="row"><button class="btn ghost" id="test">🔊 Проверить голос</button></div>
        <div class="dim small">Голос: ${voice ? esc(voice.name) : "системный"}</div>
        <div class="row"><button class="btn danger" id="reset">Сбросить прогресс</button><button class="btn primary" id="ok">Готово</button></div>
      </div>`);
    $("#ru").onchange = (e) => { s.ru = e.target.checked; persist(); };
    $("#auto").onchange = (e) => { s.autoplay = e.target.checked; persist(); };
    $("#snd").onchange = (e) => { s.sound = e.target.checked; persist(); };
    $("#rate").oninput = (e) => { s.rate = +e.target.value; $("#rv").textContent = s.rate; persist(); };
    $("#test").onclick = () => speak("Hello, pilot! This is ARIA. Can you hear me?");
    $("#reset").onclick = () => { if (confirm("Точно сбросить весь прогресс?")) { const st = save.settings; save = defaultSave(); save.settings = st; persist(); back(); } };
    $("#ok").onclick = back;
    keyHandler = (e) => { if (e.key === "Escape") back(); };
  }

  window.__lostSignal = { run: () => run, save: () => save };
  titleScreen();
})();
