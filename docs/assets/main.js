(() => {
  "use strict";

  const T = window.BLIP_I18N || {};
  const REPO = "krwg/blip";
  const API = `https://api.github.com/repos/${REPO}/releases/latest`;
  const CACHE_KEY = "blip_latest_release_v2";
  const CACHE_MS = 10 * 60 * 1000;

  const root = document.documentElement;
  const fmt = (s, o) => String(s || "").replace(/\{(\w+)\}/g, (_, k) => (o && o[k] != null ? o[k] : ""));

  const themeBtn = document.getElementById("theme");
  const paintTheme = () => {
    if (!themeBtn) return;
    const dark = root.getAttribute("data-theme") !== "light";
    themeBtn.textContent = dark ? "\u2600" : "\u263E";
    themeBtn.setAttribute("aria-label", dark ? T.toLight || "Light theme" : T.toDark || "Dark theme");
  };
  if (themeBtn) {
    themeBtn.addEventListener("click", () => {
      const next = root.getAttribute("data-theme") === "light" ? "dark" : "light";
      root.setAttribute("data-theme", next);
      try {
        localStorage.setItem("blip_theme", next);
      } catch (_) {}
      paintTheme();
    });
    paintTheme();
  }

  const detectOS = () => {
    const uaData = navigator.userAgentData && navigator.userAgentData.platform;
    const s = `${uaData || ""} ${navigator.platform || ""} ${navigator.userAgent || ""}`;
    if (/android|iphone|ipad|ipod/i.test(s)) return null;
    if (/win/i.test(s)) return "win";
    if (/mac/i.test(s)) return "mac";
    if (/linux|x11|cros/i.test(s)) return "linux";
    return null;
  };

  const pickAsset = (assets, os) => {
    const by = (re, not) => assets.find((a) => re.test(a.name) && !(not && not.test(a.name)));
    if (os === "win") return by(/\.exe$/i, /portable/i) || by(/\.exe$/i);
    if (os === "mac") return by(/\.dmg$/i) || by(/mac.*\.zip$/i);
    if (os === "linux") return by(/\.AppImage$/i) || by(/\.deb$/i);
    return null;
  };

  const parseSums = (text) => {
    const out = [];
    for (const line of String(text || "").split(/\r?\n/)) {
      const m = line.match(/^([a-fA-F0-9]{64})\s+\*?(\S+)\s*$/);
      if (!m) continue;
      const name = m[2].replace(/^\.\//, "");
      if (/SHA256SUMS/i.test(name) || /\.(blockmap|ya?ml)$/i.test(name)) continue;
      out.push({ name, hash: m[1].toLowerCase() });
    }
    return out;
  };

  const rowsFromDigests = (assets) =>
    assets
      .filter((a) => /^sha256:/i.test(a.digest) && !/^SHA256SUMS$/i.test(a.name) && !/\.(blockmap|ya?ml)$/i.test(a.name))
      .map((a) => ({ name: a.name, hash: a.digest.replace(/^sha256:/i, "").toLowerCase() }));

  const paintSums = (rows) => {
    if (!sums || !rows.length) return;
    const tbody = sums.querySelector("tbody");
    tbody.textContent = "";
    for (const a of rows) {
      const tr = document.createElement("tr");
      tr.className = "sum-row";
      tr.title = T.copyHint || "Click to copy hash";
      tr.tabIndex = 0;
      const n = document.createElement("td");
      n.className = "mono";
      n.textContent = a.name;
      const h = document.createElement("td");
      h.className = "mono sha";
      h.textContent = a.hash;
      tr.append(n, h);
      const copy = async () => {
        try {
          await navigator.clipboard.writeText(a.hash);
          h.textContent = T.copied || "Copied";
          setTimeout(() => {
            h.textContent = a.hash;
          }, 1200);
        } catch (_) {}
      };
      tr.addEventListener("click", copy);
      tr.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          copy();
        }
      });
      tbody.append(tr);
    }
  };

  const paintOs = (assets, releaseUrl) => {
    const row = document.getElementById("os-links");
    if (!row) return;
    const labels = { win: T.osWin || "Windows", mac: T.osMac || "macOS", linux: T.osLinux || "Linux" };
    row.textContent = "";
    for (const os of ["win", "mac", "linux"]) {
      const a = document.createElement("a");
      a.className = "chip";
      const asset = pickAsset(assets, os);
      a.href = asset ? asset.url : releaseUrl;
      a.textContent = labels[os];
      row.append(a);
    }
  };

  const getRelease = async () => {
    try {
      const raw = sessionStorage.getItem(CACHE_KEY);
      if (raw) {
        const c = JSON.parse(raw);
        if (Date.now() - c.t < CACHE_MS) return c.d;
      }
    } catch (_) {}
    const res = await fetch(API, { headers: { Accept: "application/vnd.github+json" } });
    if (!res.ok) throw new Error("HTTP " + res.status);
    const j = await res.json();
    const d = {
      tag: j.tag_name,
      url: j.html_url,
      assets: (j.assets || []).map((a) => ({ name: a.name, url: a.browser_download_url, size: a.size, digest: a.digest || "" })),
    };
    try {
      sessionStorage.setItem(CACHE_KEY, JSON.stringify({ t: Date.now(), d }));
    } catch (_) {}
    return d;
  };

  const loadSums = async (rel) => {
    const file = rel.assets.find((a) => /^SHA256SUMS$/i.test(a.name));
    if (file) {
      try {
        const text = await fetch(file.url).then((r) => {
          if (!r.ok) throw new Error("HTTP " + r.status);
          return r.text();
        });
        const rows = parseSums(text);
        if (rows.length) return rows;
      } catch (_) {}
    }
    return rowsFromDigests(rel.assets);
  };

  const btn = document.getElementById("dl");
  const meta = document.getElementById("dl-meta");
  const ver = document.getElementById("ver");
  const sums = document.getElementById("sums");

  getRelease()
    .then(async (rel) => {
      const v = String(rel.tag || "").replace(/^v/i, "");
      if (ver && v) ver.textContent = "v" + v;

      const os = detectOS();
      const asset = os ? pickAsset(rel.assets, os) : null;
      if (btn) {
        if (asset) {
          btn.href = asset.url;
          btn.textContent = fmt(T["dl_" + os], { v });
          if (meta) meta.textContent = fmt(T.dlMeta, { size: (asset.size / 1048576).toFixed(0), name: asset.name });
        } else {
          btn.href = rel.url;
          btn.textContent = fmt(T.dlGeneric, { v });
        }
      }

      paintOs(rel.assets, rel.url);
      paintSums(await loadSums(rel));
    })
    .catch(() => {});
})();
