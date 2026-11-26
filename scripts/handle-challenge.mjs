import fs from "node:fs/promises";
import path from "node:path";

const STORE_PATH = path.join(process.cwd(), "data", "challenge.json");

async function githubApi(endpoint, method = "GET", body = null) {
  const token = process.env.GITHUB_TOKEN;
  if (!token) return null;
  const res = await fetch(`https://api.github.com${endpoint}`, {
    method,
    headers: {
      Authorization: `Bearer ${token}`,
      Accept: "application/vnd.github+json",
      "Content-Type": "application/json",
      "User-Agent": "eng-kerolos-adel-challenge-bot/1.1",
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

  const match = title.match(/^\[Challenge\]\s+([A-C])/i);
  if (!match) {
    console.log("Not a challenge issue title:", title);
    return;
  }

  const pick = match[1].toUpperCase();
  const raw = await fs.readFile(STORE_PATH, "utf8");
  const data = JSON.parse(raw);

  const alreadyAttempted =
    author && (data.attemptedUsers || []).some((u) => u.toLowerCase() === author.toLowerCase());

  const isCorrect = pick === String(data.correct).toUpperCase();

  if (!alreadyAttempted) {
    if (author) data.attemptedUsers = [...(data.attemptedUsers || []), author];
    data.totalAttempts = Number(data.totalAttempts || 0) + 1;
    if (isCorrect) {
      data.correctCount = Number(data.correctCount || 0) + 1;
      if (author) {
        if (!(data.solvers || []).some((u) => u.toLowerCase() === author.toLowerCase())) {
          data.solvers = [author, ...(data.solvers || [])].slice(0, 8);
        }
        data.hallOfFame = data.hallOfFame || {};
        data.hallOfFame[author] = Number(data.hallOfFame[author] || 0) + 1;
      }
    }
    await fs.writeFile(STORE_PATH, `${JSON.stringify(data, null, 2)}\n`, "utf8");
  }

  const verdict = isCorrect
    ? `Spot on, @${author || "developer"}! Option **${pick}** is correct.`
    : `Good try, @${author || "developer"}! You picked **${pick}**, while the correct answer is **${data.correct}**.`;

  const replyBody = [
    `### ${verdict}`,
    "",
    `> ${data.explanation}`,
    "",
    `- **Deep Dive / Video:** [Watch or Read Breakdown](${data.videoUrl})`,
    `- **Reference Repo / Guide:** [Explore Here](${data.repoUrl})`,
    "",
    `_The Challenge Leaderboard SVG on the profile is regenerating now._`,
  ].join("\n");

  if (repo && issueNumber) {
    await githubApi(`/repos/${repo}/issues/${issueNumber}/comments`, "POST", { body: replyBody });
    await githubApi(`/repos/${repo}/issues/${issueNumber}`, "PATCH", { state: "closed" });
  }
}

main().catch((err) => {
  console.error("Challenge handler failed:", err);
  process.exit(1);
});
