#!/usr/bin/env node

const BLUE = "\x1b[38;2;1;132;255m";
const SKY = "\x1b[38;2;56;189;248m";
const GREEN = "\x1b[38;2;16;185;129m";
const WHITE = "\x1b[97m";
const GRAY = "\x1b[38;2;148;163;184m";
const DIM = "\x1b[2m";
const BOLD = "\x1b[1m";
const RESET = "\x1b[0m";

function oscLink(url, label) {
  return `\x1b]8;;${url}\x07${label}\x1b]8;;\x07`;
}

async function fetchJson(url, timeoutMs = 2500) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(url, { signal: controller.signal });
    if (!res.ok) return null;
    return await res.json();
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

async function main() {
  const [avail, posts] = await Promise.all([
    fetchJson("https://kerolos-adel.vercel.app/api/availability"),
    fetchJson("https://kerolos-adel.vercel.app/api/posts?limit=2"),
  ]);

  const isAvail = String(avail?.status || "available").toLowerCase() === "available";
  const statusLine = isAvail
    ? `${GREEN}● Available for Freelance & Collaborations${RESET}`
    : `${BLUE}● Currently Booked${RESET}`;

  const latestPosts = Array.isArray(posts) ? posts.slice(0, 2) : [];

  console.log("");
  console.log(`${BLUE}╭──────────────────────────────────────────────────────────────────╮${RESET}`);
  console.log(`${BLUE}│${RESET}  ${BOLD}${WHITE}Kerolos Adel${RESET} ${GRAY}· كيرلس عادل${RESET}                                       ${BLUE}│${RESET}`);
  console.log(`${BLUE}│${RESET}  ${SKY}Frontend & Mobile Engineer · Kero Codes & Everest Design${RESET}        ${BLUE}│${RESET}`);
  console.log(`${BLUE}├──────────────────────────────────────────────────────────────────┤${RESET}`);
  console.log(`${BLUE}│${RESET}  ${statusLine}                      ${BLUE}│${RESET}`);
  console.log(`${BLUE}│${RESET}  ${GRAY}Stack:${RESET}     ${WHITE}Next.js · TypeScript · Tailwind · Flutter · Riverpod${RESET} ${BLUE}│${RESET}`);
  console.log(`${BLUE}│${RESET}  ${GRAY}Location:${RESET}  ${WHITE}Cairo, Egypt (UTC+2)${RESET}                                 ${BLUE}│${RESET}`);
  console.log(`${BLUE}│${RESET}                                                                  ${BLUE}│${RESET}`);
  console.log(`${BLUE}│${RESET}  ${GRAY}Portfolio:${RESET} ${oscLink("https://kerolos-adel.vercel.app/", `${SKY}https://kerolos-adel.vercel.app/${RESET}`)}                     ${BLUE}│${RESET}`);
  console.log(`${BLUE}│${RESET}  ${GRAY}YouTube:${RESET}   ${oscLink("https://www.youtube.com/@kero-codes", `${WHITE}https://youtube.com/@kero-codes${RESET}`)}                      ${BLUE}│${RESET}`);
  console.log(`${BLUE}│${RESET}  ${GRAY}GitHub:${RESET}    ${oscLink("https://github.com/eng-kerolos-adel", `${WHITE}https://github.com/eng-kerolos-adel${RESET}`)}                  ${BLUE}│${RESET}`);
  console.log(`${BLUE}│${RESET}  ${GRAY}Resume:${RESET}    ${oscLink("https://kerolos-adel.vercel.app/cv.pdf", `${WHITE}https://kerolos-adel.vercel.app/cv.pdf${RESET}`)}               ${BLUE}│${RESET}`);

  if (latestPosts.length > 0) {
    console.log(`${BLUE}├──────────────────────────────────────────────────────────────────┤${RESET}`);
    console.log(`${BLUE}│${RESET}  ${BOLD}${WHITE}Latest Writing${RESET}                                                  ${BLUE}│${RESET}`);
    for (const p of latestPosts) {
      const title = String(p.title || "").slice(0, 60);
      console.log(`${BLUE}│${RESET}  ${SKY}→${RESET} ${DIM}${title.padEnd(60, " ")}${RESET}  ${BLUE}│${RESET}`);
    }
  }

  console.log(`${BLUE}╰──────────────────────────────────────────────────────────────────╯${RESET}`);
  console.log("");
}

main();
