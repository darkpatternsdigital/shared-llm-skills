// Validates every SKILL.md and keeps the Claude plugin manifest in sync with skills/.
// Uses the same YAML parser as the skills.sh installer, so a skill that would be
// skipped on install fails here first.
import { readFileSync, readdirSync } from "node:fs";
import { dirname, join, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { parseDocument } from "yaml";

const repo = fileURLToPath(new URL("..", import.meta.url));
const skillsRoot = join(repo, "skills");
const pluginPath = join(repo, ".claude-plugin", "plugin.json");
const maxDescription = 1536;
const failures = [];

function* skillFiles(dir) {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) yield* skillFiles(path);
    else if (entry.name === "SKILL.md") yield path;
  }
}

const discovered = new Set();

for (const file of skillFiles(skillsRoot)) {
  const where = relative(repo, file).replaceAll("\\", "/");
  const match = readFileSync(file, "utf8").match(/^---\r?\n([\s\S]*?)\r?\n---/);
  if (!match) {
    failures.push(`${where}: no frontmatter block`);
    continue;
  }

  const doc = parseDocument(match[1], { strict: true, uniqueKeys: true });
  if (doc.errors.length > 0) {
    failures.push(`${where}: ${doc.errors[0].message.split("\n")[0]}`);
    continue;
  }

  const data = doc.toJS();
  for (const key of ["name", "description"]) {
    if (typeof data?.[key] !== "string" || data[key].trim() === "") {
      failures.push(`${where}: missing \`${key}\``);
    }
  }

  if (typeof data?.name !== "string") continue;
  const dirName = dirname(file).split(/[\\/]/).at(-1);
  if (data.name !== dirName) {
    failures.push(`${where}: name \`${data.name}\` does not match directory \`${dirName}\``);
  }
  if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(data.name)) {
    failures.push(`${where}: name \`${data.name}\` must be lowercase kebab-case`);
  }

  const description = data.description
    ? [data.description, data.when_to_use ?? ""].join(" ").trim()
    : "";
  if (description.length > maxDescription) {
    failures.push(`${where}: description + when_to_use is ${description.length} chars (max ${maxDescription})`);
  }

  discovered.add(`./skills/${dirName}`);
}

let plugin;
try {
  plugin = JSON.parse(readFileSync(pluginPath, "utf8"));
} catch (error) {
  failures.push(`.claude-plugin/plugin.json: ${error.message}`);
}

if (plugin) {
  const listed = (plugin.skills ?? []).map((p) => p.replace(/\\/g, "/").replace(/\/$/, ""));
  for (const path of discovered) {
    if (!listed.includes(path)) failures.push(`plugin.json: missing skill \`${path}\``);
  }
  for (const path of listed) {
    if (!discovered.has(path)) failures.push(`plugin.json: lists \`${path}\`, but no SKILL.md was found there`);
    const target = resolve(repo, path, "SKILL.md");
    try {
      readFileSync(target);
    } catch {
      failures.push(`plugin.json: \`${path}\` does not contain SKILL.md`);
    }
  }
}

if (failures.length > 0) {
  console.error(failures.join("\n"));
  console.error(`\n${failures.length} skill check error(s).`);
  process.exit(1);
}
console.log(`${discovered.size} SKILL.md files valid; plugin manifest in sync.`);
