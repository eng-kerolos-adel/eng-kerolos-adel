import fs from "node:fs/promises";
import path from "node:path";

const STORE_PATH = path.join(process.cwd(), "data", "guestbook.json");

async function githubApi(endpoint, method = "GET", body = null) {
  const token = process.env.GITHUB_TOKEN;
  if (!token) return null;
  const res = await fetch(`https://api.github.com${endpoint}`, {
    method,
    headers: {
      Authorization: `Bearer ${token}`,
      Accept: "application/vnd.github+json",
      "Content-Type": "application/json",
      "User-Agent": "eng-kerolos-adel-guestbook-bot/1.0",
    },
    body: body ? JSON.stringify(body) : undefined,
  });
  return res.ok ? await res.json() : null;
}

async function fetchAvatarBase64(username) {
  try {
    const res = await fetch(`https://github.com/${username}.png?size=64`, { redirect: "follow" });
    if (!res.ok) return null;
    const buf = Buffer.from(await res.arrayBuffer());
    const mime = res.headers.get("content-type")?.split(";")[0] || "image/png";
    return `data:${mime};base64,${buf.toString("base64")}`;
  } catch {
    return null;
  }
}

function parseIssueFormBody(body) {
  const emojiMatch = body.match(/###\s+Emoji[\s\r\n]+([^\r\n]+)/i);
  const msgMatch = body.match(/###\s+Message[\s\r\n]+([\s\S]+?)(?=\n###|$)/i);
  const emoji = (emojiMatch?.[1] || "👋").trim().slice(0, 4);
  const rawMessage = (msgMatch?.[1] || body || "").replace(/\s+/g, " ").trim();
  const message = rawMessage.slice(0, 110);
  return { emoji, message };
}

async function main() {
  const title = (process.env.ISSUE_TITLE || "").trim();
  const body = (process.env.ISSUE_BODY || "").trim();
  const author = (process.env.ISSUE_AUTHOR || "visitor").trim();
  const issueNumber = process.env.ISSUE_NUMBER;
  const repo = process.env.GITHUB_REPOSITORY;

  if (!/^\[Guestbook\]/i.test(title)) {
    console.log("Not a guestbook issue:", title);
    return;
  }

  const { emoji, message } = parseIssueFormBody(body);
  if (!message) return;

  const data = JSON.parse(await fs.readFile(STORE_PATH, "utf8"));
  const avatar = await fetchAvatarBase64(author);

  const entry = {
    user: author,
    emoji,
    message,
    avatar,
    at: new Date().toISOString(),
  };

  data.entries = [
    entry,
    ...(data.entries || []).filter((e) => e.user.toLowerCase() !== author.toLowerCase()),
  ].slice(0, 6);

  await fs.writeFile(STORE_PATH, `${JSON.stringify(data, null, 2)}\n`, "utf8");

  if (repo && issueNumber) {
    await githubApi(`/repos/${repo}/issues/${issueNumber}/comments`, "POST", {
      body: `Approved and pinned to @eng-kerolos-adel's profile Guestbook SVG! Thanks for stopping by, @${author} ${emoji}`,
    });
    await githubApi(`/repos/${repo}/issues/${issueNumber}`, "PATCH", { state: "closed" });
  }
}

main().catch((err) => {
  console.error("Guestbook handler failed:", err);
  process.exit(1);
});
