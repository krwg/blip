/* BLIP landing: interactive 8x8 grid.
   Click a cell to pick your ID. Peers appear as the discovery pulse reaches them.
   The "Internet" toggle changes nothing on the grid, which is the point. */
(() => {
  "use strict";

  const canvas = document.getElementById("grid");
  if (!canvas) return;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  const statusEl = document.getElementById("grid-status");
  const noteEl = document.getElementById("grid-note");
  const toggle = document.getElementById("net-toggle");
  const toggleLabel = document.getElementById("net-label");

  const T = window.BLIP_I18N || {};
  const fmt = (s, o) => String(s || "").replace(/\{(\w+)\}/g, (_, k) => (o && o[k] != null ? o[k] : ""));

  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const N = 8;
  const TOTAL = N * N;
  const PULSE_EVERY = 3600;
  const PULSE_LIFE = 1400;
  const PACKET_LIFE = 700;

  let me = 27;
  let online = true;
  let peers = []; // {id, at, lat}
  let packets = []; // {id, t0, rev}
  let startT = performance.now();
  let nextPacketAt = 900;
  let size = 0;
  let dpr = 1;
  let flash = null; // {id, until}
  let noteTimer = 0;
  let lastCount = -1;
  let raf = 0;
  let running = false;
  let visible = true;

  const cssVar = (name) => getComputedStyle(document.documentElement).getPropertyValue(name).trim();

  function geom() {
    const gap = Math.max(2, size * 0.014);
    const cell = (size - gap * (N - 1)) / N;
    return { gap, cell };
  }

  function center(id) {
    const { gap, cell } = geom();
    const i = id - 1;
    const col = i % N;
    const row = Math.floor(i / N);
    return { x: col * (cell + gap) + cell / 2, y: row * (cell + gap) + cell / 2 };
  }

  function plan() {
    const pool = [];
    for (let i = 1; i <= TOTAL; i++) if (i !== me) pool.push(i);
    for (let i = pool.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [pool[i], pool[j]] = [pool[j], pool[i]];
    }
    const count = 5 + Math.floor(Math.random() * 3);
    const maxR = size * 1.45 || 1;
    const c0 = center(me);
    peers = pool.slice(0, count).map((id) => {
      const c = center(id);
      const d = Math.hypot(c.x - c0.x, c.y - c0.y);
      return {
        id,
        at: 150 + (d / maxR) * PULSE_LIFE + Math.random() * 80,
        lat: 1 + Math.floor(Math.random() * 8),
      };
    });
    packets = [];
    startT = performance.now();
    nextPacketAt = 900;
    lastCount = -1;
  }

  function elapsedNow() {
    return reduce ? 1e6 : performance.now() - startT;
  }

  function visiblePeers(el) {
    return peers.filter((p) => el >= p.at);
  }

  function setNote(text, ms) {
    if (!noteEl) return;
    clearTimeout(noteTimer);
    noteEl.textContent = text;
    if (ms) noteTimer = setTimeout(defaultNote, ms);
  }

  function defaultNote() {
    if (noteEl) noteEl.textContent = online ? T.noteOn || "" : T.noteOff || "";
  }

  function updateStatus(n) {
    if (!statusEl) return;
    statusEl.textContent = n === 0 ? fmt(T.scanning, { id: me }) : fmt(T.status, { id: me, n });
  }

  function draw() {
    const el = elapsedNow();
    const accent = cssVar("--accent");
    const ink = cssVar("--accent-ink");
    const line = cssVar("--line");
    const panel = cssVar("--panel");
    const danger = cssVar("--danger");
    const fg = cssVar("--fg");
    const { gap, cell } = geom();
    const vis = visiblePeers(el);

    if (vis.length !== lastCount) {
      lastCount = vis.length;
      updateStatus(vis.length);
    }

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, size, size);
    ctx.lineJoin = "miter";

    const occupied = new Set(vis.map((p) => p.id));
    occupied.add(me);

    // empty cells
    ctx.strokeStyle = line;
    ctx.lineWidth = 1;
    for (let id = 1; id <= TOTAL; id++) {
      if (occupied.has(id)) continue;
      const c = center(id);
      ctx.strokeRect(Math.round(c.x - cell / 2) + 0.5, Math.round(c.y - cell / 2) + 0.5, Math.round(cell) - 1, Math.round(cell) - 1);
    }

    // links
    const c0 = center(me);
    ctx.strokeStyle = accent;
    ctx.lineWidth = 1;
    for (const p of vis) {
      const c = center(p.id);
      ctx.globalAlpha = 0.3 * Math.min(1, (el - p.at) / 300);
      ctx.beginPath();
      ctx.moveTo(c0.x, c0.y);
      ctx.lineTo(c.x, c.y);
      ctx.stroke();
    }
    ctx.globalAlpha = 1;

    const fontId = Math.max(9, Math.round(cell * 0.28));
    const fontMs = Math.max(8, Math.round(cell * 0.2));
    const showMs = cell > 34;
    const pulseIdx = Math.floor(el / PULSE_EVERY);

    // peer cells
    for (const p of vis) {
      const c = center(p.id);
      const x = c.x - cell / 2;
      const y = c.y - cell / 2;
      const age = el - p.at;
      const a = Math.min(1, age / 300);
      ctx.fillStyle = panel;
      ctx.fillRect(x, y, cell, cell);
      ctx.globalAlpha = 0.16 + (age < 450 ? (1 - age / 450) * 0.5 : 0);
      ctx.fillStyle = accent;
      ctx.fillRect(x, y, cell, cell);
      ctx.globalAlpha = a;
      ctx.strokeStyle = accent;
      ctx.lineWidth = 1.5;
      ctx.strokeRect(x + 0.75, y + 0.75, cell - 1.5, cell - 1.5);
      ctx.fillStyle = accent;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.font = `600 ${fontId}px ui-monospace, Menlo, Consolas, monospace`;
      ctx.fillText(String(p.id), c.x, c.y - (showMs ? fontMs * 0.5 : 0));
      if (showMs) {
        const ms = Math.max(1, p.lat + ((pulseIdx + p.id) % 3) - 1);
        ctx.globalAlpha = a * 0.7;
        ctx.font = `${fontMs}px ui-monospace, Menlo, Consolas, monospace`;
        ctx.fillText(ms + " ms", c.x, c.y + fontId * 0.62);
      }
      ctx.globalAlpha = 1;
    }

    // me
    {
      const x = c0.x - cell / 2;
      const y = c0.y - cell / 2;
      ctx.fillStyle = accent;
      ctx.fillRect(x, y, cell, cell);
      ctx.fillStyle = ink;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.font = `800 ${fontId + 2}px ui-monospace, Menlo, Consolas, monospace`;
      ctx.fillText(String(me), c0.x, c0.y);
    }

    // flash on taken id
    if (flash && performance.now() < flash.until) {
      const c = center(flash.id);
      ctx.strokeStyle = danger;
      ctx.lineWidth = 2;
      ctx.strokeRect(c.x - cell / 2 + 1, c.y - cell / 2 + 1, cell - 2, cell - 2);
    } else {
      flash = null;
    }

    if (!reduce) {
      // packets
      if (el >= nextPacketAt && vis.length) {
        const p = vis[Math.floor(Math.random() * vis.length)];
        packets.push({ id: p.id, t0: el, rev: Math.random() < 0.5 });
        nextPacketAt = el + 500 + Math.random() * 700;
      }
      packets = packets.filter((k) => el - k.t0 < PACKET_LIFE);
      ctx.fillStyle = fg;
      const s = Math.max(3, cell * 0.13);
      for (const k of packets) {
        const t = (el - k.t0) / PACKET_LIFE;
        const c = center(k.id);
        const u = k.rev ? 1 - t : t;
        ctx.fillRect(c0.x + (c.x - c0.x) * u - s / 2, c0.y + (c.y - c0.y) * u - s / 2, s, s);
      }

      // discovery / heartbeat ring
      const age = el - pulseIdx * PULSE_EVERY;
      if (age < PULSE_LIFE) {
        const k = age / PULSE_LIFE;
        ctx.strokeStyle = accent;
        ctx.globalAlpha = (1 - k) * 0.8;
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.arc(c0.x, c0.y, k * size * 1.45, 0, Math.PI * 2);
        ctx.stroke();
        ctx.globalAlpha = 1;
      }
    }
  }

  function frame() {
    raf = 0;
    if (!running) return;
    draw();
    raf = requestAnimationFrame(frame);
  }

  function start() {
    if (reduce || running || !visible || document.hidden) return;
    running = true;
    raf = requestAnimationFrame(frame);
  }

  function stop() {
    running = false;
    if (raf) cancelAnimationFrame(raf);
    raf = 0;
  }

  function resize() {
    const w = Math.round(canvas.clientWidth);
    if (!w) return;
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    const first = size === 0;
    size = w;
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(w * dpr);
    if (first) plan();
    draw();
  }

  function tryMove(id) {
    if (id < 1 || id > TOTAL || id === me) return;
    const taken = visiblePeers(elapsedNow()).some((p) => p.id === id);
    if (taken) {
      flash = { id, until: performance.now() + 900 };
      setNote(fmt(T.taken, { id }), 2600);
      if (reduce) draw();
      return;
    }
    me = id;
    plan();
    defaultNote();
    draw();
  }

  canvas.addEventListener("click", (e) => {
    const r = canvas.getBoundingClientRect();
    const x = ((e.clientX - r.left) / r.width) * size;
    const y = ((e.clientY - r.top) / r.height) * size;
    const { gap, cell } = geom();
    const col = Math.floor(x / (cell + gap));
    const row = Math.floor(y / (cell + gap));
    if (col < 0 || col >= N || row < 0 || row >= N) return;
    tryMove(row * N + col + 1);
  });

  canvas.addEventListener("keydown", (e) => {
    const d = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -N, ArrowDown: N }[e.key];
    if (!d) return;
    e.preventDefault();
    const col = (me - 1) % N;
    if ((d === -1 && col === 0) || (d === 1 && col === N - 1)) return;
    tryMove(me + d);
  });

  if (toggle) {
    toggle.addEventListener("click", () => {
      online = !online;
      toggle.setAttribute("aria-pressed", online ? "false" : "true");
      if (toggleLabel) toggleLabel.textContent = online ? T.netOn : T.netOff;
      defaultNote();
    });
    if (toggleLabel) toggleLabel.textContent = T.netOn || "";
  }

  if (T.aria) canvas.setAttribute("aria-label", T.aria);
  defaultNote();

  if ("ResizeObserver" in window) new ResizeObserver(resize).observe(canvas);
  else window.addEventListener("resize", resize);

  new MutationObserver(() => draw()).observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });

  if ("IntersectionObserver" in window) {
    new IntersectionObserver(
      (entries) => {
        visible = entries[0].isIntersecting;
        visible ? start() : stop();
      },
      { threshold: 0.05 }
    ).observe(canvas);
  }

  document.addEventListener("visibilitychange", () => (document.hidden ? stop() : start()));

  resize();
  start();
})();
