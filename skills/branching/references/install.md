# Install and configure the scalable git branching tools

Read this when the tools are missing or need configuration. Get the user's consent before cloning the tools, running `init.ps1` or changing Git config; see the guardrails in `SKILL.md`.

## Install

Prerequisites: PowerShell 7+ and Git 2.41+. Run `init.ps1` from inside the repository that will use the tools. Clone the tools once per project if projects need different versions.

```powershell
git clone https://github.com/darkpatternsdigital/scalable-git-branching-tools.git ../scalable-git-branching-tools
../scalable-git-branching-tools/init.ps1
git tool-config -defaultServiceLine main
```

Set `-defaultServiceLine` to the service line named in `BRANCHING.md`.

## Configure

```powershell
git tool-config -remote <name>
git tool-config -disableAtomicPush
git tool-update
```

Set `-remote` when the team's remote is not the first one. Azure DevOps and similar servers may need `-disableAtomicPush`. `git tool-update` updates the tools to the latest version.
