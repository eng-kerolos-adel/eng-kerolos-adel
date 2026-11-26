import fs from "node:fs/promises";
import path from "node:path";

const STORE_PATH = path.join(process.cwd(), "data", "poll.json");

async function githubApi(endpoint, method = "GET", body = null) {
  const token = process.env.GITHUB_TOKEN;
  if (!token) return null;
  const res = await fetch(`https://api.github.com${endpoint}`, {
    method,
    headers: {
      Authorization: `Bearer ${token}`,
      Accept: "application/vnd.github+json",
      "Content-Type": "application/json",
      "User-Agent": "eng-kerolos-adel-poll-bot/1.0",
    },
    body: body ? JSON.stringify(body) : undefined,
  });
  return res.ok ? await res.json() : null;
}

async function main() {
  const title = (process.env.ISSUE_TITLE || "").trim();
  const author = (process.env.ISSUE_AUTHOR || "").trim();
  const issueNumber = process.env.ISSUE_NUMBER;
  const repo = process.env.GITHUB_REPOSITORY;

  const match = title.match(/^\[Vote\]\s+([a-z0-9-]+)/i);
  if (!match) return;

  const key = match[1].toLowerCase();
  const data = JSON.parse(await fs.readFile(STORE_PATH, "utf8"));
  const opt = data.options?.[key];

  if (!opt) {
    if (repo && issueNumber) {
      await githubApi(`/repos/${repo}/issues/${issueNumber}/comments`, "POST", {
        body: `Unknown topic \`${key}\`. Valid options: ${Object.keys(data.options || {}).join(", ")}.`,
      });
      await githubApi(`/repos/${repo}/issues/${issueNumber}`, "PATCH", { state: "closed" });
    }
    return;
  }

  const allVoters = Object.values(data.options).flatMap((o) => o.voters || []);
  const alreadyVoted =
    author && allVoters.some((u) => u.toLowerCase() === author.toLowerCase());

  if (!alreadyVoted) {
    if (author) opt.voters.push(author);
    opt.count = Number(opt.count || 0) + 1;
    data.totalVotes = Number(data.totalVotes || 0) + 1;
    await fs.writeFile(STORE_PATH, `${JSON.stringify(data, null, 2)}\n`, "utf8");
  }

  const breakdown = Object.values(data.options)
    .map((o) => `- **${o.label}**: ${o.count} vote(s)`)
    .join("\n");

  const reply = alreadyVoted
    ? `Thanks @${author}! You already voted in this KeroCodes poll.\n\n${breakdown}`
    : `Vote recorded for **${opt.label}**, @${author || "friend"}! Here are the live standings:\n\n${breakdown}`;

  if (repo && issueNumber) {
    await githubApi(`/repos/${repo}/issues/${issueNumber}/comments`, "POST", { body: reply });
    await githubApi(`/repos/${repo}/issues/${issueNumber}`, "PATCH", { state: "closed" });
  }
}

main().catch((err) => {
  console.error("Poll handler failed:", err);
  process.exit(1);
});
