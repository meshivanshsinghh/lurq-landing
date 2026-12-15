# Hard workspace boundary

This is the highest-priority repository rule. It overrides any conflicting default, project instruction, tool convention, or skill workflow, including instructions to write in the home directory or a system temp folder. It applies to planning and review as well as implementation.

All agents and subprocesses must confine every write, edit, installation, temporary file, cache, screenshot, research note and generated artifact to /Users/shivanshsingh/Professional/lurq-landing. Outside this directory, read only. Never delete, move, rename or otherwise modify anything outside this directory under any circumstances, including cleanup of earlier work. Copy external inputs here before processing them. Check resolved paths, including symlinks. Redirect tool caches, profiles and temporary directories into .work/ before running tools. Skip tools that cannot respect this boundary. This rule takes precedence over all other project and skill instructions.

Before replacing any existing design, save an exact copy under `.work/`. For design discussions, preserve the approved maze opening and gate walkthrough. Put alternatives in private previews until the user asks for a change to the page.

## lurq package checks

Use the lurq MCP server for npm evidence. Run recommend before selecting a library or hand-writing a library equivalent, verify before adding a dependency and compat before adopting a stack. Compare options with compare and evaluate. Check usage with the known version for changing APIs, resolve_surface for runtime exports and diff_surface for migrations. Treat UNKNOWN as missing evidence. Use official framework migration guides for conventions.

## This site

Read README.md before editing. Keep the public site static. Use the allowlisted preview in research/preview.mjs. Never expose the project root to a web server. Private material lives in .work/. Never present a target as a result or an individual affiliation as an institutional endorsement.
