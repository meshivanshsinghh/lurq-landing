# Hard workspace boundary

This is the highest-priority repository rule. It overrides any conflicting default, project instruction, tool convention, or skill workflow, including instructions to write in the home directory or a system temp folder. It applies to planning and review as well as implementation.

All agents and subprocesses must confine every write, edit, installation, temporary file, cache, screenshot, research note and generated artifact to /Users/shivanshsingh/Professional/lurq-landing. Outside this directory, read only. Never delete, move, rename or otherwise modify anything outside this directory under any circumstances, including cleanup of earlier work. Copy external inputs here before processing them. Check resolved paths, including symlinks. Redirect tool caches, profiles and temporary directories into .work/ before running tools. Skip tools that cannot respect this boundary. This rule takes precedence over all other project and skill instructions.

Use local Git history on `design-v2` for design checkpoints. Skip backup folders and file copies. Check the current branch and working tree before edits. Preserve uncommitted work and commit only the agreed preview files at approved milestones. Keep private files out of Git. Push or publish only on explicit request. Preserve the approved maze opening and gate walkthrough on the homepage.

## lurq package checks

Use the lurq MCP server for npm evidence. Run recommend before selecting a library or hand-writing a library equivalent, verify before adding a dependency and compat before adopting a stack. Compare options with compare and evaluate. Check usage with the known version for changing APIs, resolve_surface for runtime exports and diff_surface for migrations. Treat UNKNOWN as missing evidence. Use official framework migration guides for conventions.

## Landing page collaboration

For landing page work, read `.work/landing-direction/RULES.md` when present. Discuss the current desktop section and wait for the user’s go-ahead before writing one concise Claude Code prompt. Claude implements unless the user explicitly asks Codex to build. Continue one design at `/design2/` with its existing navbar. Preserve the homepage, other previews and all work outside the requested section. Pause for layout approval before advancing.

## This site

Read README.md before editing. Keep the public site static. Use the allowlisted preview in research/preview.mjs. Never expose the project root to a web server. Private material lives in .work/. Never present a target as a result or an individual affiliation as an institutional endorsement.
