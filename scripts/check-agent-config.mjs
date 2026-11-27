// Checks the committed agent config that makes both agents load the skills here.
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const repo = fileURLToPath(new URL("..", import.meta.url));
const failures = [];

function readJson(path) {
  try {
    return JSON.parse(readFileSync(join(repo, path), "utf8"));
  } catch (error) {
    failures.push(`${path}: ${error.message}`);
    return {};
  }
}

const opencode = readJson("opencode.json");
if (!opencode.skills?.includes("./skills")) {
  failures.push('opencode.json: `skills` must include "./skills"');
}

const settings = readJson(".claude/settings.json");
for (const id of [
  "shared-llm-skills@darkpatternsdigital-skills",
  "mattpocock-skills@claude-plugins-official",
]) {
  if (settings.enabledPlugins?.[id] !== true) {
    failures.push(`.claude/settings.json: \`enabledPlugins.${id}\` must be true`);
  }
}

if (failures.length > 0) {
  console.error(failures.join("\n"));
  process.exit(1);
}
console.log("OpenCode and Claude skill config in sync.");
