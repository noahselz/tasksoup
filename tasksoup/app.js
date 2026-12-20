(() => {
  const STORAGE_KEY = "brain_soup_tasks_v1";
  const SHOVE_DURATION_MS = 12 * 60 * 60 * 1000;

  const FLAVOR_COLORS = {
    cream: "#fff3df",
    mint: "#dffbe9",
    berry: "#ffe2ee",
    butter: "#fff6be",
  };

  const POP_WORDS = ["POP!", "DONE!", "NICE!", "BOOM!"];

  const DEFAULT_TASKS = [
    { id: "starter-1", text: "book hotel", flavor: "cream" },
    { id: "starter-2", text: "read book", flavor: "butter" },
  ];

  // DOM Elements
  const soupSurface = document.getElementById("soup-surface");
  const bubbleLayer = document.getElementById("bubble-layer");
  const fxLayer = document.getElementById("fx-layer");
  const emptyPotMsg = document.getElementById("empty-pot-msg");
  const emptyPotTitle = document.getElementById("empty-pot-title");
  const emptyPotSubtitle = document.getElementById("empty-pot-subtitle");
  const shovedCountEl = document.getElementById("shoved-count");
  const doneCountEl = document.getElementById("done-count");
  const stirBtn = document.getElementById("stir-btn");
  const ladleTrigger = document.getElementById("ladle-trigger");
  const soundBtn = document.getElementById("sound-btn");
  const soundIcon = document.getElementById("sound-icon");

  const addTaskBtn = document.getElementById("add-task-btn");
  const addModal = document.getElementById("add-modal");
  const closeAddModalBtn = document.getElementById("close-add-modal");
  const cancelAddBtn = document.getElementById("cancel-add-btn");
  const addTaskForm = document.getElementById("add-task-form");
  const taskInput = document.getElementById("task-input");
  const flavorChips = Array.from(document.querySelectorAll(".flavor-chip"));

  const shovedLogBtn = document.getElementById("shoved-log-btn");
  const shovedModal = document.getElementById("shoved-modal");
  const closeShovedModalBtn = document.getElementById("close-shoved-modal");
  const shovedListEl = document.getElementById("shoved-list");
  const shovedEmptyEl = document.getElementById("shoved-empty");
  const surfaceAllBtn = document.getElementById("surface-all-btn");

  const doneLogBtn = document.getElementById("done-log-btn");
  const doneModal = document.getElementById("done-modal");
  const closeDoneModalBtn = document.getElementById("close-done-modal");
  const doneListEl = document.getElementById("done-list");
  const doneEmptyEl = document.getElementById("done-empty");
  const clearDoneBtn = document.getElementById("clear-done-btn");
  const resetDefaultsBtn = document.getElementById("reset-defaults-btn");

  // App State
  let state = loadState();
  let selectedFlavor = "cream";
  let soundEnabled = state.soundEnabled !== false;
  let audioCtx = null;

  const soupBits = Array.from(document.querySelectorAll(".soup-bit")).map((el) => ({
    el,
    orbitR: parseFloat(el.dataset.orbitR || "0.6"),
    angle: parseFloat(el.dataset.orbitAngle || "0"),
    speed: parseFloat(el.dataset.orbitSpeed || "0.065"),
    tilt: parseFloat(el.dataset.tilt || "0"),
  }));
  const soupGarnishesEl = document.querySelector(".soup-garnishes");
  const risingBubblesLayer = document.getElementById("rising-bubbles");
  const SVG_NS = "http://www.w3.org/2000/svg";
  const risingBubbles = [];
  let nextRisingSpawnAt = 0;

  // Physics nodes keyed by task id
  const bodies = new Map();
  let surfaceWidth = 630;
  let surfaceHeight = 400;
  let lastFrameTime = performance.now();
  let stirBoost = 1;

  // Lightweight Web Audio API sound synthesizer (zero external assets)
  function ensureAudio() {
    if (!soundEnabled) return null;
    if (!audioCtx) {
      const AudioContextCtor = window.AudioContext || window.webkitAudioContext;
      if (AudioContextCtor) {
        audioCtx = new AudioContextCtor();
      }
    }
    if (audioCtx && audioCtx.state === "suspended") {
      audioCtx.resume().catch(() => {});
    }
    return audioCtx;
  }

  function playPopSound() {
    const ctx = ensureAudio();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(420, now);
    osc.frequency.exponentialRampToValueAtTime(980, now + 0.08);
    gain.gain.setValueAtTime(0.18, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.11);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.12);
  }

  function playPlopSound(pitchStart = 210, pitchEnd = 380) {
    const ctx = ensureAudio();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "triangle";
    osc.frequency.setValueAtTime(pitchStart, now);
    osc.frequency.exponentialRampToValueAtTime(pitchEnd, now + 0.09);
    osc.frequency.exponentialRampToValueAtTime(pitchStart * 0.85, now + 0.16);
    gain.gain.setValueAtTime(0.16, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.18);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.19);
  }

  function playShoveSound() {
    playPlopSound(260, 145);
  }

  // Persistence
  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && Array.isArray(parsed.tasks)) {
          return {
            tasks: parsed.tasks,
            doneTasks: Array.isArray(parsed.doneTasks) ? parsed.doneTasks : [],
            soundEnabled: parsed.soundEnabled !== false,
          };
        }
      }
    } catch (_) {
      // Ignore storage read errors
    }
    return {
      tasks: DEFAULT_TASKS.map((t) => ({ ...t })),
      doneTasks: [],
      soundEnabled: true,
    };
  }

  function saveState() {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          tasks: state.tasks,
          doneTasks: state.doneTasks,
          soundEnabled,
        })
      );
    } catch (_) {
      // Ignore storage write errors
    }
  }

  function updateSurfaceMetrics() {
    const rect = soupSurface.getBoundingClientRect();
    if (rect.width > 0 && rect.height > 0) {
      surfaceWidth = rect.width;
      surfaceHeight = rect.height;
    }
    for (const body of bodies.values()) {
      measureBody(body);
      clampInsideEllipse(body);
    }
  }

  function measureBody(body) {
    const w = body.el.offsetWidth || 168;
    const h = body.el.offsetHeight || 96;
    body.halfW = w / 2;
    body.halfH = h / 2;
  }

  function clampInsideEllipse(body) {
    const cx = surfaceWidth / 2;
    const cy = surfaceHeight / 2;
    const maxRx = Math.max(24, cx - body.halfW - 18);
    const maxRy = Math.max(20, cy - body.halfH - 18);
    const dx = body.x - cx;
    const dy = body.y - cy;
    const normDistSq = (dx * dx) / (maxRx * maxRx) + (dy * dy) / (maxRy * maxRy);

    if (normDistSq > 1) {
      const scale = 1 / Math.sqrt(normDistSq);
      body.x = cx + dx * scale;
      body.y = cy + dy * scale;
    }
  }

  function pickSpawnPosition(index = 0) {
    const cx = surfaceWidth / 2;
    const cy = surfaceHeight / 2;
    const spreadX = surfaceWidth * 0.22;
    const spreadY = surfaceHeight * 0.16;
    const angle = index * 2.35 + Math.random() * 0.9;
    return {
      x: cx + Math.cos(angle) * spreadX * (0.55 + Math.random() * 0.45),
      y: cy + Math.sin(angle) * spreadY * (0.55 + Math.random() * 0.45),
    };
  }

  function createBubbleElement(task) {
    const el = document.createElement("article");
    el.className = "task-bubble is-spawning";
    el.dataset.id = task.id;
    el.dataset.flavor = task.flavor || "cream";

    // Scale bubble width subtly by text length for tidy oval proportions
    const len = task.text.length;
    const widthPx = Math.min(242, Math.max(176, 158 + len * 3.1));
    el.style.setProperty("--bubble-w", `${widthPx}px`);
    el.style.setProperty("--bubble-w-mobile", `${Math.max(138, Math.round(widthPx * 0.78))}px`);

    const inner = document.createElement("div");
    inner.className = "bubble-inner";

    const title = document.createElement("p");
    title.className = "task-title";
    title.textContent = task.text;

    const actions = document.createElement("div");
    actions.className = "bubble-actions";

    const shoveBtn = document.createElement("button");
    shoveBtn.type = "button";
    shoveBtn.className = "bubble-btn btn-shove";
    shoveBtn.textContent = "Shove";
    shoveBtn.title = "Dismiss under the soup for 12 hours";
    shoveBtn.setAttribute("aria-label", `Shove ${task.text} for 12 hours`);

    const doneBtn = document.createElement("button");
    doneBtn.type = "button";
    doneBtn.className = "bubble-btn btn-done";
    doneBtn.textContent = "Done";
    doneBtn.setAttribute("aria-label", `Mark ${task.text} as done`);

    actions.append(shoveBtn, doneBtn);
    inner.append(title, actions);
    el.appendChild(inner);

    // Clear spawn animation class once finished
    setTimeout(() => {
      el.classList.remove("is-spawning");
    }, 380);

    return { el, shoveBtn, doneBtn };
  }

  function attachBubbleInteractions(task, body, els) {
    const { el, shoveBtn, doneBtn } = els;

    el.addEventListener("pointerenter", () => {
      body.hovered = true;
    });

    el.addEventListener("pointerleave", () => {
      body.hovered = false;
    });

    el.addEventListener("focusin", () => {
      body.hovered = true;
    });

    el.addEventListener("focusout", () => {
      body.hovered = false;
    });

    shoveBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      shoveTask(task.id);
    });

    doneBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      completeTask(task.id);
    });

    // Pointer drag inside the soup pot
    let dragPointerId = null;
    let dragOffsetX = 0;
    let dragOffsetY = 0;
    let prevDragX = 0;
    let prevDragY = 0;

    el.addEventListener("pointerdown", (e) => {
      if (e.target.closest("button")) return;
      dragPointerId = e.pointerId;
      body.dragging = true;
      el.classList.add("is-dragging");
      el.setPointerCapture(dragPointerId);

      const surfRect = soupSurface.getBoundingClientRect();
      const px = e.clientX - surfRect.left;
      const py = e.clientY - surfRect.top;
      dragOffsetX = body.x - px;
      dragOffsetY = body.y - py;
      prevDragX = body.x;
      prevDragY = body.y;
    });

    el.addEventListener("pointermove", (e) => {
      if (e.pointerId !== dragPointerId || !body.dragging) return;
      const surfRect = soupSurface.getBoundingClientRect();
      const nextX = e.clientX - surfRect.left + dragOffsetX;
      const nextY = e.clientY - surfRect.top + dragOffsetY;

      body.vx = (nextX - prevDragX) * 16;
      body.vy = (nextY - prevDragY) * 16;
      prevDragX = nextX;
      prevDragY = nextY;

      body.x = nextX;
      body.y = nextY;
      clampInsideEllipse(body);
    });

    const stopDrag = (e) => {
      if (e.pointerId !== dragPointerId) return;
      body.dragging = false;
      dragPointerId = null;
      el.classList.remove("is-dragging");
    };

    el.addEventListener("pointerup", stopDrag);
    el.addEventListener("pointercancel", stopDrag);
  }

  function spawnBodyForTask(task, index = 0, spawnAtCenter = false) {
    const els = createBubbleElement(task);
    bubbleLayer.appendChild(els.el);

    const pos = spawnAtCenter
      ? {
          x: surfaceWidth / 2 + (Math.random() - 0.5) * 34,
          y: surfaceHeight / 2 + (Math.random() - 0.5) * 24,
        }
      : pickSpawnPosition(index);

    const body = {
      id: task.id,
      task,
      el: els.el,
      x: pos.x,
      y: pos.y,
      vx: 0,
      vy: 0,
      halfW: 84,
      halfH: 48,
      orbitBias: 0.44 + ((index % 4) * 0.08),
      phase: Math.random() * Math.PI * 2,
      hovered: false,
      dragging: false,
    };

    measureBody(body);
    clampInsideEllipse(body);
    attachBubbleInteractions(task, body, els);
    bodies.set(task.id, body);
    renderBubbleTransform(body, performance.now());

    if (spawnAtCenter) {
      spawnSplashRing(body.x, body.y);
    }
  }

  function isTaskShoved(task, now = Date.now()) {
    return typeof task.shovedUntil === "number" && task.shovedUntil > now;
  }

  function getVisibleTasks(now = Date.now()) {
    return state.tasks.filter((t) => !isTaskShoved(t, now));
  }

  function getShovedTasks(now = Date.now()) {
    return state.tasks
      .filter((t) => isTaskShoved(t, now))
      .sort((a, b) => a.shovedUntil - b.shovedUntil);
  }

  function formatRemainingTime(ms) {
    if (ms <= 60 * 1000) return "<1m left";
    const totalMinutes = Math.ceil(ms / (60 * 1000));
    const hours = Math.floor(totalMinutes / 60);
    const minutes = totalMinutes % 60;
    if (hours === 0) return `${minutes}m left`;
    if (minutes === 0) return `${hours}h left`;
    return `${hours}h ${minutes}m left`;
  }

  function syncBodiesWithTasks() {
    const now = Date.now();
    const visibleTasks = getVisibleTasks(now);
    const visibleIds = new Set(visibleTasks.map((t) => t.id));

    for (const [id, body] of bodies.entries()) {
      if (!visibleIds.has(id)) {
        body.el.remove();
        bodies.delete(id);
      }
    }

    visibleTasks.forEach((task, idx) => {
      if (!bodies.has(task.id)) {
        spawnBodyForTask(task, idx, false);
      }
    });

    updateEmptyState();
    updateCounters();
  }

  function updateEmptyState() {
    const now = Date.now();
    const visibleCount = getVisibleTasks(now).length;
    const shovedCount = getShovedTasks(now).length;

    emptyPotMsg.hidden = visibleCount > 0;
    if (visibleCount === 0) {
      if (shovedCount > 0) {
        emptyPotTitle.textContent = "Everything's shoved under for now!";
        emptyPotSubtitle.innerHTML = `${shovedCount} simmering below for up to 12h — tap <strong>+</strong> or check <strong>Shoved</strong>.`;
      } else {
        emptyPotTitle.textContent = "Soup's clear! Brain is suspiciously quiet.";
        emptyPotSubtitle.innerHTML = "Tap <strong>+</strong> to toss another thought in.";
      }
    }
  }

  function updateCounters() {
    doneCountEl.textContent = String(state.doneTasks.length);
    shovedCountEl.textContent = String(getShovedTasks().length);
  }

  // Visual FX helpers
  function spawnSplashRing(x, y) {
    const ring = document.createElement("div");
    ring.className = "splash-ring";
    ring.style.left = `${x}px`;
    ring.style.top = `${y}px`;
    fxLayer.appendChild(ring);
    setTimeout(() => ring.remove(), 580);
  }

  function spawnFloatingWord(x, y, text) {
    const word = document.createElement("span");
    word.className = "pop-word";
    word.textContent = text;
    word.style.left = `${x}px`;
    word.style.top = `${y}px`;
    fxLayer.appendChild(word);
    setTimeout(() => word.remove(), 680);
  }

  function spawnPopBurst(x, y, flavor) {
    const dropColor = FLAVOR_COLORS[flavor] || FLAVOR_COLORS.cream;
    const count = 9;
    for (let i = 0; i < count; i++) {
      const drop = document.createElement("span");
      drop.className = "pop-drop";
      const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.35;
      const dist = 34 + Math.random() * 34;
      drop.style.left = `${x}px`;
      drop.style.top = `${y}px`;
      drop.style.setProperty("--dx", `${Math.cos(angle) * dist}px`);
      drop.style.setProperty("--dy", `${Math.sin(angle) * dist}px`);
      drop.style.setProperty("--drop-color", dropColor);
      fxLayer.appendChild(drop);
      setTimeout(() => drop.remove(), 500);
    }
    spawnSplashRing(x, y);
  }

  // Task Actions
  function shoveTask(taskId) {
    const task = state.tasks.find((t) => t.id === taskId);
    const body = bodies.get(taskId);
    if (!task) return;

    task.shovedUntil = Date.now() + SHOVE_DURATION_MS;
    saveState();
    updateCounters();
    updateEmptyState();

    if (body) {
      const shoveX = body.x;
      const shoveY = body.y;
      bodies.delete(taskId);
      body.el.classList.add("is-shoving-down");
      spawnSplashRing(shoveX, shoveY);
      spawnFloatingWord(shoveX, shoveY - 14, "SHOVED 12H!");
      playShoveSound();
      setTimeout(() => body.el.remove(), 340);
    }

    if (!shovedModal.hidden) {
      renderShovedList();
    }
  }

  function surfaceTask(taskId) {
    const task = state.tasks.find((t) => t.id === taskId);
    if (!task) return;
    delete task.shovedUntil;
    saveState();
    if (!bodies.has(task.id)) {
      spawnBodyForTask(task, state.tasks.length - 1, true);
    }
    updateCounters();
    updateEmptyState();
    playPlopSound(200, 390);
  }

  function checkExpiredShoves() {
    const now = Date.now();
    let surfacedAny = false;

    for (const task of state.tasks) {
      if (typeof task.shovedUntil === "number" && task.shovedUntil <= now) {
        delete task.shovedUntil;
        surfacedAny = true;
        if (!bodies.has(task.id)) {
          spawnBodyForTask(task, state.tasks.length - 1, true);
        }
      }
    }

    if (surfacedAny) {
      saveState();
      updateCounters();
      updateEmptyState();
    }

    if (!shovedModal.hidden) {
      renderShovedList();
    }
  }

  function completeTask(taskId) {
    const body = bodies.get(taskId);
    const taskIndex = state.tasks.findIndex((t) => t.id === taskId);
    if (taskIndex === -1) return;

    const [removed] = state.tasks.splice(taskIndex, 1);
    delete removed.shovedUntil;
    state.doneTasks.unshift({
      ...removed,
      doneAt: Date.now(),
    });
    if (state.doneTasks.length > 40) {
      state.doneTasks.length = 40;
    }
    saveState();
    updateCounters();
    updateEmptyState();

    if (body) {
      const popX = body.x;
      const popY = body.y;
      bodies.delete(taskId);
      body.el.classList.add("is-popping");
      spawnPopBurst(popX, popY, removed.flavor);
      const word = POP_WORDS[Math.floor(Math.random() * POP_WORDS.length)];
      spawnFloatingWord(popX, popY - 12, word);
      playPopSound();
      setTimeout(() => body.el.remove(), 260);
    }
  }

  function addNewTask(text, flavor) {
    const clean = text.trim();
    if (!clean) return;

    const task = {
      id: `task-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      text: clean,
      flavor: flavor || "cream",
    };

    state.tasks.push(task);
    saveState();
    spawnBodyForTask(task, state.tasks.length - 1, true);
    updateEmptyState();
    playPlopSound(200, 390);
  }

  function stirSoup() {
    const cx = surfaceWidth / 2;
    const cy = surfaceHeight / 2;

    ladleTrigger.classList.remove("is-stirring");
    // Trigger reflow to restart ladle stir animation
    void ladleTrigger.offsetWidth;
    ladleTrigger.classList.add("is-stirring");

    for (const body of bodies.values()) {
      const dx = body.x - cx;
      const dy = body.y - cy;
      const dist = Math.max(20, Math.hypot(dx, dy));
      // Clockwise swirl tangent matching the natural soup rotation
      const tx = -dy / dist;
      const ty = dx / dist;
      const swirlSpeed = 210 + Math.random() * 80;
      body.vx += tx * swirlSpeed + (Math.random() - 0.5) * 35;
      body.vy += ty * swirlSpeed + (Math.random() - 0.5) * 35;
    }

    stirBoost = 6.5;
    spawnSplashRing(cx, cy);
    for (let i = 0; i < 4; i++) {
      spawnRisingBubble(performance.now() + i * 90);
    }
    playPlopSound(170, 310);
  }

  function stepGarnishes(dt) {
    if (!soupGarnishesEl || soupGarnishesEl.hasAttribute("hidden")) return;

    const soupCx = 460;
    const soupCy = 316;
    const soupRx = 288;
    const soupRy = 178;

    for (const bit of soupBits) {
      bit.angle += bit.speed * stirBoost * dt;
      const x = soupCx + Math.cos(bit.angle) * soupRx * bit.orbitR;
      const y = soupCy + Math.sin(bit.angle) * soupRy * bit.orbitR;
      bit.el.setAttribute(
        "transform",
        bit.tilt
          ? `translate(${x.toFixed(2)} ${y.toFixed(2)}) rotate(${bit.tilt})`
          : `translate(${x.toFixed(2)} ${y.toFixed(2)})`
      );
    }
  }

  function buildBubblePath(r, deform) {
    // Morphs smoothly from a circle (deform=0) to a widened 90°-rotated D dome
    // with the round dome facing upwards and a slightly convex bottom (deform=1).
    const k = 0.55228475;
    const hw = r * (1 + deform * 0.34);
    const topH = r * (1 + deform * 0.04);
    const botH = r * (1 - deform * 0.74);
    const baseY = r * (deform * 0.16);
    const kBot = k * (1 - deform * 0.68);
    const topY = baseY - topH;
    const botY = baseY + botH;

    return {
      d: [
        `M ${hw.toFixed(2)} ${baseY.toFixed(2)}`,
        `C ${hw.toFixed(2)} ${(baseY - topH * k).toFixed(2)} ${(hw * k).toFixed(2)} ${topY.toFixed(2)} 0 ${topY.toFixed(2)}`,
        `C ${(-hw * k).toFixed(2)} ${topY.toFixed(2)} ${(-hw).toFixed(2)} ${(baseY - topH * k).toFixed(2)} ${(-hw).toFixed(2)} ${baseY.toFixed(2)}`,
        `C ${(-hw).toFixed(2)} ${(baseY + botH * kBot).toFixed(2)} ${(-hw * k).toFixed(2)} ${botY.toFixed(2)} 0 ${botY.toFixed(2)}`,
        `C ${(hw * k).toFixed(2)} ${botY.toFixed(2)} ${hw.toFixed(2)} ${(baseY + botH * kBot).toFixed(2)} ${hw.toFixed(2)} ${baseY.toFixed(2)}`,
        "Z",
      ].join(" "),
      shineX: -hw * 0.36,
      shineY: baseY - topH * 0.42,
    };
  }

  function spawnRisingBubble(now = performance.now(), initialProgress = 0) {
    if (!risingBubblesLayer) return;

    // Pick a point inside the opaque elliptical soup surface
    const angle = Math.random() * Math.PI * 2;
    const radial = Math.sqrt(Math.random()) * 0.84;
    const x = 460 + Math.cos(angle) * 255 * radial;
    const y = 330 + Math.sin(angle) * 142 * radial;
    const radius = 9 + Math.random() * 8;
    const riseDist = 28 + Math.random() * 18;
    const duration = 2100 + Math.random() * 900;

    const group = document.createElementNS(SVG_NS, "g");
    const bubbleGroup = document.createElementNS(SVG_NS, "g");

    const initialShape = buildBubblePath(radius, 0);
    const bodyPath = document.createElementNS(SVG_NS, "path");
    bodyPath.setAttribute("class", "rising-bubble-body");
    bodyPath.setAttribute("d", initialShape.d);

    const shineDot = document.createElementNS(SVG_NS, "circle");
    shineDot.setAttribute("class", "rising-bubble-shine");
    shineDot.setAttribute("cx", initialShape.shineX.toFixed(2));
    shineDot.setAttribute("cy", initialShape.shineY.toFixed(2));
    shineDot.setAttribute("r", Math.max(2, radius * 0.24).toFixed(2));

    bubbleGroup.append(bodyPath, shineDot);
    bubbleGroup.setAttribute("opacity", "0");

    const popRing = document.createElementNS(SVG_NS, "ellipse");
    popRing.setAttribute("class", "rising-pop-ring");
    popRing.setAttribute("cx", "0");
    popRing.setAttribute("cy", (radius * 0.14).toFixed(2));
    popRing.setAttribute("rx", (radius * 1.25).toFixed(2));
    popRing.setAttribute("ry", (radius * 0.55).toFixed(2));
    popRing.setAttribute("opacity", "0");

    group.append(bubbleGroup, popRing);
    group.setAttribute("transform", `translate(${x.toFixed(2)} ${y.toFixed(2)})`);
    risingBubblesLayer.appendChild(group);

    risingBubbles.push({
      group,
      bubbleGroup,
      bodyPath,
      shineDot,
      popRing,
      x,
      startY: y,
      radius,
      riseDist,
      bornAt: now - initialProgress * duration,
      duration,
    });
  }

  function stepRisingBubbles(now) {
    if (!risingBubblesLayer) return;

    if (now >= nextRisingSpawnAt && risingBubbles.length < 8) {
      spawnRisingBubble(now, 0);
      nextRisingSpawnAt = now + 520 + Math.random() * 480;
    }

    for (let i = risingBubbles.length - 1; i >= 0; i--) {
      const b = risingBubbles[i];
      const elapsed = now - b.bornAt;
      if (elapsed < 0) continue;

      const t = elapsed / b.duration;
      if (t >= 1) {
        b.group.remove();
        risingBubbles.splice(i, 1);
        continue;
      }

      const riseEnd = 0.8;
      const riseProgress = Math.min(1, t / riseEnd);
      // Smooth straight-upward motion (zero horizontal or elliptical drift)
      const currentY = b.startY - b.riseDist * riseProgress;
      b.group.setAttribute("transform", `translate(${b.x.toFixed(2)} ${currentY.toFixed(2)})`);

      if (t < riseEnd) {
        // Surface tension: widen & morph into rotated-90° D dome with slightly convex bottom
        const rawDeform = Math.min(1, Math.max(0, (riseProgress - 0.42) / 0.54));
        const deform = rawDeform * rawDeform * (3 - 2 * rawDeform);
        const shape = buildBubblePath(b.radius, deform);
        b.bodyPath.setAttribute("d", shape.d);
        b.shineDot.setAttribute("cx", shape.shineX.toFixed(2));
        b.shineDot.setAttribute("cy", shape.shineY.toFixed(2));

        // Linear reverse soup opacity: completely transparent at spawn -> opaque at surface
        b.bubbleGroup.setAttribute("transform", "scale(1)");
        b.bubbleGroup.setAttribute("opacity", riseProgress.toFixed(3));
        b.popRing.setAttribute("opacity", "0");
      } else {
        // Hold final D-dome shape briefly while popping cleanly at the surface
        const popT = (t - riseEnd) / (1 - riseEnd);
        const bubbleFade = Math.max(0, 1 - popT * 3.2);
        const bubbleScale = 1 + popT * 0.22;
        b.bubbleGroup.setAttribute("transform", `scale(${bubbleScale.toFixed(3)})`);
        b.bubbleGroup.setAttribute("opacity", bubbleFade.toFixed(3));

        const ringRx = b.radius * (1.28 + popT * 1.15);
        const ringRy = b.radius * (0.58 + popT * 0.5);
        const ringOpacity = Math.max(0, (1 - popT) * 0.9);
        b.popRing.setAttribute("rx", ringRx.toFixed(2));
        b.popRing.setAttribute("ry", ringRy.toFixed(2));
        b.popRing.setAttribute("opacity", ringOpacity.toFixed(3));
      }
    }
  }

  // Physics loop
  function renderBubbleTransform(body, now) {
    const bobY = body.hovered || body.dragging ? 0 : Math.sin(now * 0.0014 + body.phase) * 2.2;
    const tilt = body.hovered || body.dragging
      ? 0
      : Math.sin(now * 0.001 + body.phase * 1.3) * 1.2;

    const scale = body.hovered ? 1.04 : 1;

    const tx = body.x - body.halfW;
    const ty = body.y - body.halfH + bobY;
    body.el.style.transform = `translate3d(${tx.toFixed(2)}px, ${ty.toFixed(2)}px, 0) rotate(${tilt.toFixed(2)}deg) scale(${scale})`;
  }

  function stepPhysics(now) {
    const dt = Math.min(0.035, Math.max(0.004, (now - lastFrameTime) / 1000));
    lastFrameTime = now;

    stirBoost = 1 + (stirBoost - 1) * Math.exp(-1.8 * dt);
    stepGarnishes(dt);
    stepRisingBubbles(now);

    const cx = surfaceWidth / 2;
    const cy = surfaceHeight / 2;
    const list = Array.from(bodies.values());

    // 1. Slow, rounded elliptical circular drift around the pot
    for (const body of list) {
      if (body.dragging) continue;

      if (body.hovered) {
        // Freeze gently under cursor so clicking buttons is effortless
        body.vx *= Math.exp(-10 * dt);
        body.vy *= Math.exp(-10 * dt);
      } else {
        const rxPot = Math.max(40, cx - body.halfW - 24);
        const ryPot = Math.max(32, cy - body.halfH - 24);
        const dx = body.x - cx;
        const dy = body.y - cy;
        const ex = dx / rxPot;
        const ey = dy / ryPot;
        const eDist = Math.hypot(ex, ey);

        let targetVx = 0;
        let targetVy = 0;
        const angularSpeed = 0.075;

        if (eDist < 0.08) {
          // Gently guide center-spawned bubbles outward into the circular stream
          const a = body.phase;
          targetVx = Math.cos(a) * rxPot * 0.14;
          targetVy = Math.sin(a) * ryPot * 0.14;
        } else {
          // Smooth elliptical tangent (clockwise)
          const ntx = -ey / eDist;
          const nty = ex / eDist;
          const tangentSpeed = angularSpeed * Math.min(0.85, Math.max(0.32, eDist));
          targetVx = ntx * rxPot * tangentSpeed;
          targetVy = nty * ryPot * tangentSpeed;

          // Soft radial guide so bubbles curve smoothly within the pot
          const preferredR = Math.min(0.72, Math.max(0.36, body.orbitBias || 0.54));
          const radialPull = (preferredR - eDist) * 0.22;
          targetVx += (ex / eDist) * rxPot * radialPull;
          targetVy += (ey / eDist) * ryPot * radialPull;
        }

        // Smoothly blend velocity toward the circular current
        const blend = 1 - Math.exp(-2.1 * dt);
        body.vx += (targetVx - body.vx) * blend;
        body.vy += (targetVy - body.vy) * blend;

        body.x += body.vx * dt;
        body.y += body.vy * dt;
      }
    }

    // 2. Bubble-to-bubble soft separation so tasks stay readable
    for (let i = 0; i < list.length; i++) {
      for (let j = i + 1; j < list.length; j++) {
        const a = list[i];
        const b = list[j];

        const rx = a.halfW + b.halfW + 10;
        const ry = a.halfH + b.halfH + 10;
        const dx = b.x - a.x;
        const dy = b.y - a.y;
        const normDistSq = (dx * dx) / (rx * rx) + (dy * dy) / (ry * ry);

        if (normDistSq < 1) {
          const normDist = Math.max(0.05, Math.sqrt(normDistSq));
          const overlap = 1 - normDist;
          const nx = dx / normDist;
          const ny = dy / normDist;

          const pushX = nx * overlap * 0.5;
          const pushY = ny * overlap * 0.5;

          if (!a.dragging && !a.hovered) {
            a.x -= pushX;
            a.y -= pushY;
            a.vx -= (dx / rx) * overlap * 75;
            a.vy -= (dy / ry) * overlap * 75;
          }
          if (!b.dragging && !b.hovered) {
            b.x += pushX;
            b.y += pushY;
            b.vx += (dx / rx) * overlap * 75;
            b.vy += (dy / ry) * overlap * 75;
          }
        }
      }
    }

    // 3. Elliptical pot rim bounce & containment
    for (const body of list) {
      if (!body.dragging) {
        const maxRx = Math.max(24, cx - body.halfW - 18);
        const maxRy = Math.max(20, cy - body.halfH - 18);
        const dx = body.x - cx;
        const dy = body.y - cy;
        const normSq = (dx * dx) / (maxRx * maxRx) + (dy * dy) / (maxRy * maxRy);

        if (normSq > 1) {
          const scale = 1 / Math.sqrt(normSq);
          body.x = cx + dx * scale;
          body.y = cy + dy * scale;

          // Outward ellipse normal
          let nx = dx / (maxRx * maxRx);
          let ny = dy / (maxRy * maxRy);
          const nLen = Math.hypot(nx, ny) || 1;
          nx /= nLen;
          ny /= nLen;

          const dot = body.vx * nx + body.vy * ny;
          if (dot > 0) {
            body.vx -= 1.65 * dot * nx;
            body.vy -= 1.65 * dot * ny;
          }
        }
      }

      renderBubbleTransform(body, now);
    }

    requestAnimationFrame(stepPhysics);
  }

  // Modal helpers
  function openAddModal() {
    addModal.hidden = false;
    taskInput.value = "";
    requestAnimationFrame(() => taskInput.focus());
  }

  function closeAddModal() {
    addModal.hidden = true;
    addTaskBtn.focus();
  }

  function renderShovedList() {
    const now = Date.now();
    const shoved = getShovedTasks(now);
    shovedListEl.innerHTML = "";
    shovedEmptyEl.hidden = shoved.length > 0;
    surfaceAllBtn.hidden = shoved.length === 0;

    for (const item of shoved) {
      const li = document.createElement("li");
      li.className = "done-item";

      const info = document.createElement("div");
      info.className = "shoved-info";

      const title = document.createElement("span");
      title.className = "shoved-title";
      title.textContent = item.text;

      const eta = document.createElement("span");
      eta.className = "shoved-eta";
      eta.textContent = `Resurfaces in ${formatRemainingTime(item.shovedUntil - now)}`;

      info.append(title, eta);

      const surfaceBtn = document.createElement("button");
      surfaceBtn.type = "button";
      surfaceBtn.className = "restore-btn";
      surfaceBtn.textContent = "Surface Now";
      surfaceBtn.addEventListener("click", () => {
        surfaceTask(item.id);
        renderShovedList();
      });

      li.append(info, surfaceBtn);
      shovedListEl.appendChild(li);
    }
  }

  function openShovedModal() {
    checkExpiredShoves();
    renderShovedList();
    shovedModal.hidden = false;
  }

  function closeShovedModal() {
    shovedModal.hidden = true;
    shovedLogBtn.focus();
  }

  function renderDoneList() {
    doneListEl.innerHTML = "";
    doneEmptyEl.hidden = state.doneTasks.length > 0;

    for (const item of state.doneTasks) {
      const li = document.createElement("li");
      li.className = "done-item";

      const span = document.createElement("span");
      span.className = "done-item-text";
      span.textContent = item.text;

      const restoreBtn = document.createElement("button");
      restoreBtn.type = "button";
      restoreBtn.className = "restore-btn";
      restoreBtn.textContent = "Re-boil";
      restoreBtn.addEventListener("click", () => {
        state.doneTasks = state.doneTasks.filter((d) => d.id !== item.id);
        addNewTask(item.text, item.flavor);
        saveState();
        updateCounters();
        renderDoneList();
      });

      li.append(span, restoreBtn);
      doneListEl.appendChild(li);
    }
  }

  function openDoneModal() {
    renderDoneList();
    doneModal.hidden = false;
  }

  function closeDoneModal() {
    doneModal.hidden = true;
    doneLogBtn.focus();
  }

  function updateSoundUI() {
    soundBtn.setAttribute("aria-pressed", String(soundEnabled));
    soundIcon.textContent = soundEnabled ? "🔊" : "🔇";
  }

  // Event wiring
  addTaskBtn.addEventListener("click", openAddModal);
  closeAddModalBtn.addEventListener("click", closeAddModal);
  cancelAddBtn.addEventListener("click", closeAddModal);

  addModal.addEventListener("click", (e) => {
    if (e.target === addModal) closeAddModal();
  });

  flavorChips.forEach((chip) => {
    chip.addEventListener("click", () => {
      selectedFlavor = chip.dataset.flavor || "cream";
      flavorChips.forEach((c) => c.classList.toggle("is-selected", c === chip));
    });
  });

  addTaskForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const val = taskInput.value.trim();
    if (!val) return;
    addNewTask(val, selectedFlavor);
    closeAddModal();
  });

  shovedLogBtn.addEventListener("click", openShovedModal);
  closeShovedModalBtn.addEventListener("click", closeShovedModal);
  shovedModal.addEventListener("click", (e) => {
    if (e.target === shovedModal) closeShovedModal();
  });

  surfaceAllBtn.addEventListener("click", () => {
    const shoved = getShovedTasks();
    for (const item of shoved) {
      delete item.shovedUntil;
      if (!bodies.has(item.id)) {
        spawnBodyForTask(item, state.tasks.length - 1, true);
      }
    }
    saveState();
    updateCounters();
    updateEmptyState();
    renderShovedList();
    playPlopSound(200, 390);
    closeShovedModal();
  });

  doneLogBtn.addEventListener("click", openDoneModal);
  closeDoneModalBtn.addEventListener("click", closeDoneModal);
  doneModal.addEventListener("click", (e) => {
    if (e.target === doneModal) closeDoneModal();
  });

  clearDoneBtn.addEventListener("click", () => {
    state.doneTasks = [];
    saveState();
    updateCounters();
    renderDoneList();
  });

  resetDefaultsBtn.addEventListener("click", () => {
    for (const def of DEFAULT_TASKS) {
      const existing = state.tasks.find(
        (t) => t.text.toLowerCase() === def.text.toLowerCase()
      );
      if (!existing) {
        addNewTask(def.text, def.flavor);
      } else if (isTaskShoved(existing)) {
        surfaceTask(existing.id);
      }
    }
    closeDoneModal();
  });

  stirBtn.addEventListener("click", stirSoup);
  ladleTrigger.addEventListener("click", stirSoup);
  ladleTrigger.addEventListener("keydown", (e) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      stirSoup();
    }
  });

  soundBtn.addEventListener("click", () => {
    soundEnabled = !soundEnabled;
    updateSoundUI();
    saveState();
    if (soundEnabled) playPopSound();
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      if (!addModal.hidden) closeAddModal();
      if (!shovedModal.hidden) closeShovedModal();
      if (!doneModal.hidden) closeDoneModal();
    }
  });

  document.addEventListener("visibilitychange", () => {
    if (!document.hidden) {
      checkExpiredShoves();
    }
  });
  window.addEventListener("focus", checkExpiredShoves);
  setInterval(checkExpiredShoves, 15000);

  if (typeof ResizeObserver !== "undefined") {
    const ro = new ResizeObserver(updateSurfaceMetrics);
    ro.observe(soupSurface);
  } else {
    window.addEventListener("resize", updateSurfaceMetrics);
  }

  // Boot
  updateSoundUI();
  updateSurfaceMetrics();
  checkExpiredShoves();
  syncBodiesWithTasks();
  requestAnimationFrame((t) => {
    lastFrameTime = t;
    spawnRisingBubble(t, 0.15);
    spawnRisingBubble(t, 0.45);
    spawnRisingBubble(t, 0.72);
    nextRisingSpawnAt = t + 450;
    requestAnimationFrame(stepPhysics);
  });
})();
