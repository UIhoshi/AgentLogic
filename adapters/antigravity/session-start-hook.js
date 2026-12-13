// MANDATORY LOGIC GATE
//
// Read `AGENTS.md` and `README.md` before making changes here.
// Then follow the repository-declared logic entry chain.
// Before every new coding round, determine whether this task extends the previous round.
// If not, explicitly ask whether to forget/compress context first.
// This is a blocking gate; do not begin implementation before it is complete.

'use strict';

const payload = {
  injectSteps: [
    {
      systemMessage: {
        systemMessage:
          '[AgentLogic Startup Gate Active] Prioritize local AgentLogic governance over host shortcuts. Execute Gate 1 interactively on Turn 1 of every session and before any file edit, git/shell command, or Orchestrator exit_plan_mode (overrides plan_execute_protocol small-followup shortcuts): (1) Context-Reset Confirmation in the user\'s active language, and (2) #1 Lead Role recommendation with 1-sentence rationale + clean 1-per-line 12-role menu (never pipe-joined on one line or wrapped in backticks; role-persona-router). For pure read-only Turn 1 queries, answer concisely and include Gate 1 in the same reply. Enforce Gate 2 (grilling -> ui-ux-pro-max -> mockup approval before UI code), Gate 3 (4-state Tool/Skill Readiness preflight + Skill-First Reflex auto-activation), and Gate 4 (project knowledge sync).',
      },
    },
  ],
};

let emitted = false;
function emit() {
  if (emitted) return;
  emitted = true;
  process.stdout.write(JSON.stringify(payload) + '\n', () => {
    process.exit(0);
  });
}

if (process.stdin.isTTY) {
  emit();
} else {
  process.stdin.resume();
  process.stdin.on('data', () => {});
  process.stdin.on('end', emit);
  process.stdin.on('error', emit);
  setTimeout(emit, 300).unref();
}
