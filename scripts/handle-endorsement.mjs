import fs from "node:fs/promises";
import path from "node:path";

const STORE_PATH = path.join(process.cwd(), "data", "endorsements.json");
const VALID_SKILLS = ["nextjs", "flutter", "ui-craft", "kerocodes"];

async function githubApi(endpoint, method = "GET", body = null) {
  const token = process.env.GITHUB_TOKEN;
  if (!token) return null;
  const res = await fetch(`https://api.github.com${endpoint}`, {
    method,
    headers: {
      Authorization: `Bearer ${token}`,
      Accept: "application/vnd.github+json",
      "Content-Type": "application/json",
      "User-Agent": "eng-kerolos-adel-endorse-bot/1.0",
    },
    body: body ? JSON.stringify(body) : undefined,
  });
  if (!res.ok) {
    console.warn(`GitHub API ${method} ${endpoint} -> ${res.status}`);
    return null;
  }
  return await res.json();
}

async function main() {
  const title = (process.env.ISSUE_TITLE || "").trim();
  const author = (process.env.ISSUE_AUTHOR || "").trim();
  const issueNumber = process.env.ISSUE_NUMBER;
  const repo = process.env.GITHUB_REPOSITORY;

  const match = title.match(/^\[Endorse\]\s+([a-z0-9-]+)/i);
  if (!match) {
    console.log("Not an endorsement issue title:", title);
    return;
  }

  const skillKey = match[1].toLowerCase();
  if (!VALID_SKILLS.includes(skillKey)) {
    console.log("Unknown skill key:", skillKey);
    if (repo && issueNumber) {
      await githubApi(`/repos/${repo}/issues/${issueNumber}/comments`, "POST", {
        body: `Unknown skill \`${skillKey}\`. Valid options: ${VALID_SKILLS.map((s) => `\`${s}\``).join(", ")}.`,
      });
      await githubApi(`/repos/${repo}/issues/${issueNumber}`, "PATCH", { state: "closed" });
    }
    return;
  }

  const raw = await fs.readFile(STORE_PATH, "utf8");
  const data = JSON.parse(raw);
  const skill = data.skills[skillKey];

  const alreadyEndorsed =
    author && skill.users.some((u) => u.toLowerCase() === author.toLowerCase());

  let replyBody;
  if (!alreadyEndorsed) {
    if (author) skill.users.push(author);
    skill.count = Number(skill.count || 0) + 1;
    data.recent = [
      { user: author || "visitor", skill: skillKey, at: new Date().toISOString() },
      ...(data.recent || []),
    ].slice(0, 8);
    await fs.writeFile(STORE_PATH, `${JSON.stringify(data, null, 2)}\n`, "utf8");
    replyBody = `Thanks @${author || "friend"}! Your endorsement for **${skill.label}** (total: **${skill.count}**) has been recorded and the profile SVG is updating now.`;
  } else {
    replyBody = `Thanks @${author}! You already endorsed **${skill.label}** (total: **${skill.count}**).`;
  }

  if (repo && issueNumber) {
    await githubApi(`/repos/${repo}/issues/${issueNumber}/comments`, "POST", { body: replyBody });
    await githubApi(`/repos/${repo}/issues/${issueNumber}`, "PATCH", { state: "closed" });
  }
}

main().catch((err) => {
  console.error("Endorsement handler failed:", err);
  process.exit(1);
});
