import fs from "node:fs/promises";
import path from "node:path";

const USERNAME = "eng-kerolos-adel";
const PORTFOLIO_BASE = "https://kerolos-adel.vercel.app";
const YOUTUBE_CHANNEL_ID = "UCXhqYKqesazGcEx-DsA9XEg";

const ROOT_DIR = process.cwd();
const README_EN_PATH = path.join(ROOT_DIR, "README.md");
const README_AR_PATH = path.join(ROOT_DIR, "README.ar.md");
const BRIEF_PATH = path.join(ROOT_DIR, "BRIEF.md");
const GENERATED_DIR = path.join(ROOT_DIR, "assets", "generated");
const ENDORSEMENTS_PATH = path.join(ROOT_DIR, "data", "endorsements.json");
const CHALLENGE_PATH = path.join(ROOT_DIR, "data", "challenge.json");
const CHALLENGE_BANK_PATH = path.join(ROOT_DIR, "data", "challenges-bank.json");
const POLL_PATH = path.join(ROOT_DIR, "data", "poll.json");
const GUESTBOOK_PATH = path.join(ROOT_DIR, "data", "guestbook.json");
const GITHUB_CACHE_PATH = path.join(ROOT_DIR, "data", "github-cache.json");

const LANG_COLORS = {
  TypeScript: "#3178c6",
  JavaScript: "#f1e05a",
  Dart: "#00B4AB",
  Python: "#3572A5",
  HTML: "#e34c26",
  CSS: "#563d7c",
  "C#": "#178600",
  "C++": "#f34b7d",
  Shell: "#89e051",
  Go: "#00ADD8",
};

const SHORT_LANG = {
  TypeScript: "TS",
  JavaScript: "JS",
  Python: "Py",
};

const VIDEO_REPO_MAP = [
  { id: "CIx-NtBT1Wg", pattern: /merkle/i, repo: "merkle-tree-ts" },
  { id: "6QYKSuCdxsY", pattern: /أدوات|arsenal/i, repo: "kero-arsenal" },
  { id: "s4D0_qzVEEM", pattern: /المتصفح|tab/i, repo: "tab-sync" },
  { id: "9h5QFJCBd5M", pattern: /تروكولر|جوجل|bloom/i, repo: "bloom-filter-redis" },
  { id: "3W0Y5idDpM0", pattern: /الهجمات|security/i, repo: "web-security-top5" },
];

const UPTIME_TARGETS = [
  { name: "Portfolio & MCP", host: "kerolos-adel.vercel.app", url: "https://kerolos-adel.vercel.app/" },
  { name: "Amonious Mourad", host: "manss-portfolio.vercel.app", url: "https://manss-portfolio.vercel.app/" },
  { name: "Nevin Assad", host: "nevin-xi.vercel.app", url: "https://nevin-xi.vercel.app/" },
  { name: "SDUI Starter", host: "sdui-starter.vercel.app", url: "https://sdui-starter.vercel.app/" },
];

const OSS_CURATED = [
  {
    name: "flutter-riverpod-template",
    fallbackDesc: "Feature-first Flutter template with Riverpod, GoRouter & Firebase.",
    fallbackLang: "Dart",
  },
  {
    name: "macOS-Github-Actions",
    fallbackDesc: "Build & package macOS apps from Windows via cloud runners.",
    fallbackLang: "Shell",
  },
  {
    name: "web-security-top5",
    fallbackDesc: "Practical demos & mitigations for critical web vulnerabilities.",
    fallbackLang: "JavaScript",
  },
  {
    name: "merkle-tree-ts",
    fallbackDesc: "TypeScript Merkle Tree for O(log N) data integrity verification.",
    fallbackLang: "TypeScript",
  },
  {
    name: "kero-arsenal",
    fallbackDesc: "Curated developer productivity tools featured on KeroCodes.",
    fallbackLang: "TypeScript",
  },
  {
    name: "tab-sync",
    fallbackDesc: "Cross-tab browser state sync in 3 lines without a backend.",
    fallbackLang: "JavaScript",
  },
];

function findCompanionRepo(video) {
  const byId = VIDEO_REPO_MAP.find((m) => m.id === video.id);
  if (byId) return byId.repo;
  const byTitle = VIDEO_REPO_MAP.find((m) => m.pattern.test(video.title || ""));
  return byTitle ? byTitle.repo : null;
}

function escapeXml(str) {
  return String(str ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

function escapeMd(str) {
  return String(str ?? "")
    .replace(/\|/g, "\\|")
    .replace(/\r?\n/g, " ")
    .trim();
}

function formatCompactNumber(num) {
  const n = Number(num) || 0;
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1).replace(/\.0$/, "")}M`;
  if (n >= 1_000) return `${(n / 1_000).toFixed(1).replace(/\.0$/, "")}K`;
  return String(n);
}

function formatDuration(iso) {
  if (!iso) return "Video";
  const match = String(iso).match(/PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?/);
  if (!match) return "Video";
  const h = Number(match[1] || 0);
  const m = Number(match[2] || 0);
  const s = Number(match[3] || 0);
  const pad = (v) => String(v).padStart(2, "0");
  return h > 0 ? `${h}:${pad(m)}:${pad(s)}` : `${m}:${pad(s)}`;
}

function formatDate(iso) {
  if (!iso) return "";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  return d.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
  });
}

function formatRelativeTime(iso) {
  if (!iso) return "recent";
  const ts = new Date(iso).getTime();
  if (Number.isNaN(ts)) return "recent";
  const diffSec = Math.max(0, Math.floor((Date.now() - ts) / 1000));
  const mins = Math.floor(diffSec / 60);
  if (mins < 60) return `${Math.max(1, mins)}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  const days = Math.floor(hrs / 24);
  if (days < 30) return `${days}d ago`;
  const months = Math.floor(days / 30);
  return `${months}mo ago`;
}

function cleanVideoTitle(title) {
  return String(title ?? "")
    .replace(/#[\p{L}\p{N}_-]+/gu, "")
    .replace(/\s+/g, " ")
    .trim();
}

function truncateText(str, maxLen) {
  const s = String(str ?? "").trim();
  if (s.length <= maxLen) return s;
  return `${s.slice(0, maxLen - 1).trimEnd()}…`;
}

async function fileExists(p) {
  try {
    await fs.access(p);
    return true;
  } catch {
    return false;
  }
}

async function fetchWithTimeout(url, options = {}, timeoutMs = 12000) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(url, {
      ...options,
      headers: {
        "User-Agent": "eng-kerolos-adel-profile-sync/4.0",
        ...options.headers,
      },
      signal: controller.signal,
    });
  } finally {
    clearTimeout(timer);
  }
}

async function fetchJson(url, headers = {}) {
  const res = await fetchWithTimeout(url, {
    headers: { Accept: "application/json", ...headers },
  });
  if (!res.ok) throw new Error(`HTTP ${res.status} for ${url}`);
  return await res.json();
}

async function fetchText(url, headers = {}) {
  const res = await fetchWithTimeout(url, { headers });
  if (!res.ok) throw new Error(`HTTP ${res.status} for ${url}`);
  return await res.text();
}

async function fetchBase64Image(url) {
  try {
    const res = await fetchWithTimeout(url, {}, 10000);
    if (!res.ok) return null;
    const buf = Buffer.from(await res.arrayBuffer());
    const mime = res.headers.get("content-type")?.split(";")[0] || "image/jpeg";
    return `data:${mime};base64,${buf.toString("base64")}`;
  } catch {
    return null;
  }
}

function describeWmoWeather(code) {
  const n = Number(code);
  if (n === 0) return "Clear";
  if (n === 1 || n === 2) return "Partly Cloudy";
  if (n === 3) return "Overcast";
  if (n === 45 || n === 48) return "Foggy";
  if (n >= 51 && n <= 67) return "Rain";
  if (n >= 80 && n <= 99) return "Showers";
  return "Mild";
}

async function fetchCairoWeather() {
  try {
    const data = await fetchJson(
      "https://api.open-meteo.com/v1/forecast?latitude=30.0131&longitude=31.2089&current=temperature_2m,weather_code,is_day&timezone=Africa%2FCairo"
    );
    const cur = data?.current;
    if (!cur) return null;
    return {
      tempC: Math.round(Number(cur.temperature_2m)),
      condition: describeWmoWeather(cur.weather_code),
      isDay: Number(cur.is_day) === 1,
    };
  } catch {
    return null;
  }
}

async function fetchYoutubeFallback() {
  const url = `https://www.youtube.com/feeds/videos.xml?channel_id=${YOUTUBE_CHANNEL_ID}`;
  const xml = await fetchText(url);
  const entries = [...xml.matchAll(/<entry>([\s\S]*?)<\/entry>/g)].slice(0, 6);
  const videos = entries.map((m) => {
    const block = m[1];
    const id = block.match(/<yt:videoId>([^<]+)<\/yt:videoId>/)?.[1] ?? "";
    const title = block.match(/<title>([^<]+)<\/title>/)?.[1] ?? "YouTube Video";
    const publishedAt = block.match(/<published>([^<]+)<\/published>/)?.[1] ?? "";
    return {
      id,
      title,
      publishedAt,
      viewCount: null,
      duration: null,
      url: `https://www.youtube.com/watch?v=${id}`,
      thumbnail: `https://i.ytimg.com/vi/${id}/mqdefault.jpg`,
    };
  });
  return {
    channel: {
      id: YOUTUBE_CHANNEL_ID,
      name: "KeroCodes",
      subscriberCount: "—",
      videoCount: "—",
      viewCount: "—",
      url: "https://www.youtube.com/@kero-codes",
    },
    videos,
  };
}

async function fetchContributionsHeatmap() {
  try {
    const html = await fetchText(`https://github.com/users/${USERNAME}/contributions`);
    const totalMatch = html.match(/([\d,]+)\s+contributions?\s+in\s+the\s+last\s+year/i);
    const total = totalMatch ? totalMatch[1] : "—";

    const cells = [];
    const tdRegex = /<td\b[^>]*data-date="(\d{4}-\d{2}-\d{2})"[^>]*>/g;
    let m;
    while ((m = tdRegex.exec(html)) !== null) {
      const tag = m[0];
      const date = m[1];
      const levelMatch = tag.match(/data-level="(\d)"/);
      if (levelMatch) {
        cells.push({ date, level: Number(levelMatch[1]) });
      }
    }

    if (cells.length === 0) {
      const altRegex = /data-level="(\d)"[^>]*data-date="(\d{4}-\d{2}-\d{2})"/g;
      while ((m = altRegex.exec(html)) !== null) {
        cells.push({ date: m[2], level: Number(m[1]) });
      }
    }

    cells.sort((a, b) => a.date.localeCompare(b.date));
    return { total, allCells: cells, cells: cells.slice(-140) };
  } catch (err) {
    console.warn("Contributions fetch failed:", err.message);
    return { total: "—", allCells: [], cells: [] };
  }
}

async function fetchRecentCommitsAndEvents(ghHeaders, fallbackRepos = []) {
  try {
    const events = await fetchJson(
      `https://api.github.com/users/${USERNAME}/events/public?per_page=40`,
      ghHeaders
    );
    const seen = new Set();
    const targets = [];

    for (const ev of events) {
      if (ev.type !== "PushEvent" && ev.type !== "CreateEvent") continue;
      const fullRepo = ev.repo?.name;
      if (!fullRepo || seen.has(fullRepo)) continue;
      seen.add(fullRepo);
      targets.push({
        fullRepo,
        shortRepo: fullRepo.split("/")[1] || fullRepo,
        eventType: ev.type,
        createdAt: ev.created_at,
        payloadCommit: ev.payload?.commits?.[0]?.message || null,
        payloadSha: ev.payload?.head?.slice(0, 7) || null,
      });
      if (targets.length >= 5) break;
    }

    const enriched = await Promise.all(
      targets.map(async (t) => {
        try {
          const commits = await fetchJson(
            `https://api.github.com/repos/${t.fullRepo}/commits?per_page=1`,
            ghHeaders
          );
          const latest = Array.isArray(commits) ? commits[0] : null;
          if (latest?.sha) {
            return {
              sha: latest.sha.slice(0, 7),
              repo: t.shortRepo,
              message:
                String(latest.commit?.message || "").split("\n")[0].trim() ||
                "chore: update repository",
              date: latest.commit?.author?.date || t.createdAt,
            };
          }
        } catch {
          // Graceful fallback
        }
        return {
          sha: t.payloadSha || "main",
          repo: t.shortRepo,
          message: t.payloadCommit
            ? String(t.payloadCommit).split("\n")[0].trim()
            : t.eventType === "CreateEvent"
              ? "init: created branch main"
              : "push: updated main branch",
          date: t.createdAt,
        };
      })
    );

    if (enriched.length > 0) return { commits: enriched, events };
  } catch (err) {
    console.warn("Events fetch failed:", err.message);
  }

  return {
    commits: fallbackRepos.slice(0, 5).map((r) => ({
      sha: "HEAD",
      repo: r.name,
      message: r.description || "Updated repository",
      date: r.pushed_at || r.updated_at,
    })),
    events: [],
  };
}

async function probeLiveSites() {
  return Promise.all(
    UPTIME_TARGETS.map(async (target) => {
      const started = performance.now();
      try {
        let res = await fetchWithTimeout(target.url, { method: "HEAD", redirect: "follow" }, 8000);
        if (res.status === 405 || res.status === 403) {
          res = await fetchWithTimeout(target.url, { method: "GET", redirect: "follow" }, 8000);
        }
        const latencyMs = Math.max(12, Math.round(performance.now() - started));
        return {
          ...target,
          ok: res.status >= 200 && res.status < 400,
          status: res.status,
          latencyMs,
        };
      } catch {
        return {
          ...target,
          ok: false,
          status: 0,
          latencyMs: 0,
        };
      }
    })
  );
}

async function loadJsonSafe(filePath, fallback) {
  try {
    const raw = await fs.readFile(filePath, "utf8");
    return JSON.parse(raw);
  } catch {
    return fallback;
  }
}

function buildLanguageBreakdown(repos) {
  const counts = new Map();
  let total = 0;
  for (const r of repos) {
    if (r.fork || !r.language) continue;
    counts.set(r.language, (counts.get(r.language) || 0) + 1);
    total += 1;
  }
  if (total === 0) return [];
  const sorted = [...counts.entries()].sort((a, b) => b[1] - a[1]).slice(0, 4);
  const topTotal = sorted.reduce((acc, [, c]) => acc + c, 0);
  return sorted.map(([lang, count]) => ({
    name: lang,
    count,
    pct: Math.round((count / topTotal) * 100),
    color: LANG_COLORS[lang] || "#64748b",
  }));
}

function computeRhythmStats(allCells, events, repos) {
  let longestStreak = 0;
  let running = 0;
  const weekdayTotals = [0, 0, 0, 0, 0, 0, 0];
  const weekdayNames = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

  for (const cell of allCells) {
    const lvl = Number(cell.level) || 0;
    if (lvl > 0) {
      running += 1;
      if (running > longestStreak) longestStreak = running;
      const dow = new Date(`${cell.date}T00:00:00Z`).getUTCDay();
      weekdayTotals[dow] += lvl;
    } else {
      running = 0;
    }
  }

  let currentStreak = 0;
  for (let i = allCells.length - 1; i >= 0; i--) {
    if ((Number(allCells[i].level) || 0) > 0) {
      currentStreak += 1;
    } else if (i === allCells.length - 1) {
      continue;
    } else {
      break;
    }
  }

  let peakDow = 0;
  for (let d = 1; d < 7; d++) {
    if (weekdayTotals[d] > weekdayTotals[peakDow]) peakDow = d;
  }
  const peakDay = weekdayTotals[peakDow] > 0 ? weekdayNames[peakDow] : "Thu";

  const hourBuckets = new Array(24).fill(0);
  const timestamps = [
    ...(events || []).map((e) => e.created_at),
    ...(repos || []).slice(0, 30).map((r) => r.pushed_at),
  ].filter(Boolean);

  for (const iso of timestamps) {
    const dt = new Date(iso);
    if (Number.isNaN(dt.getTime())) continue;
    const cairoHour = (dt.getUTCHours() + 2) % 24;
    hourBuckets[cairoHour] += 1;
  }

  let bestWindowStart = 20;
  let bestWindowSum = -1;
  for (let h = 0; h < 24; h++) {
    const sum = hourBuckets[h] + hourBuckets[(h + 1) % 24] + hourBuckets[(h + 2) % 24];
    if (sum > bestWindowSum) {
      bestWindowSum = sum;
      bestWindowStart = h;
    }
  }
  const pad2 = (n) => String(n).padStart(2, "0");
  const focusWindow = `${pad2(bestWindowStart)}:00 – ${pad2((bestWindowStart + 3) % 24)}:00 EET`;
  const rhythmType =
    bestWindowStart >= 21 || bestWindowStart < 4
      ? "Night Builder"
      : bestWindowStart >= 17
        ? "Evening Shipper"
        : "Daytime Engineer";

  return { currentStreak, longestStreak, peakDay, hourBuckets, focusWindow, rhythmType };
}

function buildLiveHeroSvg(theme, weather, activeCommit) {
  const isDark = theme === "dark";
  const isDay = weather ? weather.isDay : true;
  const glowColor = isDay ? "#38bdf8" : "#0184ff";
  const glowOpacity = isDark ? (isDay ? "0.24" : "0.18") : isDay ? "0.16" : "0.11";
  const weatherLabel = weather
    ? `Cairo · ${weather.tempC}°C · ${weather.condition}`
    : "Cairo, Egypt · UTC+2";

  const activeText = activeCommit
    ? `${truncateText(activeCommit.repo, 18)} (${formatRelativeTime(activeCommit.date)})`
    : "kerolos-adel.vercel.app";

  const c = isDark
    ? {
        bg1: "#090b10",
        bg2: "#0c0e14",
        bg3: "#0f172a",
        border: "#1f2937",
        dot: "#94a3b8",
        pillBg: "#121622",
        pillStroke: "#1e293b",
        name: "#f8fafc",
        ar: "#94a3b8",
        roleHi: "#38bdf8",
        roleTxt: "#e2e8f0",
        sub: "#94a3b8",
        chipBg: "#0f172a",
        chipTxt: "#cbd5e1",
        codeBg: "#0b0f19",
        codeTop: "#121622",
        kw: "#c084fc",
        fn: "#38bdf8",
        str: "#34d399",
        val: "#fbbf24",
        bool: "#fb923c",
        ln: "#64748b",
      }
    : {
        bg1: "#ffffff",
        bg2: "#f8fafc",
        bg3: "#eff6ff",
        border: "#e2e8f0",
        dot: "#64748b",
        pillBg: "#ffffff",
        pillStroke: "#cbd5e1",
        name: "#0f172a",
        ar: "#475569",
        roleHi: "#0184ff",
        roleTxt: "#1e293b",
        sub: "#475569",
        chipBg: "#ffffff",
        chipTxt: "#334155",
        codeBg: "#ffffff",
        codeTop: "#f1f5f9",
        kw: "#7c3aed",
        fn: "#0284c7",
        str: "#059669",
        val: "#b45309",
        bool: "#ea580c",
        ln: "#94a3b8",
      };

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 296" width="100%" role="img" aria-label="Kerolos Adel — Live Hero Banner">
  <defs>
    <linearGradient id="hBg_${theme}" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="${c.bg1}"/>
      <stop offset="60%" stop-color="${c.bg2}"/>
      <stop offset="100%" stop-color="${c.bg3}"/>
    </linearGradient>
    <radialGradient id="hGlow_${theme}" cx="85%" cy="18%" r="55%">
      <stop offset="0%" stop-color="${glowColor}" stop-opacity="${glowOpacity}"/>
      <stop offset="55%" stop-color="#0184ff" stop-opacity="0.05"/>
      <stop offset="100%" stop-color="#0184ff" stop-opacity="0"/>
    </radialGradient>
    <linearGradient id="hBar_${theme}" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="#0184ff"/>
      <stop offset="100%" stop-color="#38bdf8"/>
    </linearGradient>
    <pattern id="hDots_${theme}" width="24" height="24" patternUnits="userSpaceOnUse">
      <circle cx="2" cy="2" r="1" fill="${c.dot}" fill-opacity="0.14"/>
    </pattern>
  </defs>

  <style>
    .mono { font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, "Liberation Mono", "Courier New", monospace; }
    .sans { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif; }
    @keyframes blink { 0%, 49% { opacity: 1; } 50%, 100% { opacity: 0; } }
    @keyframes glowPulse { 0%, 100% { opacity: 0.72; } 50% { opacity: 1; } }
    .cursor { animation: blink 1.15s infinite; }
    .accent-pulse { animation: glowPulse 3.2s ease-in-out infinite; }
  </style>

  <rect x="1" y="1" width="1198" height="294" rx="16" fill="url(#hBg_${theme})" stroke="${c.border}" stroke-width="1.5"/>
  <rect x="1" y="1" width="1198" height="294" rx="16" fill="url(#hDots_${theme})"/>
  <rect x="1" y="1" width="1198" height="294" rx="16" fill="url(#hGlow_${theme})"/>
  <rect x="44" y="1" width="240" height="3" rx="1.5" fill="url(#hBar_${theme})" class="accent-pulse"/>

  <g transform="translate(44, 40)">
    <rect x="0" y="0" width="278" height="30" rx="8" fill="${c.pillBg}" stroke="${c.pillStroke}" stroke-width="1"/>
    <circle cx="16" cy="15" r="4" fill="#10b981"/>
    <text x="30" y="19.5" class="mono" font-size="12.5" fill="${c.sub}">kerodev@cairo ~ $ <tspan fill="${c.name}">whoami</tspan></text>
    <rect x="241" y="9" width="7" height="12" rx="1" fill="#0184ff" class="cursor"/>

    <text x="0" y="88" class="sans" font-size="48" font-weight="800" letter-spacing="-1.2" fill="${c.name}">Kerolos Adel</text>
    <rect x="306" y="54" width="2.5" height="36" rx="1.25" fill="#0184ff"/>
    <text x="324" y="84" class="sans" font-size="25" font-weight="600" fill="${c.ar}">كيرلس عادل</text>

    <text x="0" y="128" class="sans" font-size="16" font-weight="600" fill="${c.roleHi}">
      Frontend &amp; Mobile Developer  <tspan fill="${c.ln}">·</tspan>  <tspan fill="${c.roleTxt}">Founder @ Kero Codes</tspan>  <tspan fill="${c.ln}">·</tspan>  <tspan fill="${c.roleTxt}">CEO @ Everest Design</tspan>
    </text>

    <text x="0" y="164" class="sans" font-size="15" fill="${c.sub}">
      Started in Photoshop. Obsessed with the pixel. Shipping production Next.js &amp; Flutter.
    </text>

    <g transform="translate(0, 190)">
      <rect x="0" y="0" width="186" height="28" rx="6" fill="${c.chipBg}" stroke="${c.pillStroke}"/>
      <circle cx="14" cy="14" r="3.5" fill="${isDay ? "#f59e0b" : "#38bdf8"}"/>
      <text x="26" y="18.5" class="mono" font-size="11.5" fill="${c.chipTxt}">${escapeXml(weatherLabel)}</text>

      <rect x="198" y="0" width="144" height="28" rx="6" fill="${c.chipBg}" stroke="${c.pillStroke}"/>
      <text x="212" y="18.5" class="mono" font-size="11.5" fill="${c.chipTxt}">CS @ Thebes Academy</text>

      <rect x="354" y="0" width="148" height="28" rx="6" fill="${c.chipBg}" stroke="${c.pillStroke}"/>
      <text x="368" y="18.5" class="mono" font-size="11.5" fill="${c.roleHi}">Creator @ KeroCodes</text>
    </g>
  </g>

  <g transform="translate(708, 34)">
    <rect x="0" y="0" width="448" height="228" rx="12" fill="${c.codeBg}" stroke="${c.pillStroke}" stroke-width="1.2"/>
    <rect x="0" y="0" width="448" height="34" rx="12" fill="${c.codeTop}"/>
    <rect x="0" y="22" width="448" height="12" fill="${c.codeTop}"/>
    <line x1="0" y1="34" x2="448" y2="34" stroke="${c.pillStroke}" stroke-width="1"/>
    <circle cx="18" cy="17" r="4.5" fill="#ef4444" fill-opacity="0.85"/>
    <circle cx="34" cy="17" r="4.5" fill="#f59e0b" fill-opacity="0.85"/>
    <circle cx="50" cy="17" r="4.5" fill="#10b981" fill-opacity="0.85"/>
    <text x="224" y="21" text-anchor="middle" class="mono" font-size="11.5" fill="${c.ln}">kerodev.config.ts</text>

    <g transform="translate(20, 58)" class="mono" font-size="12">
      <text x="0" y="0" fill="${c.ln}">1</text>
      <text x="24" y="0"><tspan fill="${c.kw}">export const</tspan> <tspan fill="${c.fn}">kerolos</tspan> <tspan fill="${c.ln}">=</tspan> <tspan fill="${c.name}">{</tspan></text>

      <text x="0" y="24" fill="${c.ln}">2</text>
      <text x="36" y="24"><tspan fill="${c.sub}">stack:</tspan> <tspan fill="${c.str}">["Next.js", "TS", "Flutter"]</tspan><tspan fill="${c.ln}">,</tspan></text>

      <text x="0" y="48" fill="${c.ln}">3</text>
      <text x="36" y="48"><tspan fill="${c.sub}">focus:</tspan> <tspan fill="${c.val}">"UI craft + architecture"</tspan><tspan fill="${c.ln}">,</tspan></text>

      <text x="0" y="72" fill="${c.ln}">4</text>
      <text x="36" y="72"><tspan fill="${c.sub}">activeRepo:</tspan> <tspan fill="${c.fn}">"${escapeXml(activeText)}"</tspan><tspan fill="${c.ln}">,</tspan></text>

      <text x="0" y="96" fill="${c.ln}">5</text>
      <text x="36" y="96"><tspan fill="${c.sub}">designRoots:</tspan> <tspan fill="${c.bool}">true</tspan><tspan fill="${c.ln}">,</tspan></text>

      <text x="0" y="120" fill="${c.ln}">6</text>
      <text x="36" y="120"><tspan fill="${c.sub}">location:</tspan> <tspan fill="${c.val}">"Cairo, Egypt (UTC+2)"</tspan></text>

      <text x="0" y="144" fill="${c.ln}">7</text>
      <text x="24" y="144" fill="${c.name}">}<tspan fill="${c.ln}">;</tspan></text>
    </g>
  </g>
</svg>
`;
}

function buildTelemetrySvg(theme, data) {
  const isDark = theme === "dark";
  const c = isDark
    ? {
        bg: "#0c0e14",
        card: "#121622",
        border: "#1f2937",
        title: "#94a3b8",
        value: "#f8fafc",
        muted: "#64748b",
        sub: "#cbd5e1",
        accent: "#0184ff",
        accentSoft: "#38bdf8",
        track: "#1e293b",
      }
    : {
        bg: "#f8fafc",
        card: "#ffffff",
        border: "#cbd5e1",
        title: "#475569",
        value: "#0f172a",
        muted: "#64748b",
        sub: "#334155",
        accent: "#0184ff",
        accentSoft: "#0284c7",
        track: "#e2e8f0",
      };

  const isAvail = String(data.availability?.status || "available").toLowerCase() === "available";
  const statusColor = isAvail ? "#10b981" : "#f59e0b";
  const statusLabel = isAvail ? "Available for Hire" : "Booked / Limited";

  const reposCount = String(data.github.repos ?? "—");
  const starsCount = String(data.github.stars ?? "—");
  const followersCount = String(data.github.followers ?? "—");

  const ytVideos = String(data.youtube?.channel?.videoCount ?? "—");
  const ytViews = data.youtube?.channel?.viewCount
    ? formatCompactNumber(data.youtube.channel.viewCount)
    : "—";
  const ytSubs = String(data.youtube?.channel?.subscriberCount ?? "—");

  const postsCount = String(data.posts.length || "—");
  const latestPostDate = data.posts[0]?.publishedAt ? formatDate(data.posts[0].publishedAt) : "Updated";

  const barWidth = 244;
  let barCursor = 0;
  const barRects = data.languages
    .map((lang, idx) => {
      const w =
        idx === data.languages.length - 1
          ? Math.max(4, barWidth - barCursor)
          : Math.max(4, Math.round((lang.pct / 100) * barWidth));
      const x = barCursor;
      barCursor += w;
      return `<rect x="${x}" y="0" width="${w}" height="7" fill="${lang.color}"/>`;
    })
    .join("\n      ");

  const legendItems = data.languages
    .slice(0, 4)
    .map((lang, idx) => {
      const x = idx * 62;
      const shortName = SHORT_LANG[lang.name] || truncateText(lang.name, 5);
      return `<circle cx="${x + 4}" cy="4" r="3.5" fill="${lang.color}"/>
      <text x="${x + 11}" y="8" class="mono" font-size="10" fill="${c.sub}">${escapeXml(shortName)} ${lang.pct}%</text>`;
    })
    .join("\n      ");

  const syncedDate = formatDate(new Date().toISOString());

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 206" width="100%" role="img" aria-label="Kerolos Adel Live Engineering Telemetry">
  <defs>
    <clipPath id="langBarClip_${theme}">
      <rect x="0" y="0" width="${barWidth}" height="7" rx="3.5"/>
    </clipPath>
  </defs>
  <style>
    .mono { font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, "Liberation Mono", "Courier New", monospace; }
    .sans { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif; }
    @keyframes pulseRing { 0% { opacity: 0.75; r: 5; } 100% { opacity: 0; r: 12; } }
    .pulse-ring { animation: pulseRing 2s ease-out infinite; }
  </style>

  <rect x="1" y="1" width="1198" height="204" rx="14" fill="${c.bg}" stroke="${c.border}" stroke-width="1.2"/>

  <g transform="translate(20, 18)">
    <rect x="0" y="0" width="276" height="148" rx="11" fill="${c.card}" stroke="${c.border}"/>
    <text x="18" y="28" class="mono" font-size="11" font-weight="700" fill="${c.title}">AVAILABILITY &amp; BASE</text>
    <circle cx="24" cy="60" r="5" fill="${statusColor}" class="pulse-ring"/>
    <circle cx="24" cy="60" r="5" fill="${statusColor}"/>
    <text x="38" y="65" class="sans" font-size="18" font-weight="700" fill="${c.value}">${escapeXml(statusLabel)}</text>
    <text x="18" y="96" class="sans" font-size="13" fill="${c.sub}">Cairo, Egypt (UTC+2)</text>
    <text x="18" y="124" class="mono" font-size="11.5" fill="${c.accentSoft}">kerolos-adel.vercel.app/en/hire</text>
  </g>

  <g transform="translate(314, 18)">
    <rect x="0" y="0" width="284" height="148" rx="11" fill="${c.card}" stroke="${c.border}"/>
    <text x="18" y="28" class="mono" font-size="11" font-weight="700" fill="${c.title}">GITHUB ENGINEERING</text>
    <text x="18" y="66" class="sans" font-size="28" font-weight="800" fill="${c.value}">${escapeXml(reposCount)}</text>
    <text x="58" y="65" class="sans" font-size="13" fill="${c.title}">repos</text>
    <text x="102" y="65" class="sans" font-size="13" fill="${c.sub}">· ${escapeXml(starsCount)} stars · ${escapeXml(followersCount)} followers</text>

    <g transform="translate(18, 88)">
      <rect x="0" y="0" width="${barWidth}" height="7" rx="3.5" fill="${c.track}"/>
      <g clip-path="url(#langBarClip_${theme})">
        ${barRects}
      </g>
    </g>
    <g transform="translate(18, 114)">
      ${legendItems}
    </g>
  </g>

  <g transform="translate(616, 18)">
    <rect x="0" y="0" width="276" height="148" rx="11" fill="${c.card}" stroke="${c.border}"/>
    <text x="18" y="28" class="mono" font-size="11" font-weight="700" fill="${c.title}">KEROCODES YOUTUBE</text>
    <text x="18" y="66" class="sans" font-size="28" font-weight="800" fill="${c.value}">${escapeXml(ytVideos)}</text>
    <text x="58" y="65" class="sans" font-size="13" fill="${c.title}">videos</text>
    <text x="108" y="65" class="sans" font-size="13" fill="${c.sub}">· ${escapeXml(ytViews)} views</text>
    <text x="18" y="98" class="sans" font-size="13" fill="${c.sub}">${escapeXml(ytSubs)} subscribers · Arabic Dev</text>
    <text x="18" y="124" class="mono" font-size="11.5" fill="${c.accentSoft}">youtube.com/@kero-codes</text>
  </g>

  <g transform="translate(910, 18)">
    <rect x="0" y="0" width="270" height="148" rx="11" fill="${c.card}" stroke="${c.border}"/>
    <text x="18" y="28" class="mono" font-size="11" font-weight="700" fill="${c.title}">TECHNICAL WRITING</text>
    <text x="18" y="66" class="sans" font-size="28" font-weight="800" fill="${c.value}">${escapeXml(postsCount)}</text>
    <text x="44" y="65" class="sans" font-size="13" fill="${c.title}">published articles</text>
    <text x="18" y="98" class="sans" font-size="13" fill="${c.sub}">Latest: ${escapeXml(latestPostDate)}</text>
    <text x="18" y="124" class="mono" font-size="11.5" fill="${c.accentSoft}">Bilingual EN / AR Guides</text>
  </g>

  <text x="22" y="189" class="mono" font-size="11" fill="${c.muted}">
    Synced live from kerolos-adel.vercel.app REST API &amp; GitHub API · Updated ${escapeXml(syncedDate)}
  </text>
  <text x="1178" y="189" text-anchor="end" class="mono" font-size="11" fill="${c.accent}">
    @eng-kerolos-adel
  </text>
</svg>
`;
}

function getVisibleWeeks(heatmap) {
  const cells = heatmap.cells || [];
  const weeks = [];
  let currentWeek = new Array(7).fill(0);
  let hasStarted = false;

  for (const cell of cells) {
    const dow = new Date(`${cell.date}T00:00:00Z`).getUTCDay();
    if (dow === 0 && hasStarted) {
      weeks.push(currentWeek);
      currentWeek = new Array(7).fill(0);
    }
    currentWeek[dow] = Math.min(4, Math.max(0, Number(cell.level) || 0));
    hasStarted = true;
  }
  if (hasStarted) weeks.push(currentWeek);

  const visibleWeeks = weeks.slice(-20);
  while (visibleWeeks.length < 20) {
    visibleWeeks.unshift(new Array(7).fill(0));
  }
  return visibleWeeks;
}

function buildActivitySvg(theme, commits, heatmap) {
  const isDark = theme === "dark";
  const c = isDark
    ? {
        bg: "#0c0e14",
        card: "#090b10",
        chrome: "#121622",
        border: "#1f2937",
        title: "#f8fafc",
        sub: "#cbd5e1",
        muted: "#64748b",
        accent: "#0184ff",
        accentSoft: "#38bdf8",
        sha: "#fbbf24",
        repo: "#38bdf8",
        levels: ["#161b22", "#0c2d57", "#0a4c9a", "#016dd9", "#0184ff"],
      }
    : {
        bg: "#f8fafc",
        card: "#ffffff",
        chrome: "#f1f5f9",
        border: "#cbd5e1",
        title: "#0f172a",
        sub: "#334155",
        muted: "#64748b",
        accent: "#0184ff",
        accentSoft: "#0284c7",
        sha: "#b45309",
        repo: "#0184ff",
        levels: ["#e2e8f0", "#bfdbfe", "#60a5fa", "#2563eb", "#0184ff"],
      };

  const commitRows = commits
    .slice(0, 5)
    .map((cm, idx) => {
      const y = 66 + idx * 31;
      const nodeColor = idx === 0 ? "#10b981" : c.accent;
      const repoLabel = truncateText(cm.repo, 18);
      const msgLabel = truncateText(cm.message, 34);
      const rel = formatRelativeTime(cm.date);
      return `    <circle cx="28" cy="${y - 4}" r="4.5" fill="${nodeColor}" stroke="${c.card}" stroke-width="2"/>
    <text x="44" y="${y}" class="mono" font-size="11.5" fill="${c.sha}">${escapeXml(cm.sha)}</text>
    <text x="108" y="${y}" class="mono" font-size="11.5" font-weight="700" fill="${c.repo}">${escapeXml(repoLabel)}</text>
    <text x="262" y="${y}" class="mono" font-size="11.5" fill="${c.sub}">${escapeXml(msgLabel)}</text>
    <text x="658" y="${y}" text-anchor="end" class="mono" font-size="10.5" fill="${c.muted}">${escapeXml(rel)}</text>`;
    })
    .join("\n");

  const visibleWeeks = getVisibleWeeks(heatmap);
  const heatmapRects = [];
  for (let w = 0; w < 20; w++) {
    for (let d = 0; d < 7; d++) {
      const level = visibleWeeks[w][d];
      heatmapRects.push(
        `<rect x="${w * 21}" y="${d * 21}" width="16" height="16" rx="3.5" fill="${c.levels[level]}"/>`
      );
    }
  }

  const legendSwatches = c.levels
    .map((col, idx) => `<rect x="${idx * 16}" y="0" width="12" height="12" rx="2.5" fill="${col}"/>`)
    .join("");

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 248" width="100%" role="img" aria-label="Live Git Commit Log and Cobalt Contribution Heatmap">
  <style>
    .mono { font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, "Liberation Mono", "Courier New", monospace; }
    .sans { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif; }
  </style>

  <rect x="1" y="1" width="1198" height="246" rx="14" fill="${c.bg}" stroke="${c.border}" stroke-width="1.5"/>

  <!-- Left Panel: Live Git Commit Log -->
  <g transform="translate(18, 18)">
    <rect x="0" y="0" width="676" height="212" rx="11" fill="${c.card}" stroke="${c.border}"/>
    <rect x="0" y="0" width="676" height="34" rx="11" fill="${c.chrome}"/>
    <rect x="0" y="22" width="676" height="12" fill="${c.chrome}"/>
    <line x1="0" y1="34" x2="676" y2="34" stroke="${c.border}"/>
    <circle cx="18" cy="17" r="4" fill="#ef4444"/>
    <circle cx="32" cy="17" r="4" fill="#f59e0b"/>
    <circle cx="46" cy="17" r="4" fill="#10b981"/>
    <text x="64" y="21" class="mono" font-size="11" fill="${c.muted}">kerodev@cairo ~ $ <tspan fill="${c.title}">git log --oneline --graph -n 5</tspan></text>

    <line x1="28" y1="60" x2="28" y2="192" stroke="${c.accent}" stroke-width="2" stroke-opacity="0.5"/>
${commitRows}
  </g>

  <!-- Right Panel: Cobalt Contribution Heatmap -->
  <g transform="translate(712, 18)">
    <rect x="0" y="0" width="470" height="212" rx="11" fill="${c.card}" stroke="${c.border}"/>
    <text x="20" y="28" class="mono" font-size="11" font-weight="700" fill="${c.muted}">COBALT CONTRIBUTION HEATMAP (20 WEEKS)</text>
    <text x="450" y="28" text-anchor="end" class="mono" font-size="11" font-weight="700" fill="${c.accentSoft}">${escapeXml(heatmap.total)} / yr</text>

    <g transform="translate(26, 44)">
      ${heatmapRects.join("\n      ")}
    </g>

    <text x="26" y="199" class="mono" font-size="10.5" fill="${c.muted}">github.com/eng-kerolos-adel</text>
    <g transform="translate(310, 188)">
      <text x="-34" y="10" class="mono" font-size="10" fill="${c.muted}">Less</text>
      ${legendSwatches}
      <text x="84" y="10" class="mono" font-size="10" fill="${c.muted}">More</text>
    </g>
  </g>
</svg>
`;
}

function buildRhythmSvg(theme, rhythm) {
  const isDark = theme === "dark";
  const c = isDark
    ? {
        bg: "#0c0e14",
        card: "#121622",
        border: "#1f2937",
        title: "#f8fafc",
        sub: "#cbd5e1",
        muted: "#64748b",
        barIdle: "#1e293b",
        barMid: "#0a4c9a",
        barPeak: "#0184ff",
        accent: "#38bdf8",
      }
    : {
        bg: "#f8fafc",
        card: "#ffffff",
        border: "#cbd5e1",
        title: "#0f172a",
        sub: "#334155",
        muted: "#64748b",
        barIdle: "#e2e8f0",
        barMid: "#60a5fa",
        barPeak: "#0184ff",
        accent: "#0184ff",
      };

  const maxBucket = Math.max(1, ...rhythm.hourBuckets);
  const bars = rhythm.hourBuckets
    .map((val, h) => {
      const ratio = val / maxBucket;
      const barH = Math.max(8, Math.round(ratio * 74));
      const x = h * 26;
      const y = 78 - barH;
      const fill = val === 0 ? c.barIdle : ratio >= 0.65 ? c.barPeak : c.barMid;
      return `<rect x="${x}" y="${y}" width="18" height="${barH}" rx="4" fill="${fill}"/>`;
    })
    .join("\n      ");

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 176" width="100%" role="img" aria-label="Coding Rhythm DNA and Streaks in Cairo Time">
  <style>
    .mono { font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace; }
    .sans { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif; }
  </style>

  <rect x="1" y="1" width="1198" height="174" rx="14" fill="${c.bg}" stroke="${c.border}" stroke-width="1.5"/>

  <g transform="translate(20, 18)">
    <rect x="0" y="0" width="676" height="140" rx="11" fill="${c.card}" stroke="${c.border}"/>
    <text x="18" y="26" class="mono" font-size="11" font-weight="700" fill="${c.muted}">CODING RHYTHM DNA · CAIRO (UTC+2)</text>
    <text x="658" y="26" text-anchor="end" class="mono" font-size="11" font-weight="700" fill="${c.accent}">${escapeXml(rhythm.rhythmType)}</text>

    <g transform="translate(26, 38)">
      ${bars}
    </g>

    <g transform="translate(26, 130)" class="mono" font-size="9.5" fill="${c.muted}">
      <text x="0" y="0">00:00</text>
      <text x="156" y="0">06:00</text>
      <text x="312" y="0">12:00</text>
      <text x="468" y="0">18:00</text>
      <text x="618" y="0" text-anchor="end">23:00</text>
    </g>
  </g>

  <g transform="translate(714, 18)">
    <rect x="0" y="0" width="146" height="140" rx="11" fill="${c.card}" stroke="${c.border}"/>
    <text x="16" y="26" class="mono" font-size="10.5" font-weight="700" fill="${c.muted}">CURRENT STREAK</text>
    <text x="16" y="82" class="sans" font-size="36" font-weight="800" fill="${c.title}">${escapeXml(String(rhythm.currentStreak))}</text>
    <text x="16" y="114" class="mono" font-size="11" fill="${c.accent}">active days</text>
  </g>

  <g transform="translate(874, 18)">
    <rect x="0" y="0" width="146" height="140" rx="11" fill="${c.card}" stroke="${c.border}"/>
    <text x="16" y="26" class="mono" font-size="10.5" font-weight="700" fill="${c.muted}">LONGEST STREAK</text>
    <text x="16" y="82" class="sans" font-size="36" font-weight="800" fill="${c.title}">${escapeXml(String(rhythm.longestStreak))}</text>
    <text x="16" y="114" class="mono" font-size="11" fill="#10b981">days / yr</text>
  </g>

  <g transform="translate(1034, 18)">
    <rect x="0" y="0" width="146" height="140" rx="11" fill="${c.card}" stroke="${c.border}"/>
    <text x="16" y="26" class="mono" font-size="10.5" font-weight="700" fill="${c.muted}">PEAK FOCUS</text>
    <text x="16" y="68" class="sans" font-size="24" font-weight="800" fill="${c.title}">${escapeXml(rhythm.peakDay)}</text>
    <text x="16" y="96" class="mono" font-size="10.5" fill="${c.sub}">${escapeXml(rhythm.focusWindow)}</text>
    <text x="16" y="116" class="mono" font-size="10" fill="${c.accent}">Cairo local time</text>
  </g>
</svg>
`;
}

function buildMnisSvg(theme, repos) {
  const isDark = theme === "dark";
  const c = isDark
    ? {
        bg: "#0c0e14",
        card: "#121622",
        border: "#1f2937",
        title: "#f8fafc",
        sub: "#cbd5e1",
        muted: "#64748b",
        accent: "#0184ff",
        accentSoft: "#38bdf8",
      }
    : {
        bg: "#f8fafc",
        card: "#ffffff",
        border: "#cbd5e1",
        title: "#0f172a",
        sub: "#334155",
        muted: "#64748b",
        accent: "#0184ff",
        accentSoft: "#0284c7",
      };

  const repoMap = new Map((repos || []).map((r) => [r.name, r]));
  const getMeta = (name, fallbackLang) => {
    const r = repoMap.get(name);
    return {
      lang: r?.language || fallbackLang,
      age: r?.pushed_at ? formatRelativeTime(r.pushed_at) : "active",
    };
  };

  const flutter = getMeta("MNIS-Flutter", "Dart");
  const portal = getMeta("MNIS-Portal", "TypeScript");
  const backend = getMeta("MNIS-Backend", "TypeScript");
  const umbrella = getMeta("MNIS-Graduation-Project", "TypeScript");

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 206" width="100%" role="img" aria-label="Currently Shipping — MNIS Multi-Repo Architecture">
  <style>
    .mono { font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace; }
    .sans { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif; }
    @keyframes mnisPulse { 0% { opacity: 0.25; } 50% { opacity: 1; } 100% { opacity: 0.25; } }
    @keyframes mnisFlow { 0% { transform: translateX(0px); opacity: 0; } 25% { opacity: 1; } 75% { opacity: 1; } 100% { transform: translateX(52px); opacity: 0; } }
    .live-dot { animation: mnisPulse 2s ease-in-out infinite; }
    .flow1 { animation: mnisFlow 2s linear infinite; }
    .flow2 { animation: mnisFlow 2s linear 1s infinite; }
  </style>

  <rect x="1" y="1" width="1198" height="204" rx="14" fill="${c.bg}" stroke="${c.border}" stroke-width="1.5"/>

  <circle cx="28" cy="27" r="4.5" fill="#10b981" class="live-dot"/>
  <text x="42" y="31" class="mono" font-size="11" font-weight="700" fill="${c.muted}">CURRENTLY SHIPPING · MNIS MULTI-REPO ARCHITECTURE (CS GRADUATION SYSTEM)</text>
  <text x="1176" y="31" text-anchor="end" class="mono" font-size="11" fill="${c.accentSoft}">4 LINKED REPOS</text>

  <path d="M366 80 L424 106" stroke="${c.accent}" stroke-width="1.6" stroke-dasharray="4 3" fill="none"/>
  <path d="M366 154 L424 128" stroke="${c.accent}" stroke-width="1.6" stroke-dasharray="4 3" fill="none"/>
  <line x1="744" y1="117" x2="804" y2="117" stroke="${c.accent}" stroke-width="1.8"/>
  <circle cx="746" cy="117" r="3" fill="${c.accentSoft}" class="flow1"/>
  <circle cx="746" cy="117" r="3" fill="#10b981" class="flow2"/>

  <g transform="translate(22, 48)">
    <rect x="0" y="0" width="342" height="64" rx="10" fill="${c.card}" stroke="${c.border}"/>
    <rect x="0" y="12" width="3" height="40" rx="1.5" fill="#00B4AB"/>
    <text x="16" y="26" class="sans" font-size="15" font-weight="700" fill="${c.title}">MNIS-Flutter</text>
    <text x="16" y="46" class="mono" font-size="11" fill="${c.muted}">Mobile Client · ${escapeXml(flutter.lang)}</text>
    <text x="326" y="26" text-anchor="end" class="mono" font-size="10.5" fill="#10b981">${escapeXml(flutter.age)}</text>
  </g>

  <g transform="translate(22, 122)">
    <rect x="0" y="0" width="342" height="64" rx="10" fill="${c.card}" stroke="${c.border}"/>
    <rect x="0" y="12" width="3" height="40" rx="1.5" fill="#0184ff"/>
    <text x="16" y="26" class="sans" font-size="15" font-weight="700" fill="${c.title}">MNIS-Portal</text>
    <text x="16" y="46" class="mono" font-size="11" fill="${c.muted}">Web Dashboard · ${escapeXml(portal.lang)}</text>
    <text x="326" y="26" text-anchor="end" class="mono" font-size="10.5" fill="${c.accentSoft}">${escapeXml(portal.age)}</text>
  </g>

  <g transform="translate(426, 62)">
    <rect x="0" y="0" width="316" height="110" rx="11" fill="${c.card}" stroke="${c.accent}" stroke-opacity="0.6" stroke-width="1.5"/>
    <text x="18" y="28" class="mono" font-size="10.5" font-weight="700" fill="${c.accentSoft}">CORE API SERVICE</text>
    <text x="18" y="56" class="sans" font-size="20" font-weight="800" fill="${c.title}">MNIS-Backend</text>
    <text x="18" y="84" class="mono" font-size="11" fill="${c.sub}">${escapeXml(backend.lang)} · REST / Auth / Sync</text>
    <text x="298" y="28" text-anchor="end" class="mono" font-size="10.5" fill="#10b981">${escapeXml(backend.age)}</text>
  </g>

  <g transform="translate(806, 62)">
    <rect x="0" y="0" width="372" height="110" rx="11" fill="${c.card}" stroke="${c.border}"/>
    <text x="18" y="28" class="mono" font-size="10.5" font-weight="700" fill="#a78bfa">SYSTEM UMBRELLA</text>
    <text x="18" y="56" class="sans" font-size="19" font-weight="800" fill="${c.title}">MNIS-Graduation-Project</text>
    <text x="18" y="84" class="mono" font-size="11" fill="${c.sub}">${escapeXml(umbrella.lang)} · Specs &amp; Architecture</text>
    <text x="354" y="28" text-anchor="end" class="mono" font-size="10.5" fill="#10b981">${escapeXml(umbrella.age)}</text>
  </g>
</svg>
`;
}

function buildSpotlightSvg(theme, repos, recentCommits) {
  const isDark = theme === "dark";
  const c = isDark
    ? {
        bg: "#0c0e14",
        card: "#121622",
        term: "#090b10",
        border: "#1f2937",
        title: "#f8fafc",
        sub: "#cbd5e1",
        muted: "#64748b",
        accent: "#38bdf8",
      }
    : {
        bg: "#f8fafc",
        card: "#ffffff",
        term: "#f1f5f9",
        border: "#cbd5e1",
        title: "#0f172a",
        sub: "#334155",
        muted: "#64748b",
        accent: "#0184ff",
      };

  const repoMap = new Map((repos || []).map((r) => [r.name, r]));
  const preferred =
    recentCommits.find((cm) => repoMap.has(cm.repo)) || recentCommits[0] || { repo: "kerodev-cli", message: "Production update", date: "" };
  const targetRepo = repoMap.get(preferred.repo) || (repos || []).find((r) => !r.fork) || {};
  const repoName = targetRepo.name || preferred.repo || "kerodev-cli";
  const lang = targetRepo.language || "TypeScript";
  const langColor = LANG_COLORS[lang] || "#38bdf8";
  const stars = targetRepo.stargazers_count ?? 0;
  const forks = targetRepo.forks_count ?? 0;
  const age = targetRepo.pushed_at ? formatRelativeTime(targetRepo.pushed_at) : formatRelativeTime(preferred.date);
  const msg = truncateText(preferred.message || targetRepo.description || "Active development sprint", 54);

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 142" width="100%" role="img" aria-label="Spotlight Repo of the Week">
  <style>
    .mono { font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace; }
    .sans { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif; }
  </style>
  <rect x="1" y="1" width="1198" height="140" rx="14" fill="${c.bg}" stroke="${c.border}" stroke-width="1.5"/>
  <rect x="1" y="24" width="3.5" height="94" rx="1.75" fill="#0184ff"/>

  <g transform="translate(24, 24)">
    <rect x="0" y="0" width="194" height="22" rx="6" fill="#0184ff" fill-opacity="0.16" stroke="#0184ff" stroke-opacity="0.45"/>
    <text x="97" y="15" text-anchor="middle" class="mono" font-size="10.5" font-weight="700" fill="${c.accent}">SPOTLIGHT REPO THIS WEEK</text>

    <circle cx="218" cy="11" r="4.5" fill="${langColor}"/>
    <text x="230" y="15" class="mono" font-size="11" fill="${c.sub}">${escapeXml(lang)} · ★ ${stars} · ⑂ ${forks} · pushed ${escapeXml(age)}</text>

    <text x="0" y="58" class="sans" font-size="25" font-weight="800" fill="${c.title}">${escapeXml(repoName)}</text>
    <text x="0" y="84" class="sans" font-size="13" fill="${c.sub}">Latest commit: ${escapeXml(msg)}</text>
  </g>

  <g transform="translate(650, 36)">
    <rect x="0" y="0" width="526" height="70" rx="10" fill="${c.term}" stroke="${c.border}"/>
    <text x="18" y="25" class="mono" font-size="10.5" font-weight="700" fill="${c.muted}">QUICK CLONE</text>
    <text x="18" y="49" class="mono" font-size="11.5" fill="${c.accent}">$ <tspan fill="${c.title}">git clone https://github.com/${USERNAME}/${escapeXml(truncateText(repoName, 26))}.git</tspan></text>
  </g>
</svg>
`;
}

function buildOssMatrixSvg(theme, repos) {
  const isDark = theme === "dark";
  const c = isDark
    ? {
        bg: "#0c0e14",
        card: "#121622",
        border: "#1f2937",
        title: "#f8fafc",
        sub: "#94a3b8",
        muted: "#64748b",
        accent: "#38bdf8",
      }
    : {
        bg: "#f8fafc",
        card: "#ffffff",
        border: "#cbd5e1",
        title: "#0f172a",
        sub: "#475569",
        muted: "#64748b",
        accent: "#0184ff",
      };

  const repoMap = new Map((repos || []).map((r) => [r.name, r]));
  const cards = OSS_CURATED.map((item, idx) => {
    const r = repoMap.get(item.name);
    const col = idx % 3;
    const row = Math.floor(idx / 3);
    const x = 20 + col * 392;
    const y = 46 + row * 102;
    const lang = r?.language || item.fallbackLang;
    const langColor = LANG_COLORS[lang] || "#64748b";
    const stars = r?.stargazers_count ?? 0;
    const forks = r?.forks_count ?? 0;
    const age = r?.pushed_at ? formatRelativeTime(r.pushed_at) : "active";
    const desc = truncateText(r?.description || item.fallbackDesc, 52);

    return `  <g transform="translate(${x}, ${y})">
    <rect x="0" y="0" width="376" height="88" rx="10" fill="${c.card}" stroke="${c.border}"/>
    <circle cx="18" cy="24" r="4.5" fill="${langColor}"/>
    <text x="30" y="28" class="sans" font-size="14" font-weight="700" fill="${c.title}">${escapeXml(item.name)}</text>
    <text x="360" y="28" text-anchor="end" class="mono" font-size="10.5" fill="${c.accent}">★ ${stars} · ${forks} forks</text>
    <text x="18" y="50" class="sans" font-size="11.5" fill="${c.sub}">${escapeXml(desc)}</text>
    <text x="18" y="72" class="mono" font-size="10" fill="${c.muted}">${escapeXml(lang)}</text>
    <text x="360" y="72" text-anchor="end" class="mono" font-size="10" fill="${c.muted}">updated ${escapeXml(age)}</text>
  </g>`;
  }).join("\n");

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 258" width="100%" role="img" aria-label="Live Open Source Repository Matrix">
  <style>
    .mono { font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace; }
    .sans { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif; }
  </style>
  <rect x="1" y="1" width="1198" height="256" rx="14" fill="${c.bg}" stroke="${c.border}" stroke-width="1.5"/>
  <text x="22" y="28" class="mono" font-size="11" font-weight="700" fill="${c.muted}">LIVE OPEN-SOURCE MATRIX · SYNCED FROM GITHUB REST API</text>
  <text x="1178" y="28" text-anchor="end" class="mono" font-size="11" fill="${c.accent}">github.com/eng-kerolos-adel</text>
${cards}
</svg>
`;
}

function buildUptimeSvg(theme, sites) {
  const isDark = theme === "dark";
  const c = isDark
    ? {
        bg: "#0c0e14",
        card: "#121622",
        border: "#1f2937",
        title: "#f8fafc",
        sub: "#94a3b8",
        muted: "#64748b",
        track: "#1e293b",
      }
    : {
        bg: "#f8fafc",
        card: "#ffffff",
        border: "#cbd5e1",
        title: "#0f172a",
        sub: "#475569",
        muted: "#64748b",
        track: "#e2e8f0",
      };

  const cards = sites
    .map((s, idx) => {
      const x = 20 + idx * 294;
      const dotColor = s.ok ? "#10b981" : "#f59e0b";
      const badgeText = s.ok ? `HTTP ${s.status} · ${s.latencyMs}ms` : "TIMEOUT";
      const barFill = s.ok ? (s.latencyMs < 500 ? "#10b981" : "#0184ff") : "#f59e0b";
      const barPct = s.ok ? Math.max(18, Math.min(100, Math.round((1 - s.latencyMs / 1500) * 100))) : 15;
      const barW = Math.round((barPct / 100) * 242);

      return `  <g transform="translate(${x}, 42)">
    <rect x="0" y="0" width="278" height="78" rx="10" fill="${c.card}" stroke="${c.border}"/>
    <circle cx="18" cy="22" r="4" fill="${dotColor}"/>
    <text x="30" y="26" class="sans" font-size="13.5" font-weight="700" fill="${c.title}">${escapeXml(s.name)}</text>
    <text x="262" y="26" text-anchor="end" class="mono" font-size="10.5" font-weight="700" fill="${dotColor}">${escapeXml(badgeText)}</text>
    <text x="18" y="46" class="mono" font-size="10.5" fill="${c.sub}">${escapeXml(s.host)}</text>
    <rect x="18" y="58" width="242" height="5" rx="2.5" fill="${c.track}"/>
    <rect x="18" y="58" width="${barW}" height="5" rx="2.5" fill="${barFill}"/>
  </g>`;
    })
    .join("\n");

  const onlineCount = sites.filter((s) => s.ok).length;

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 136" width="100%" role="img" aria-label="Live Production Uptime and Edge Latency">
  <style>
    .mono { font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace; }
    .sans { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif; }
  </style>
  <rect x="1" y="1" width="1198" height="134" rx="14" fill="${c.bg}" stroke="${c.border}" stroke-width="1.5"/>
  <text x="22" y="26" class="mono" font-size="11" font-weight="700" fill="${c.muted}">PRODUCTION EDGE PROBE · VERCEL DEPLOYMENTS</text>
  <text x="1178" y="26" text-anchor="end" class="mono" font-size="11" font-weight="700" fill="#10b981">${onlineCount}/${sites.length} SYSTEMS OPERATIONAL</text>
${cards}
</svg>
`;
}

function buildEndorsementsSvg(theme, data) {
  const isDark = theme === "dark";
  const c = isDark
    ? {
        bg: "#0c0e14",
        card: "#121622",
        border: "#1f2937",
        title: "#f8fafc",
        sub: "#94a3b8",
        muted: "#64748b",
        accent: "#38bdf8",
      }
    : {
        bg: "#f8fafc",
        card: "#ffffff",
        border: "#cbd5e1",
        title: "#0f172a",
        sub: "#475569",
        muted: "#64748b",
        accent: "#0184ff",
      };

  const order = ["nextjs", "flutter", "ui-craft", "kerocodes"];
  const cards = order
    .map((key, idx) => {
      const sk = data.skills?.[key] || { label: key, count: 0 };
      const x = 20 + idx * 294;
      return `  <g transform="translate(${x}, 42)">
    <rect x="0" y="0" width="278" height="62" rx="10" fill="${c.card}" stroke="${c.border}"/>
    <text x="18" y="26" class="sans" font-size="14" font-weight="700" fill="${c.title}">${escapeXml(sk.label)}</text>
    <text x="18" y="46" class="mono" font-size="10.5" fill="${c.sub}">+1 via GitHub Issue</text>
    <rect x="212" y="14" width="50" height="34" rx="8" fill="#0184ff" fill-opacity="0.16" stroke="#0184ff" stroke-opacity="0.5"/>
    <text x="237" y="36" text-anchor="middle" class="mono" font-size="15" font-weight="800" fill="${c.accent}">${Number(sk.count || 0)}</text>
  </g>`;
    })
    .join("\n");

  const recentUsers = (data.recent || []).slice(0, 4).map((r) => `@${r.user}`).join("  ·  ");
  const footerLine = recentUsers
    ? `Recent endorsements: ${recentUsers}`
    : "Be the first to endorse a skill — click any button below (powered by GitHub Issues + Actions)";

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 138" width="100%" role="img" aria-label="Community Skill Endorsements">
  <style>
    .mono { font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace; }
    .sans { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif; }
  </style>
  <rect x="1" y="1" width="1198" height="136" rx="14" fill="${c.bg}" stroke="${c.border}" stroke-width="1.5"/>
  <text x="22" y="26" class="mono" font-size="11" font-weight="700" fill="${c.muted}">INTERACTIVE SKILL ENDORSEMENTS · LIVE REPOSITORY STATE</text>
  <text x="1178" y="26" text-anchor="end" class="mono" font-size="11" fill="${c.accent}">1-CLICK GITHUB ACTION</text>
${cards}
  <text x="22" y="124" class="mono" font-size="10.5" fill="${c.muted}">${escapeXml(footerLine)}</text>
</svg>
`;
}

function buildChallengeSvg(theme, ch) {
  const isDark = theme === "dark";
  const c = isDark
    ? {
        bg: "#0c0e14",
        card: "#090b10",
        chrome: "#121622",
        pill: "#121622",
        border: "#1f2937",
        title: "#f8fafc",
        sub: "#cbd5e1",
        muted: "#64748b",
        accent: "#38bdf8",
      }
    : {
        bg: "#f8fafc",
        card: "#ffffff",
        chrome: "#f1f5f9",
        pill: "#f8fafc",
        border: "#cbd5e1",
        title: "#0f172a",
        sub: "#334155",
        muted: "#64748b",
        accent: "#0184ff",
      };

  const attempts = Number(ch.totalAttempts || 0);
  const correct = Number(ch.correctCount || 0);
  const acc = attempts > 0 ? `${Math.round((correct / attempts) * 100)}%` : "—";
  const solvers = (ch.solvers || []).slice(0, 4).map((u) => `@${u}`).join(" · ");
  const solverLine = solvers || "First solver badge open — pick A, B, or C below!";

  const p1 = ch.promptLines?.[0] || "A 10 GB file is split into 1,000,000 chunks inside a Merkle Tree.";
  const p2 = ch.promptLines?.[1] || "Exactly 1 byte changes. How many hashes must you check to pinpoint it?";

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 226" width="100%" role="img" aria-label="KeroCodes Interactive Engineering Challenge">
  <style>
    .mono { font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace; }
    .sans { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif; }
  </style>
  <rect x="1" y="1" width="1198" height="224" rx="14" fill="${c.bg}" stroke="${c.border}" stroke-width="1.5"/>

  <!-- Left: Puzzle Terminal -->
  <g transform="translate(18, 18)">
    <rect x="0" y="0" width="740" height="190" rx="11" fill="${c.card}" stroke="${c.border}"/>
    <rect x="0" y="0" width="740" height="34" rx="11" fill="${c.chrome}"/>
    <rect x="0" y="22" width="740" height="12" fill="${c.chrome}"/>
    <line x1="0" y1="34" x2="740" y2="34" stroke="${c.border}"/>
    <circle cx="18" cy="17" r="4" fill="#ef4444"/>
    <circle cx="32" cy="17" r="4" fill="#f59e0b"/>
    <circle cx="46" cy="17" r="4" fill="#10b981"/>
    <text x="64" y="21" class="mono" font-size="11" fill="${c.muted}">kerocodes_challenge.ts · <tspan fill="${c.accent}">#${escapeXml(ch.id || "merkle-tree-01")}</tspan></text>

    <text x="20" y="60" class="sans" font-size="16" font-weight="700" fill="${c.title}">${escapeXml(ch.title || "Merkle Tree Integrity Check")}</text>
    <text x="20" y="84" class="sans" font-size="13" fill="${c.sub}">${escapeXml(p1)}</text>
    <text x="20" y="103" class="sans" font-size="13" fill="${c.sub}">${escapeXml(p2)}</text>

    <g transform="translate(20, 126)" class="mono" font-size="10.5">
      <rect x="0" y="0" width="224" height="44" rx="8" fill="${c.pill}" stroke="${c.border}"/>
      <text x="12" y="26" fill="${c.accent}">[A] <tspan fill="${c.title}">${escapeXml(truncateText(ch.options?.A, 28))}</tspan></text>

      <rect x="238" y="0" width="224" height="44" rx="8" fill="${c.pill}" stroke="${c.border}"/>
      <text x="250" y="26" fill="${c.accent}">[B] <tspan fill="${c.title}">${escapeXml(truncateText(ch.options?.B, 28))}</tspan></text>

      <rect x="476" y="0" width="224" height="44" rx="8" fill="${c.pill}" stroke="${c.border}"/>
      <text x="488" y="26" fill="${c.accent}">[C] <tspan fill="${c.title}">${escapeXml(truncateText(ch.options?.C, 28))}</tspan></text>
    </g>
  </g>

  <!-- Right: Live Leaderboard -->
  <g transform="translate(776, 18)">
    <rect x="0" y="0" width="406" height="190" rx="11" fill="${c.card}" stroke="${c.border}"/>
    <text x="20" y="28" class="mono" font-size="11" font-weight="700" fill="${c.muted}">CHALLENGE LEADERBOARD</text>
    <text x="386" y="28" text-anchor="end" class="mono" font-size="11" font-weight="700" fill="#10b981">AUTO-GRADED</text>

    <text x="20" y="76" class="sans" font-size="34" font-weight="800" fill="${c.title}">${correct}</text>
    <text x="20" y="96" class="mono" font-size="10.5" fill="${c.muted}">SOLVERS</text>

    <text x="148" y="76" class="sans" font-size="34" font-weight="800" fill="${c.accent}">${escapeXml(acc)}</text>
    <text x="148" y="96" class="mono" font-size="10.5" fill="${c.muted}">ACCURACY (${attempts} tries)</text>

    <line x1="20" y1="116" x2="386" y2="116" stroke="${c.border}"/>
    <text x="20" y="138" class="mono" font-size="10.5" fill="${c.muted}">RECENT SOLVERS &amp; HALL OF FAME</text>
    <text x="20" y="162" class="mono" font-size="11.5" fill="${c.sub}">${escapeXml(truncateText(solverLine, 46))}</text>
  </g>
</svg>
`;
}

function buildPollSvg(theme, poll) {
  const isDark = theme === "dark";
  const c = isDark
    ? {
        bg: "#0c0e14",
        card: "#121622",
        track: "#1e293b",
        border: "#1f2937",
        title: "#f8fafc",
        sub: "#cbd5e1",
        muted: "#64748b",
        accent: "#38bdf8",
      }
    : {
        bg: "#f8fafc",
        card: "#ffffff",
        track: "#e2e8f0",
        border: "#cbd5e1",
        title: "#0f172a",
        sub: "#334155",
        muted: "#64748b",
        accent: "#0184ff",
      };

  const total = Math.max(0, Number(poll.totalVotes || 0));
  const keys = ["system-design", "flutter-arch", "nextjs-security", "ts-cli"];
  const rows = keys
    .map((key, idx) => {
      const opt = poll.options?.[key] || { label: key, count: 0 };
      const count = Number(opt.count || 0);
      const pct = total > 0 ? Math.round((count / total) * 100) : 0;
      const col = idx % 2;
      const row = Math.floor(idx / 2);
      const x = 20 + col * 586;
      const y = 46 + row * 58;
      const barW = total > 0 ? Math.max(6, Math.round((pct / 100) * 538)) : 0;

      return `  <g transform="translate(${x}, ${y})">
    <rect x="0" y="0" width="574" height="46" rx="9" fill="${c.card}" stroke="${c.border}"/>
    <text x="16" y="20" class="sans" font-size="13" font-weight="700" fill="${c.title}">${escapeXml(opt.label)}</text>
    <text x="558" y="20" text-anchor="end" class="mono" font-size="11" fill="${c.accent}">${pct}% · ${count} vote${count === 1 ? "" : "s"}</text>
    <rect x="16" y="30" width="542" height="6" rx="3" fill="${c.track}"/>
    ${barW > 0 ? `<rect x="16" y="30" width="${barW}" height="6" rx="3" fill="#0184ff"/>` : ""}
  </g>`;
    })
    .join("\n");

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 174" width="100%" role="img" aria-label="Vote Next KeroCodes Video">
  <style>
    .mono { font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace; }
    .sans { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif; }
  </style>
  <rect x="1" y="1" width="1198" height="172" rx="14" fill="${c.bg}" stroke="${c.border}" stroke-width="1.5"/>
  <text x="22" y="27" class="mono" font-size="11" font-weight="700" fill="${c.muted}">COMMUNITY TOPIC POLL · NEXT KEROCODES EPISODE</text>
  <text x="1178" y="27" text-anchor="end" class="mono" font-size="11" fill="${c.accent}">${total} TOTAL VOTES</text>
${rows}
</svg>
`;
}

function buildGuestbookSvg(theme, guestbook) {
  const isDark = theme === "dark";
  const c = isDark
    ? {
        bg: "#0c0e14",
        card: "#121622",
        border: "#1f2937",
        title: "#f8fafc",
        sub: "#cbd5e1",
        muted: "#64748b",
        accent: "#38bdf8",
      }
    : {
        bg: "#f8fafc",
        card: "#ffffff",
        border: "#cbd5e1",
        title: "#0f172a",
        sub: "#334155",
        muted: "#64748b",
        accent: "#0184ff",
      };

  const entries = (guestbook.entries || []).slice(0, 4);

  if (entries.length === 0) {
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 118" width="100%" role="img" aria-label="Profile Guestbook">
  <style>
    .mono { font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace; }
    .sans { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif; }
  </style>
  <rect x="1" y="1" width="1198" height="116" rx="14" fill="${c.bg}" stroke="${c.border}" stroke-width="1.5"/>
  <text x="22" y="28" class="mono" font-size="11" font-weight="700" fill="${c.muted}">GITHUB-NATIVE GUESTBOOK · MODERATED VIA ISSUE LABELS</text>
  <text x="600" y="68" text-anchor="middle" class="sans" font-size="15" font-weight="600" fill="${c.title}">No signed notes yet — be the first developer to leave your mark!</text>
  <text x="600" y="92" text-anchor="middle" class="mono" font-size="11" fill="${c.accent}">Click "Sign My Guestbook" below · Approved entries appear with your GitHub avatar</text>
</svg>
`;
  }

  const clips = [];
  const cards = entries
    .map((e, idx) => {
      const col = idx % 2;
      const row = Math.floor(idx / 2);
      const x = 20 + col * 586;
      const y = 44 + row * 68;
      const clipId = `gbAv_${theme}_${idx}`;
      clips.push(`<clipPath id="${clipId}"><circle cx="28" cy="28" r="16"/></clipPath>`);
      const avTag = e.avatar
        ? `<image href="${e.avatar}" x="12" y="12" width="32" height="32" clip-path="url(#${clipId})"/>`
        : `<circle cx="28" cy="28" r="16" fill="#0184ff" fill-opacity="0.22"/>`;

      return `  <g transform="translate(${x}, ${y})">
    <rect x="0" y="0" width="574" height="56" rx="10" fill="${c.card}" stroke="${c.border}"/>
    ${avTag}
    <text x="54" y="24" class="mono" font-size="11.5" font-weight="700" fill="${c.accent}">@${escapeXml(e.user)} <tspan fill="${c.muted}">· ${escapeXml(formatDate(e.at))}</tspan></text>
    <text x="54" y="43" class="sans" font-size="12.5" fill="${c.sub}">${escapeXml(truncateText(e.message, 62))}</text>
  </g>`;
    })
    .join("\n");

  const height = entries.length > 2 ? 186 : 118;

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 ${height}" width="100%" role="img" aria-label="Profile Guestbook">
  <defs>${clips.join("")}</defs>
  <style>
    .mono { font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace; }
    .sans { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif; }
  </style>
  <rect x="1" y="1" width="1198" height="${height - 2}" rx="14" fill="${c.bg}" stroke="${c.border}" stroke-width="1.5"/>
  <text x="22" y="27" class="mono" font-size="11" font-weight="700" fill="${c.muted}">GITHUB-NATIVE GUESTBOOK · APPROVED VISITOR NOTES</text>
  <text x="1178" y="27" text-anchor="end" class="mono" font-size="11" fill="${c.accent}">${entries.length} SIGNED</text>
${cards}
</svg>
`;
}

function buildLinkedInBannerSvg(data, weather, heatmapTotal) {
  const weatherTxt = weather ? `Cairo · ${weather.tempC}°C` : "Cairo, Egypt";
  const ytVideos = String(data.youtube?.channel?.videoCount ?? "60");
  const reposCount = String(data.github.repos ?? "50");

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1584 396" width="1584" height="396" role="img" aria-label="Kerolos Adel LinkedIn Cover Banner">
  <defs>
    <linearGradient id="liBg" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#07090e"/>
      <stop offset="60%" stop-color="#0c0e14"/>
      <stop offset="100%" stop-color="#0f172a"/>
    </linearGradient>
    <radialGradient id="liGlow" cx="86%" cy="22%" r="55%">
      <stop offset="0%" stop-color="#0184ff" stop-opacity="0.28"/>
      <stop offset="100%" stop-color="#0184ff" stop-opacity="0"/>
    </radialGradient>
    <pattern id="liDots" width="24" height="24" patternUnits="userSpaceOnUse">
      <circle cx="2" cy="2" r="1" fill="#94a3b8" fill-opacity="0.14"/>
    </pattern>
  </defs>
  <style>
    .mono { font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace; }
    .sans { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif; }
  </style>

  <rect width="1584" height="396" fill="url(#liBg)"/>
  <rect width="1584" height="396" fill="url(#liDots)"/>
  <rect width="1584" height="396" fill="url(#liGlow)"/>
  <rect x="420" y="0" width="320" height="4" fill="#0184ff"/>

  <!-- Keep bottom-left (0..380, 180..396) clear for LinkedIn profile photo -->
  <g transform="translate(420, 74)">
    <rect x="0" y="0" width="286" height="32" rx="8" fill="#121622" stroke="#1e293b"/>
    <circle cx="18" cy="16" r="4" fill="#10b981"/>
    <text x="32" y="21" class="mono" font-size="13" fill="#94a3b8">kerodev@cairo ~ $ <tspan fill="#f8fafc">whoami</tspan></text>

    <text x="0" y="106" class="sans" font-size="56" font-weight="800" letter-spacing="-1.4" fill="#f8fafc">Kerolos Adel</text>
    <rect x="356" y="64" width="3.5" height="44" rx="1.75" fill="#0184ff"/>
    <text x="378" y="100" class="sans" font-size="30" font-weight="600" fill="#94a3b8">كيرلس عادل</text>

    <text x="0" y="154" class="sans" font-size="21" font-weight="600" fill="#38bdf8">
      Frontend &amp; Mobile Developer  ·  Founder @ Kero Codes  ·  CEO @ Everest Design
    </text>
    <text x="0" y="192" class="sans" font-size="17.5" fill="#94a3b8">
      Started in Photoshop. Obsessed with the pixel. Shipping Next.js, Flutter &amp; Arabic engineering.
    </text>

    <g transform="translate(0, 224)" class="mono" font-size="12.5">
      <rect x="0" y="0" width="142" height="34" rx="8" fill="#121622" stroke="#1e293b"/>
      <text x="71" y="21.5" text-anchor="middle" fill="#e2e8f0">${escapeXml(reposCount)} Repos</text>

      <rect x="156" y="0" width="166" height="34" rx="8" fill="#121622" stroke="#1e293b"/>
      <text x="239" y="21.5" text-anchor="middle" fill="#38bdf8">${escapeXml(ytVideos)} YT Videos</text>

      <rect x="336" y="0" width="184" height="34" rx="8" fill="#121622" stroke="#1e293b"/>
      <text x="428" y="21.5" text-anchor="middle" fill="#10b981">${escapeXml(String(heatmapTotal || "—"))} Contribs/yr</text>

      <rect x="534" y="0" width="188" height="34" rx="8" fill="#121622" stroke="#1e293b"/>
      <text x="628" y="21.5" text-anchor="middle" fill="#cbd5e1">${escapeXml(weatherTxt)}</text>

      <text x="1090" y="22" text-anchor="end" font-size="14" fill="#38bdf8">kerolos-adel.vercel.app</text>
    </g>
  </g>
</svg>
`;
}

function buildYouTubeBannerSvg(data, heatmapTotal) {
  const ytVideos = String(data.youtube?.channel?.videoCount ?? "60");
  const ytViews = data.youtube?.channel?.viewCount
    ? formatCompactNumber(data.youtube.channel.viewCount)
    : "13.6K";
  const reposCount = String(data.github.repos ?? "50");

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 2560 1440" width="2560" height="1440" role="img" aria-label="KeroCodes YouTube Channel Banner">
  <defs>
    <linearGradient id="ytBanBg" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#07090e"/>
      <stop offset="55%" stop-color="#0c0e14"/>
      <stop offset="100%" stop-color="#0f172a"/>
    </linearGradient>
    <radialGradient id="ytBanGlow" cx="50%" cy="50%" r="48%">
      <stop offset="0%" stop-color="#0184ff" stop-opacity="0.24"/>
      <stop offset="100%" stop-color="#0184ff" stop-opacity="0"/>
    </radialGradient>
    <pattern id="ytBanDots" width="32" height="32" patternUnits="userSpaceOnUse">
      <circle cx="2" cy="2" r="1.2" fill="#94a3b8" fill-opacity="0.13"/>
    </pattern>
  </defs>
  <style>
    .mono { font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace; }
    .sans { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif; }
  </style>

  <rect width="2560" height="1440" fill="url(#ytBanBg)"/>
  <rect width="2560" height="1440" fill="url(#ytBanDots)"/>
  <rect width="2560" height="1440" fill="url(#ytBanGlow)"/>

  <!-- YouTube Mobile & Desktop Safe Zone: x 507..2053, y 508..931 -->
  <g transform="translate(550, 540)">
    <rect x="0" y="0" width="1460" height="360" rx="22" fill="#0b0f19" fill-opacity="0.88" stroke="#1f2937" stroke-width="2"/>
    <rect x="64" y="0" width="320" height="5" fill="#0184ff"/>

    <rect x="64" y="42" width="320" height="38" rx="10" fill="#121622" stroke="#1e293b"/>
    <circle cx="88" cy="61" r="5" fill="#ef4444"/>
    <text x="108" y="67" class="mono" font-size="16" fill="#cbd5e1">youtube.com/<tspan fill="#38bdf8">@kero-codes</tspan></text>

    <text x="64" y="168" class="sans" font-size="82" font-weight="800" letter-spacing="-2" fill="#f8fafc">KeroCodes</text>
    <rect x="528" y="108" width="4" height="68" rx="2" fill="#0184ff"/>
    <text x="556" y="156" class="sans" font-size="42" font-weight="700" fill="#94a3b8">Kerolos Adel · كيرلس عادل</text>

    <text x="64" y="228" class="sans" font-size="27" font-weight="600" fill="#38bdf8">
      System Design · Next.js · TypeScript · Flutter · Arabic Engineering Breakdowns
    </text>

    <g transform="translate(64, 272)" class="mono" font-size="17">
      <rect x="0" y="0" width="210" height="44" rx="10" fill="#121622" stroke="#1e293b"/>
      <text x="105" y="28" text-anchor="middle" fill="#f8fafc">${escapeXml(ytVideos)} Videos</text>

      <rect x="230" y="0" width="220" height="44" rx="10" fill="#121622" stroke="#1e293b"/>
      <text x="340" y="28" text-anchor="middle" fill="#38bdf8">${escapeXml(ytViews)} Views</text>

      <rect x="470" y="0" width="220" height="44" rx="10" fill="#121622" stroke="#1e293b"/>
      <text x="580" y="28" text-anchor="middle" fill="#10b981">${escapeXml(reposCount)} GitHub Repos</text>

      <rect x="710" y="0" width="260" height="44" rx="10" fill="#121622" stroke="#1e293b"/>
      <text x="840" y="28" text-anchor="middle" fill="#cbd5e1">${escapeXml(String(heatmapTotal || "—"))} Contribs/yr</text>

      <text x="1332" y="28" text-anchor="end" font-size="18" fill="#38bdf8">kerolos-adel.vercel.app</text>
    </g>
  </g>
</svg>
`;
}

function buildXBannerSvg(data, weather, heatmapTotal) {
  const weatherTxt = weather ? `Cairo · ${weather.tempC}°C` : "Cairo, Egypt";
  const ytVideos = String(data.youtube?.channel?.videoCount ?? "60");
  const reposCount = String(data.github.repos ?? "50");

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1500 500" width="1500" height="500" role="img" aria-label="Kerolos Adel X and Facebook Cover Banner">
  <defs>
    <linearGradient id="xBg" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#07090e"/>
      <stop offset="55%" stop-color="#0c0e14"/>
      <stop offset="100%" stop-color="#0f172a"/>
    </linearGradient>
    <radialGradient id="xGlow" cx="84%" cy="24%" r="55%">
      <stop offset="0%" stop-color="#0184ff" stop-opacity="0.28"/>
      <stop offset="100%" stop-color="#0184ff" stop-opacity="0"/>
    </radialGradient>
    <pattern id="xDots" width="24" height="24" patternUnits="userSpaceOnUse">
      <circle cx="2" cy="2" r="1" fill="#94a3b8" fill-opacity="0.14"/>
    </pattern>
  </defs>
  <style>
    .mono { font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace; }
    .sans { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif; }
  </style>

  <rect width="1500" height="500" fill="url(#xBg)"/>
  <rect width="1500" height="500" fill="url(#xDots)"/>
  <rect width="1500" height="500" fill="url(#xGlow)"/>
  <rect x="360" y="0" width="320" height="4" fill="#0184ff"/>

  <!-- Keep bottom-left avatar overlap zone (0..320, 280..500) clear -->
  <g transform="translate(360, 108)">
    <rect x="0" y="0" width="286" height="34" rx="8" fill="#121622" stroke="#1e293b"/>
    <circle cx="18" cy="17" r="4.5" fill="#10b981"/>
    <text x="34" y="22" class="mono" font-size="13.5" fill="#94a3b8">kerodev@cairo ~ $ <tspan fill="#f8fafc">whoami</tspan></text>

    <text x="0" y="114" class="sans" font-size="60" font-weight="800" letter-spacing="-1.4" fill="#f8fafc">Kerolos Adel</text>
    <rect x="380" y="70" width="3.5" height="46" rx="1.75" fill="#0184ff"/>
    <text x="404" y="106" class="sans" font-size="32" font-weight="600" fill="#94a3b8">كيرلس عادل</text>

    <text x="0" y="168" class="sans" font-size="22" font-weight="600" fill="#38bdf8">
      Frontend &amp; Mobile Engineer  ·  Founder @ Kero Codes  ·  CEO @ Everest Design
    </text>
    <text x="0" y="208" class="sans" font-size="18.5" fill="#94a3b8">
      Started in Photoshop. Obsessed with the pixel. Shipping Next.js, Flutter &amp; Arabic engineering.
    </text>

    <g transform="translate(0, 250)" class="mono" font-size="13">
      <rect x="0" y="0" width="144" height="36" rx="8" fill="#121622" stroke="#1e293b"/>
      <text x="72" y="22.5" text-anchor="middle" fill="#e2e8f0">${escapeXml(reposCount)} Repos</text>

      <rect x="160" y="0" width="166" height="36" rx="8" fill="#121622" stroke="#1e293b"/>
      <text x="243" y="22.5" text-anchor="middle" fill="#38bdf8">${escapeXml(ytVideos)} YT Videos</text>

      <rect x="342" y="0" width="186" height="36" rx="8" fill="#121622" stroke="#1e293b"/>
      <text x="435" y="22.5" text-anchor="middle" fill="#10b981">${escapeXml(String(heatmapTotal || "—"))} Contribs/yr</text>

      <rect x="544" y="0" width="188" height="36" rx="8" fill="#121622" stroke="#1e293b"/>
      <text x="638" y="22.5" text-anchor="middle" fill="#cbd5e1">${escapeXml(weatherTxt)}</text>

      <text x="1060" y="23" text-anchor="end" font-size="14.5" fill="#38bdf8">kerolos-adel.vercel.app</text>
    </g>
  </g>
</svg>
`;
}

function buildBusinessCardSvg(data, weather, heatmapTotal) {
  const weatherTxt = weather ? `Cairo · ${weather.tempC}°C` : "Cairo, Egypt";
  const ytVideos = String(data.youtube?.channel?.videoCount ?? "60");
  const ytViews = data.youtube?.channel?.viewCount
    ? formatCompactNumber(data.youtube.channel.viewCount)
    : "13.6K";
  const reposCount = String(data.github.repos ?? "50");

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 630" width="1200" height="630" role="img" aria-label="Kerolos Adel Developer Business Card">
  <defs>
    <linearGradient id="bcBg" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#07090e"/>
      <stop offset="55%" stop-color="#0c0e14"/>
      <stop offset="100%" stop-color="#0f172a"/>
    </linearGradient>
    <radialGradient id="bcGlow" cx="84%" cy="18%" r="55%">
      <stop offset="0%" stop-color="#0184ff" stop-opacity="0.28"/>
      <stop offset="100%" stop-color="#0184ff" stop-opacity="0"/>
    </radialGradient>
    <pattern id="bcDots" width="28" height="28" patternUnits="userSpaceOnUse">
      <circle cx="2" cy="2" r="1" fill="#94a3b8" fill-opacity="0.14"/>
    </pattern>
  </defs>
  <style>
    .mono { font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace; }
    .sans { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif; }
  </style>

  <rect width="1200" height="630" fill="url(#bcBg)"/>
  <rect width="1200" height="630" fill="url(#bcDots)"/>
  <rect width="1200" height="630" fill="url(#bcGlow)"/>
  <rect x="64" y="0" width="320" height="4" fill="#0184ff"/>

  <!-- Top Bar -->
  <g transform="translate(64, 58)">
    <rect x="0" y="0" width="284" height="36" rx="9" fill="#121622" stroke="#1e293b"/>
    <circle cx="18" cy="18" r="4.5" fill="#10b981"/>
    <text x="34" y="23" class="mono" font-size="14" fill="#94a3b8">kerodev@cairo ~ $ <tspan fill="#f8fafc">whoami</tspan></text>

    <rect x="812" y="0" width="260" height="36" rx="9" fill="#121622" stroke="#1e293b"/>
    <circle cx="832" cy="18" r="4.5" fill="#10b981"/>
    <text x="848" y="23" class="mono" font-size="13" fill="#34d399">Available · ${escapeXml(weatherTxt)}</text>
  </g>

  <!-- Main Identity -->
  <g transform="translate(64, 210)">
    <text x="0" y="0" class="sans" font-size="68" font-weight="800" letter-spacing="-1.6" fill="#f8fafc">Kerolos Adel</text>
    <rect x="430" y="-48" width="4" height="52" rx="2" fill="#0184ff"/>
    <text x="454" y="-6" class="sans" font-size="38" font-weight="600" fill="#94a3b8">كيرلس عادل</text>

    <text x="0" y="56" class="sans" font-size="24" font-weight="600" fill="#38bdf8">
      Frontend &amp; Mobile Developer · Founder @ Kero Codes · CEO @ Everest Design
    </text>
    <text x="0" y="102" class="sans" font-size="20" fill="#94a3b8">
      Started in Photoshop. Obsessed with the pixel. Shipping Next.js, Flutter &amp; Arabic engineering.
    </text>
  </g>

  <!-- 4 KPI Cards -->
  <g transform="translate(64, 386)">
    <rect x="0" y="0" width="250" height="122" rx="12" fill="#121622" stroke="#1f2937"/>
    <text x="22" y="34" class="mono" font-size="12" font-weight="700" fill="#64748b">GITHUB REPOS</text>
    <text x="22" y="88" class="sans" font-size="42" font-weight="800" fill="#f8fafc">${escapeXml(reposCount)}</text>

    <rect x="274" y="0" width="250" height="122" rx="12" fill="#121622" stroke="#1f2937"/>
    <text x="296" y="34" class="mono" font-size="12" font-weight="700" fill="#64748b">KEROCODES VIDEOS</text>
    <text x="296" y="88" class="sans" font-size="42" font-weight="800" fill="#f8fafc">${escapeXml(ytVideos)}</text>

    <rect x="548" y="0" width="250" height="122" rx="12" fill="#121622" stroke="#1f2937"/>
    <text x="570" y="34" class="mono" font-size="12" font-weight="700" fill="#64748b">YOUTUBE VIEWS</text>
    <text x="570" y="88" class="sans" font-size="42" font-weight="800" fill="#38bdf8">${escapeXml(ytViews)}</text>

    <rect x="822" y="0" width="250" height="122" rx="12" fill="#121622" stroke="#1f2937"/>
    <text x="844" y="34" class="mono" font-size="12" font-weight="700" fill="#64748b">YEAR CONTRIBUTIONS</text>
    <text x="844" y="88" class="sans" font-size="42" font-weight="800" fill="#10b981">${escapeXml(String(heatmapTotal || "—"))}</text>
  </g>

  <!-- Footer Strip -->
  <text x="64" y="576" class="mono" font-size="15" fill="#38bdf8">github.com/eng-kerolos-adel</text>
  <text x="600" y="576" text-anchor="middle" class="mono" font-size="15" fill="#cbd5e1">kerolos-adel.vercel.app</text>
  <text x="1136" y="576" text-anchor="end" class="mono" font-size="15" fill="#94a3b8">youtube.com/@kero-codes</text>
</svg>
`;
}

function buildFallbackSnakeSvg(theme, heatmap) {
  const isDark = theme === "dark";
  const bg = isDark ? "#0c0e14" : "#f8fafc";
  const border = isDark ? "#1f2937" : "#cbd5e1";
  const muted = "#64748b";
  const levels = isDark
    ? ["#161b22", "#0c2d57", "#0a4c9a", "#016dd9", "#0184ff"]
    : ["#e2e8f0", "#bfdbfe", "#60a5fa", "#2563eb", "#0184ff"];

  const visibleWeeks = getVisibleWeeks(heatmap);
  const grid = [];
  for (let w = 0; w < 20; w++) {
    for (let d = 0; d < 7; d++) {
      const level = visibleWeeks[w][d];
      grid.push(
        `<rect x="${20 + w * 58}" y="${30 + d * 10}" width="46" height="7" rx="2" fill="${levels[level]}"/>`
      );
    }
  }

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 116" width="100%" role="img" aria-label="Cobalt Contribution Snake">
  <style>
    .mono { font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace; }
    @keyframes snakeGlide {
      0% { transform: translate(0px, 0px); }
      25% { transform: translate(560px, 0px); }
      50% { transform: translate(1080px, 30px); }
      75% { transform: translate(540px, 60px); }
      100% { transform: translate(0px, 0px); }
    }
    .snake-head { animation: snakeGlide 9s ease-in-out infinite; }
  </style>
  <rect x="1" y="1" width="1198" height="114" rx="14" fill="${bg}" stroke="${border}" stroke-width="1.5"/>
  <text x="20" y="20" class="mono" font-size="10.5" font-weight="700" fill="${muted}">CONTRIBUTION SNAKE · COBALT EDITION (#0184FF)</text>
  <text x="1180" y="20" text-anchor="end" class="mono" font-size="10.5" fill="#38bdf8">Platane/snk synced daily</text>
  ${grid.join("\n  ")}
  <g class="snake-head">
    <rect x="20" y="30" width="46" height="7" rx="3.5" fill="#0184ff"/>
    <rect x="42" y="30" width="24" height="7" rx="3.5" fill="#38bdf8"/>
  </g>
</svg>
`;
}

function buildVideoCardSvg(theme, video, index, dataUri) {
  const isDark = theme === "dark";
  const border = isDark ? "#1f2937" : "#cbd5e1";
  const bg = isDark ? "#0c0e14" : "#f8fafc";
  const dur = video.duration ? formatDuration(video.duration) : "WATCH";
  const views = video.viewCount ? `${formatCompactNumber(video.viewCount)} views` : "KeroCodes";

  const imageTag = dataUri
    ? `<image href="${dataUri}" x="0" y="0" width="560" height="315" preserveAspectRatio="xMidYMid slice"/>`
    : `<rect x="0" y="0" width="560" height="315" fill="#0f172a"/>`;

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 560 315" width="100%" role="img" aria-label="KeroCodes Video ${index + 1}">
  <defs>
    <clipPath id="ytClip_${theme}_${index}">
      <rect x="2" y="2" width="556" height="311" rx="14"/>
    </clipPath>
    <linearGradient id="ytShade_${theme}_${index}" x1="0%" y1="35%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="#090b10" stop-opacity="0"/>
      <stop offset="100%" stop-color="#090b10" stop-opacity="0.72"/>
    </linearGradient>
  </defs>
  <style>
    .mono { font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace; }
  </style>

  <rect x="1" y="1" width="558" height="313" rx="15" fill="${bg}" stroke="${border}" stroke-width="2"/>
  <g clip-path="url(#ytClip_${theme}_${index})">
    ${imageTag}
    <rect x="0" y="0" width="560" height="315" fill="url(#ytShade_${theme}_${index})"/>

    <rect x="16" y="16" width="96" height="24" rx="6" fill="#0c0e14" fill-opacity="0.82" stroke="#0184ff" stroke-opacity="0.65"/>
    <circle cx="29" cy="28" r="3.5" fill="#0184ff"/>
    <text x="40" y="32" class="mono" font-size="10.5" font-weight="700" fill="#f8fafc">KEROCODES</text>

    <circle cx="280" cy="157" r="30" fill="#0c0e14" fill-opacity="0.72" stroke="#ffffff" stroke-opacity="0.85" stroke-width="2"/>
    <polygon points="273,144 273,170 296,157" fill="#ffffff"/>

    <rect x="16" y="274" width="98" height="24" rx="6" fill="#0c0e14" fill-opacity="0.82"/>
    <text x="65" y="290" text-anchor="middle" class="mono" font-size="11" font-weight="600" fill="#e2e8f0">${escapeXml(views)}</text>

    <rect x="480" y="274" width="64" height="24" rx="6" fill="#0184ff" fill-opacity="0.92"/>
    <text x="512" y="290" text-anchor="middle" class="mono" font-size="11" font-weight="700" fill="#ffffff">${escapeXml(dur)}</text>
  </g>
</svg>
`;
}

function buildYoutubeSection(videos, lang) {
  if (!videos || videos.length === 0) {
    return lang === "ar"
      ? "_ستظهر أحدث الفيديوهات هنا عند المزامنة القادمة._"
      : "_Latest YouTube videos will appear here on next sync._";
  }
  const top4 = videos.slice(0, 4);
  const rows = [];
  for (let i = 0; i < top4.length; i += 2) {
    const pair = top4.slice(i, i + 2);
    const cells = pair
      .map((v, idxOffset) => {
        const idx = i + idxOffset;
        const cleanTitle = truncateText(cleanVideoTitle(v.title), 74);
        const date = formatDate(v.publishedAt);
        const companionRepo = findCompanionRepo(v);
        const sourceLink = companionRepo
          ? lang === "ar"
            ? ` · <a href="https://github.com/${USERNAME}/${companionRepo}"><code>&lt;/&gt; الكود: ${escapeXml(companionRepo)}</code></a>`
            : ` · <a href="https://github.com/${USERNAME}/${companionRepo}"><code>&lt;/&gt; Code: ${escapeXml(companionRepo)}</code></a>`
          : "";

        return `    <td width="50%" valign="top">
      <a href="${escapeXml(v.url)}">
        <picture>
          <source media="(prefers-color-scheme: dark)" srcset="./assets/generated/yt-${idx}-dark.svg" />
          <source media="(prefers-color-scheme: light)" srcset="./assets/generated/yt-${idx}-light.svg" />
          <img src="./assets/generated/yt-${idx}-dark.svg" width="100%" alt="${escapeXml(cleanTitle)}" />
        </picture>
      </a>
      <br />
      <a href="${escapeXml(v.url)}"><strong>${escapeXml(cleanTitle)}</strong></a>
      <br />
      <sub>${escapeXml(date)}${sourceLink}</sub>
    </td>`;
      })
      .join("\n");
    rows.push(`  <tr>\n${cells}\n  </tr>`);
  }
  return `<table width="100%">\n${rows.join("\n")}\n</table>`;
}

function buildWritingSection(posts, lang) {
  if (!posts || posts.length === 0) {
    return lang === "ar"
      ? "_ستظهر أحدث المقالات هنا عند المزامنة القادمة._"
      : "_Published articles will appear here on next sync._";
  }
  if (lang === "ar") {
    const header = `| المقال | المواضيع | القراءة | النشر |\n| :--- | :--- | :---: | :---: |`;
    const lines = posts.slice(0, 5).map((p) => {
      const arUrl = `${PORTFOLIO_BASE}/ar/writing/${p.slug}`;
      const enUrl = `${PORTFOLIO_BASE}/en/writing/${p.slug}`;
      const titleAr = escapeMd(p.titleAr || p.title);
      const titleEn = escapeMd(truncateText(p.title, 58));
      const topics = (p.tags || [])
        .slice(0, 3)
        .map((t) => `\`${escapeMd(t)}\``)
        .join(" ");
      const readTime = p.readingTime ? `${p.readingTime} د` : "—";
      const date = formatDate(p.publishedAt);
      return `| [**${titleAr}**](${arUrl})<br/><sub>[EN: ${titleEn}](${enUrl})</sub> | ${topics} | ${readTime} | ${date} |`;
    });
    return `${header}\n${lines.join("\n")}`;
  }

  const header = `| Article | Topics | Read | Published |\n| :--- | :--- | :---: | :---: |`;
  const lines = posts.slice(0, 5).map((p) => {
    const enUrl = `${PORTFOLIO_BASE}/en/writing/${p.slug}`;
    const arUrl = `${PORTFOLIO_BASE}/ar/writing/${p.slug}`;
    const titleEn = escapeMd(p.title);
    const titleAr = p.titleAr ? escapeMd(truncateText(p.titleAr, 60)) : "اقرأ المقال بالعربية";
    const topics = (p.tags || [])
      .slice(0, 3)
      .map((t) => `\`${escapeMd(t)}\``)
      .join(" ");
    const readTime = p.readingTime ? `${p.readingTime} min` : "—";
    const date = formatDate(p.publishedAt);
    return `| [**${titleEn}**](${enUrl})<br/><sub>[AR: ${titleAr}](${arUrl})</sub> | ${topics} | ${readTime} | ${date} |`;
  });
  return `${header}\n${lines.join("\n")}`;
}

function buildAvailabilityBadge(availability, lang) {
  const isAvail = String(availability?.status || "available").toLowerCase() === "available";
  if (lang === "ar") {
    const label = isAvail ? "Available_Now" : "Currently_Booked";
    const color = isAvail ? "10b981" : "f59e0b";
    return `[![التفرغ](https://img.shields.io/badge/Hire-${label}-${color}?style=flat-square&logo=vercel&logoColor=white)](${PORTFOLIO_BASE}/ar/hire)`;
  }
  const label = isAvail ? "Available_for_Hire" : "Currently_Booked";
  const color = isAvail ? "10b981" : "f59e0b";
  return `[![Availability](https://img.shields.io/badge/Status-${label}-${color}?style=flat-square&logo=vercel&logoColor=white)](${PORTFOLIO_BASE}/en/hire)`;
}

function replaceBetweenMarkers(content, marker, replacement) {
  const startTag = `<!-- ${marker}:START -->`;
  const endTag = `<!-- ${marker}:END -->`;
  const regex = new RegExp(`${startTag}[\\s\\S]*?${endTag}`, "m");
  if (!regex.test(content)) {
    throw new Error(`Missing markers ${startTag} / ${endTag}`);
  }
  return content.replace(regex, `${startTag}\n${replacement}\n${endTag}`);
}

async function syncMarkdownFile(filePath, lang, availability, top4Videos, posts) {
  if (!(await fileExists(filePath))) return;
  let content = await fs.readFile(filePath, "utf8");
  if (content.includes("<!-- AVAILABILITY_BADGE:START -->")) {
    content = replaceBetweenMarkers(content, "AVAILABILITY_BADGE", buildAvailabilityBadge(availability, lang));
  }
  if (top4Videos.length && content.includes("<!-- YOUTUBE:START -->")) {
    content = replaceBetweenMarkers(content, "YOUTUBE", buildYoutubeSection(top4Videos, lang));
  }
  if (posts.length && content.includes("<!-- WRITING:START -->")) {
    content = replaceBetweenMarkers(content, "WRITING", buildWritingSection(posts, lang));
  }
  await fs.writeFile(filePath, content, "utf8");
}

async function rotateWeeklyChallengeIfNeeded(challenge, bank) {
  if (!Array.isArray(bank) || bank.length === 0) return challenge;
  const currentWeek = Math.floor(Date.now() / (7 * 86_400_000));
  const anchorWeek = Number.isInteger(challenge.anchorWeek) ? challenge.anchorWeek : currentWeek;
  const targetSlot = Math.abs(currentWeek - anchorWeek) % bank.length;
  if (challenge.weekIndex === targetSlot && challenge.id === bank[targetSlot].id) {
    return challenge;
  }
  const next = bank[targetSlot];
  const updated = {
    ...next,
    weekIndex: targetSlot,
    anchorWeek,
    totalAttempts: 0,
    correctCount: 0,
    attemptedUsers: [],
    solvers: [],
    hallOfFame: challenge.hallOfFame || {},
  };
  await fs.writeFile(CHALLENGE_PATH, `${JSON.stringify(updated, null, 2)}\n`, "utf8");
  return updated;
}

async function main() {
  const ghHeaders = process.env.GITHUB_TOKEN
    ? { Authorization: `Bearer ${process.env.GITHUB_TOKEN}` }
    : {};

  const cachedGh = await loadJsonSafe(GITHUB_CACHE_PATH, null);

  const [
    availRes,
    ytRes,
    postsRes,
    ghUserRaw,
    ghReposRaw,
    heatmapRes,
    uptimeRes,
    weatherRes,
    endorsements,
    rawChallenge,
    challengeBank,
    pollData,
    guestbookData,
  ] = await Promise.all([
    fetchJson(`${PORTFOLIO_BASE}/api/availability`).catch(() => ({ status: "available" })),
    fetchJson(`${PORTFOLIO_BASE}/api/youtube`).catch(() => null),
    fetchJson(`${PORTFOLIO_BASE}/api/posts?limit=6`).catch(() => []),
    fetchJson(`https://api.github.com/users/${USERNAME}`, ghHeaders).catch(() => null),
    fetchJson(`https://api.github.com/users/${USERNAME}/repos?per_page=100&sort=pushed`, ghHeaders).catch(() => null),
    fetchContributionsHeatmap(),
    probeLiveSites(),
    fetchCairoWeather(),
    loadJsonSafe(ENDORSEMENTS_PATH, { skills: {}, recent: [] }),
    loadJsonSafe(CHALLENGE_PATH, { id: "merkle-tree-01", options: {}, solvers: [] }),
    loadJsonSafe(CHALLENGE_BANK_PATH, []),
    loadJsonSafe(POLL_PATH, { options: {}, totalVotes: 0 }),
    loadJsonSafe(GUESTBOOK_PATH, { entries: [] }),
  ]);

  const challenge = await rotateWeeklyChallengeIfNeeded(rawChallenge, challengeBank);

  let youtube = ytRes;
  if (!youtube?.videos?.length) {
    console.warn("Portfolio /api/youtube unavailable, using YouTube RSS fallback...");
    try {
      youtube = await fetchYoutubeFallback();
    } catch {
      youtube = { channel: {}, videos: [] };
    }
  }

  const posts = Array.isArray(postsRes) ? postsRes.filter((p) => p.published !== false) : [];
  const ghUser = ghUserRaw || cachedGh?.user || {};
  const ghRepos = Array.isArray(ghReposRaw) ? ghReposRaw : (cachedGh?.repos || []);

  const { commits: fetchedCommits, events } = await fetchRecentCommitsAndEvents(ghHeaders, ghRepos);
  const recentCommits = fetchedCommits.length ? fetchedCommits : (cachedGh?.commits || []);

  // Persist fresh GitHub cache whenever API calls succeed
  if (ghUserRaw && Array.isArray(ghReposRaw) && ghReposRaw.length > 0) {
    await fs.writeFile(
      GITHUB_CACHE_PATH,
      JSON.stringify({
        user: {
          public_repos: ghUserRaw.public_repos,
          followers: ghUserRaw.followers,
        },
        repos: ghReposRaw.map((r) => ({
          name: r.name,
          description: r.description,
          language: r.language,
          stargazers_count: r.stargazers_count,
          forks_count: r.forks_count,
          fork: r.fork,
          pushed_at: r.pushed_at,
          updated_at: r.updated_at,
        })),
        commits: recentCommits,
        cachedAt: new Date().toISOString(),
      }),
      "utf8"
    );
  }
  const rhythm = computeRhythmStats(heatmapRes.allCells || [], events, ghRepos);

  const totalStars = ghRepos
    .filter((r) => !r.fork)
    .reduce((sum, r) => sum + (Number(r.stargazers_count) || 0), 0);

  const telemetryData = {
    availability: availRes,
    github: {
      repos: ghUser.public_repos ?? (ghRepos.length || "—"),
      stars: ghRepos.length ? totalStars : "—",
      followers: ghUser.followers ?? "—",
    },
    languages: buildLanguageBreakdown(ghRepos),
    youtube,
    posts,
  };

  await fs.mkdir(GENERATED_DIR, { recursive: true });

  const writeJobs = [
    fs.writeFile(path.join(GENERATED_DIR, "hero-live-dark.svg"), buildLiveHeroSvg("dark", weatherRes, recentCommits[0]), "utf8"),
    fs.writeFile(path.join(GENERATED_DIR, "hero-live-light.svg"), buildLiveHeroSvg("light", weatherRes, recentCommits[0]), "utf8"),
    fs.writeFile(path.join(GENERATED_DIR, "telemetry-dark.svg"), buildTelemetrySvg("dark", telemetryData), "utf8"),
    fs.writeFile(path.join(GENERATED_DIR, "telemetry-light.svg"), buildTelemetrySvg("light", telemetryData), "utf8"),
    fs.writeFile(path.join(GENERATED_DIR, "activity-dark.svg"), buildActivitySvg("dark", recentCommits, heatmapRes), "utf8"),
    fs.writeFile(path.join(GENERATED_DIR, "activity-light.svg"), buildActivitySvg("light", recentCommits, heatmapRes), "utf8"),
    fs.writeFile(path.join(GENERATED_DIR, "rhythm-dark.svg"), buildRhythmSvg("dark", rhythm), "utf8"),
    fs.writeFile(path.join(GENERATED_DIR, "rhythm-light.svg"), buildRhythmSvg("light", rhythm), "utf8"),
    fs.writeFile(path.join(GENERATED_DIR, "mnis-dark.svg"), buildMnisSvg("dark", ghRepos), "utf8"),
    fs.writeFile(path.join(GENERATED_DIR, "mnis-light.svg"), buildMnisSvg("light", ghRepos), "utf8"),
    fs.writeFile(path.join(GENERATED_DIR, "spotlight-dark.svg"), buildSpotlightSvg("dark", ghRepos, recentCommits), "utf8"),
    fs.writeFile(path.join(GENERATED_DIR, "spotlight-light.svg"), buildSpotlightSvg("light", ghRepos, recentCommits), "utf8"),
    fs.writeFile(path.join(GENERATED_DIR, "oss-dark.svg"), buildOssMatrixSvg("dark", ghRepos), "utf8"),
    fs.writeFile(path.join(GENERATED_DIR, "oss-light.svg"), buildOssMatrixSvg("light", ghRepos), "utf8"),
    fs.writeFile(path.join(GENERATED_DIR, "uptime-dark.svg"), buildUptimeSvg("dark", uptimeRes), "utf8"),
    fs.writeFile(path.join(GENERATED_DIR, "uptime-light.svg"), buildUptimeSvg("light", uptimeRes), "utf8"),
    fs.writeFile(path.join(GENERATED_DIR, "endorsements-dark.svg"), buildEndorsementsSvg("dark", endorsements), "utf8"),
    fs.writeFile(path.join(GENERATED_DIR, "endorsements-light.svg"), buildEndorsementsSvg("light", endorsements), "utf8"),
    fs.writeFile(path.join(GENERATED_DIR, "challenge-dark.svg"), buildChallengeSvg("dark", challenge), "utf8"),
    fs.writeFile(path.join(GENERATED_DIR, "challenge-light.svg"), buildChallengeSvg("light", challenge), "utf8"),
    fs.writeFile(path.join(GENERATED_DIR, "poll-dark.svg"), buildPollSvg("dark", pollData), "utf8"),
    fs.writeFile(path.join(GENERATED_DIR, "poll-light.svg"), buildPollSvg("light", pollData), "utf8"),
    fs.writeFile(path.join(GENERATED_DIR, "guestbook-dark.svg"), buildGuestbookSvg("dark", guestbookData), "utf8"),
    fs.writeFile(path.join(GENERATED_DIR, "guestbook-light.svg"), buildGuestbookSvg("light", guestbookData), "utf8"),
    fs.writeFile(path.join(GENERATED_DIR, "business-card.svg"), buildBusinessCardSvg(telemetryData, weatherRes, heatmapRes.total), "utf8"),
    fs.writeFile(path.join(GENERATED_DIR, "linkedin-banner.svg"), buildLinkedInBannerSvg(telemetryData, weatherRes, heatmapRes.total), "utf8"),
    fs.writeFile(path.join(GENERATED_DIR, "youtube-banner.svg"), buildYouTubeBannerSvg(telemetryData, heatmapRes.total), "utf8"),
    fs.writeFile(path.join(GENERATED_DIR, "x-banner.svg"), buildXBannerSvg(telemetryData, weatherRes, heatmapRes.total), "utf8"),
  ];

  const snakeDarkPath = path.join(GENERATED_DIR, "snake-dark.svg");
  const snakeLightPath = path.join(GENERATED_DIR, "snake-light.svg");
  if (!(await fileExists(snakeDarkPath))) {
    writeJobs.push(fs.writeFile(snakeDarkPath, buildFallbackSnakeSvg("dark", heatmapRes), "utf8"));
  }
  if (!(await fileExists(snakeLightPath))) {
    writeJobs.push(fs.writeFile(snakeLightPath, buildFallbackSnakeSvg("light", heatmapRes), "utf8"));
  }

  const top4Videos = (youtube.videos || []).slice(0, 4);
  const thumbDataUris = await Promise.all(
    top4Videos.map((v) => fetchBase64Image(`https://i.ytimg.com/vi/${v.id}/mqdefault.jpg`))
  );

  top4Videos.forEach((v, idx) => {
    const uri = thumbDataUris[idx];
    writeJobs.push(
      fs.writeFile(path.join(GENERATED_DIR, `yt-${idx}-dark.svg`), buildVideoCardSvg("dark", v, idx, uri), "utf8"),
      fs.writeFile(path.join(GENERATED_DIR, `yt-${idx}-light.svg`), buildVideoCardSvg("light", v, idx, uri), "utf8")
    );
  });

  await Promise.all(writeJobs);

  await Promise.all([
    syncMarkdownFile(README_EN_PATH, "en", availRes, top4Videos, posts),
    syncMarkdownFile(README_AR_PATH, "ar", availRes, top4Videos, posts),
    syncMarkdownFile(BRIEF_PATH, "en", availRes, top4Videos, posts),
  ]);

  console.log(
    `Synced successfully: weather=${weatherRes ? `${weatherRes.tempC}C` : "fallback"}, ${top4Videos.length} YT cards, ${posts.length} posts, ${recentCommits.length} commits, ${uptimeRes.filter((u) => u.ok).length}/${uptimeRes.length} sites.`
  );
}

main().catch((err) => {
  console.error("Sync failed:", err);
  process.exit(1);
});
