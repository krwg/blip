(() => {
  "use strict";

  const T = window.BLIP_I18N || {};
  const REPO = "krwg/blip";
  const API_LATEST = `https://api.github.com/repos/${REPO}/releases/latest`;
  const API_LIST = `https://api.github.com/repos/${REPO}/releases?per_page=20`;
  const CACHE_KEY = "blip_releases_v5";
  const CACHE_MS = 10 * 60 * 1000;

  const root = document.documentElement;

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
    if (/win/i.test(s)) return "win";
    if (/mac/i.test(s)) return "mac";
    if (/linux|x11|cros/i.test(s)) return "linux";
    return "win";
  };

  const osOf = (name) => {
    if (/\.exe$/i.test(name) || /win/i.test(name)) return "win";
    if (/\.dmg$/i.test(name) || /mac|\.pkg$/i.test(name)) return "mac";
    if (/\.AppImage$/i.test(name) || /\.deb$/i.test(name) || /linux/i.test(name)) return "linux";
    return null;
  };

  const isInstaller = (name) =>
    !/^SHA256SUMS$/i.test(name) &&
    !/\.(blockmap|ya?ml|json|txt|md|sig|asc)$/i.test(name) &&
    /\.(exe|dmg|pkg|AppImage|deb|rpm|msi|zip)$/i.test(name);

  const rankAsset = (name) => {
    if (/setup/i.test(name) && /\.exe$/i.test(name)) return 0;
    if (/\.exe$/i.test(name) && !/portable/i.test(name)) return 1;
    if (/\.dmg$/i.test(name)) return 0;
    if (/\.AppImage$/i.test(name)) return 0;
    if (/\.deb$/i.test(name)) return 1;
    if (/portable/i.test(name)) return 2;
    return 3;
  };

  const assetsForOs = (assets, os) =>
    (assets || [])
      .filter((a) => isInstaller(a.name) && osOf(a.name) === os)
      .sort((a, b) => rankAsset(a.name) - rankAsset(b.name) || a.name.localeCompare(b.name));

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

  const formatVer = (tag) => {
    const bare = String(tag || "").replace(/^v/i, "").trim();
    return bare ? `[${bare}]` : "";
  };

  const mapRelease = (j) => ({
    tag: j.tag_name,
    name: j.name || j.tag_name,
    url: j.html_url,
    prerelease: !!j.prerelease,
    assets: (j.assets || []).map((a) => ({ name: a.name, url: a.browser_download_url, size: a.size, digest: a.digest || "" })),
  });

  const getReleases = async () => {
    try {
      const raw = sessionStorage.getItem(CACHE_KEY);
      if (raw) {
        const c = JSON.parse(raw);
        if (Date.now() - c.t < CACHE_MS) return c.d;
      }
    } catch (_) {}

    const headers = { Accept: "application/vnd.github+json" };
    const [latestRes, listRes] = await Promise.all([fetch(API_LATEST, { headers }), fetch(API_LIST, { headers })]);
    if (!latestRes.ok) throw new Error("HTTP " + latestRes.status);
    const latest = mapRelease(await latestRes.json());
    let beta = null;
    if (listRes.ok) {
      const list = await listRes.json();
      const hit = (list || []).find((r) => r.prerelease && /beta/i.test(r.tag_name || ""));
      if (hit) beta = mapRelease(hit);
    }
    const d = { stable: latest, beta };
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
  const ver = document.getElementById("ver");
  const sums = document.getElementById("sums");
  const modal = document.getElementById("dl-modal");
  const betaCheck = document.getElementById("dl-beta");
  const osGroup = document.getElementById("dl-os");
  const assetSelect = document.getElementById("dl-asset");
  const assetEmpty = document.getElementById("dl-asset-empty");
  const tagEl = document.getElementById("dl-tag");
  const goBtn = document.getElementById("dl-go");
  const closeBtn = document.getElementById("dl-close");

  let catalog = null;
  let selectedOs = detectOS();

  const currentRelease = () => {
    if (!catalog) return null;
    if (betaCheck && betaCheck.checked && catalog.beta) return catalog.beta;
    return catalog.stable;
  };

  const paintOs = () => {
    if (!osGroup) return;
    for (const tile of osGroup.querySelectorAll(".os-tile")) {
      const on = tile.getAttribute("data-os") === selectedOs;
      tile.classList.toggle("is-active", on);
      tile.setAttribute("aria-pressed", on ? "true" : "false");
    }
  };

  const refreshAssets = () => {
    if (!assetSelect) return;
    const rel = currentRelease();
    const list = rel ? assetsForOs(rel.assets, selectedOs) : [];
    assetSelect.textContent = "";
    if (tagEl) tagEl.textContent = rel ? formatVer(rel.tag) : "";
    if (!list.length) {
      assetSelect.hidden = true;
      if (assetEmpty) assetEmpty.hidden = false;
      if (goBtn) goBtn.disabled = true;
      return;
    }
    assetSelect.hidden = false;
    if (assetEmpty) assetEmpty.hidden = true;
    for (const a of list) {
      const opt = document.createElement("option");
      opt.value = a.url;
      const mb = a.size ? ` · ${(a.size / 1048576).toFixed(0)} MB` : "";
      opt.textContent = a.name + mb;
      assetSelect.append(opt);
    }
    if (goBtn) goBtn.disabled = false;
  };

  const openModal = () => {
    if (!modal) {
      window.location.href = "https://github.com/krwg/blip/releases/latest";
      return;
    }
    selectedOs = detectOS();
    paintOs();
    if (betaCheck) {
      betaCheck.checked = false;
      betaCheck.disabled = !(catalog && catalog.beta);
    }
    refreshAssets();
    if (typeof modal.showModal === "function") modal.showModal();
    else modal.setAttribute("open", "");
  };

  const closeModal = () => {
    if (!modal) return;
    if (typeof modal.close === "function") modal.close();
    else modal.removeAttribute("open");
  };

  const startDownload = () => {
    const url = assetSelect && assetSelect.value;
    if (!url) return;
    const a = document.createElement("a");
    a.href = url;
    a.rel = "noopener";
    a.download = "";
    document.body.appendChild(a);
    a.click();
    a.remove();
    closeModal();
  };

  if (btn) {
    btn.addEventListener("click", (e) => {
      e.preventDefault();
      openModal();
    });
  }
  if (closeBtn) closeBtn.addEventListener("click", closeModal);
  if (goBtn) goBtn.addEventListener("click", startDownload);
  if (betaCheck) betaCheck.addEventListener("change", refreshAssets);
  if (osGroup) {
    osGroup.addEventListener("click", (e) => {
      const tile = e.target.closest(".os-tile");
      if (!tile || !osGroup.contains(tile)) return;
      selectedOs = tile.getAttribute("data-os");
      paintOs();
      refreshAssets();
    });
  }
  if (modal) {
    modal.addEventListener("click", (e) => {
      if (e.target === modal) closeModal();
    });
  }

  getReleases()
    .then(async (data) => {
      catalog = data;
      const label = formatVer(data.stable && data.stable.tag);
      if (ver && label) ver.textContent = label;
      if (btn) btn.textContent = T.dlOpen || "Download";
      if (betaCheck) betaCheck.disabled = !data.beta;
      paintSums(await loadSums(data.stable));
    })
    .catch(() => {
      if (btn) btn.textContent = T.dlOpen || "Download";
    });
})();
