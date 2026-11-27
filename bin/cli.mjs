#!/usr/bin/env node
// Installs skills from this package into the skill directories used by agents.
// Default destinations follow the Agent Skills convention:
//   .claude/skills  -> Claude Code, OpenCode
//   .agents/skills  -> Codex and other Agent Skills-compatible agents
// OpenCode also understands .opencode/skills; pass --agents .opencode/skills if preferred.
import {
  cpSync,
  existsSync,
  lstatSync,
  mkdirSync,
  readdirSync,
  readFileSync,
  realpathSync,
  rmSync,
  symlinkSync,
} from "node:fs";
import { basename, dirname, join, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const packageRoot = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const skillsRoot = realpathSync(join(packageRoot, "skills"));

const help = `
Usage: dpd-llm-skills [command] [options] [skill...]

Commands:
  add, update   Link (or copy) skills into a project. Default: all skills.
  list          List the skills bundled in this package.
  remove        Remove installed links to this package.
  help          Show this message.

Options:
  --target <dir>        Project root. Default: current directory.
  --agents <a,b>        Comma-separated skill directories, relative to the target.
                        Default: .claude/skills,.agents/skills
  --copy                Copy files instead of creating symlinks.
  --force               Replace existing directories and foreign links.
  --help                Show this message.

Examples after installing this package:
  dpd-llm-skills add
  dpd-llm-skills add branching quiz-me --target ../other-repo
  dpd-llm-skills add --agents .opencode/skills --copy

Or without installing:
  npx @darkpatternsdigital/shared-llm-skills add
`;

function discover() {
  const skills = new Map();
  for (const entry of readdirSync(skillsRoot, { withFileTypes: true })) {
    const dir = join(skillsRoot, entry.name);
    const skillFile = join(dir, "SKILL.md");
    if (!entry.isDirectory() || !existsSync(skillFile)) continue;
    const text = readFileSync(skillFile, "utf8");
    const description = text.match(/^description:\s*(?:\>\s*)?([\s\S]*?)(?=\n[a-z_-]+:|\n---)/m)?.[1];
    skills.set(entry.name, {
      dir,
      description: description?.trim().replace(/\s+/g, " ").slice(0, 160) ?? "",
    });
  }
  return skills;
}

function parseArgs(argv) {
  const options = {
    command: "add",
    target: process.cwd(),
    agents: [".claude/skills", ".agents/skills"],
    copy: false,
    force: false,
    names: [],
  };
  const rest = [...argv];
  const first = rest[0];
  if (first && !first.startsWith("-") && ["add", "update", "remove", "list", "help"].includes(first)) {
    options.command = first === "update" ? "add" : first;
    rest.shift();
  }
  for (let i = 0; i < rest.length; i += 1) {
    const arg = rest[i];
    if (arg === "--help" || arg === "-h") {
      options.command = "help";
    } else if (arg === "--copy") {
      options.copy = true;
    } else if (arg === "--force") {
      options.force = true;
    } else if (arg === "--target" || arg === "--agents") {
      const value = rest[++i];
      if (!value) throw new Error(`${arg} needs a value`);
      if (arg === "--target") options.target = resolve(process.cwd(), value);
      else options.agents = value.split(",").map((s) => s.trim()).filter(Boolean);
    } else if (arg.startsWith("-")) {
      throw new Error(`Unknown option: ${arg}`);
    } else {
      options.names.push(arg);
    }
  }
  return options;
}

function linkOrCopy(source, destination, options, name, destRoot) {
  const present = existsSync(destination) || (() => {
    try {
      lstatSync(destination);
      return true;
    } catch {
      return false;
    }
  })();

  if (present) {
    let isOurs = false;
    try {
      isOurs = lstatSync(destination).isSymbolicLink() && realpathSync(destination) === source;
    } catch {
      // Broken link: safe to replace.
    }
    if (isOurs && !options.copy) {
      console.log(`current  ${name} (${relative(destRoot, destination)})`);
      return;
    }
    if (!options.force) {
      console.log(`skip     ${name} (${relative(destRoot, destination)}) already exists; use --force to replace`);
      return;
    }
    rmSync(destination, { recursive: true, force: true });
  }

  mkdirSync(dirname(destination), { recursive: true });
  if (options.copy) {
    cpSync(source, destination, { recursive: true });
    console.log(`copied   ${name} -> ${source} (${relative(destRoot, destination)})`);
  } else {
    symlinkSync(source, destination, process.platform === "win32" ? "junction" : "dir");
    console.log(`linked   ${name} -> ${source} (${relative(destRoot, destination)})`);
  }
}

function removeLink(destination, name, destRoot) {
  try {
    if (!lstatSync(destination).isSymbolicLink()) {
      console.log(`skip     ${name} (${relative(destRoot, destination)}) is not a link`);
      return;
    }
    if (realpathSync(destination) !== sourceOf(name)) {
      console.log(`skip     ${name} (${relative(destRoot, destination)}) does not point here`);
      return;
    }
    rmSync(destination, { recursive: true, force: true });
    console.log(`removed  ${name} from ${relative(destRoot, destination)}`);
  } catch {
    console.log(`absent   ${name} (${relative(destRoot, destination)})`);
  }
}

function sourceOf(name) {
  return join(skillsRoot, name);
}

function main() {
  let options;
  try {
    options = parseArgs(process.argv.slice(2));
  } catch (error) {
    console.error(error.message);
    console.error(help);
    process.exitCode = 1;
    return;
  }

  const skills = discover();

  if (options.command === "help") {
    console.log(help.trim());
    return;
  }

  if (options.command === "list") {
    for (const [name, info] of skills) console.log(`${name.padEnd(16)} ${info.description}`);
    return;
  }

  let names;
  if (options.names.length === 0) names = [...skills.keys()];
  else {
    const unknown = options.names.filter((name) => !skills.has(name));
    if (unknown.length > 0) {
      console.error(`Unknown skill(s): ${unknown.join(", ")}`);
      console.error(`Available: ${[...skills.keys()].join(", ")}`);
      process.exitCode = 1;
      return;
    }
    names = options.names;
  }

  for (const agentDir of options.agents) {
    const destRoot = resolve(options.target, agentDir);
    for (const name of names) {
      const destination = join(destRoot, name);
      if (options.command === "remove") removeLink(destination, name, destRoot);
      else linkOrCopy(sourceOf(name), destination, options, name, destRoot);
    }
  }
}

main();
