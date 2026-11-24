#!/usr/bin/env node
/**
 * Lint ratchet: fails if ESLint reports MORE problems than the recorded
 * ceiling. The codebase has pre-existing lint debt (MODERNISATION_PLAN 1.8),
 * so a hard zero-problem gate would always fail. This gate stops the count
 * from growing. When a change lowers the count, lower the ceiling below in
 * the same change.
 */
import { execFileSync } from 'node:child_process';

const CEILING = { errors: 42, warnings: 17 }; // 2026-11-24, Phase 6 review fixes

let output;
try {
  // Run the local ESLint binary with the current Node (no shell, no npx).
  output = execFileSync(process.execPath, ['node_modules/eslint/bin/eslint.js', '.', '-f', 'json'], {
    encoding: 'utf8',
    maxBuffer: 64 * 1024 * 1024,
  });
} catch (error) {
  // ESLint exits 1 when it finds problems; the JSON report is still on stdout.
  output = error.stdout;
  if (!output) throw error;
}

const results = JSON.parse(output);
const errors = results.reduce((n, r) => n + r.errorCount, 0);
const warnings = results.reduce((n, r) => n + r.warningCount, 0);

console.log(`ESLint: ${errors} errors (ceiling ${CEILING.errors}), ${warnings} warnings (ceiling ${CEILING.warnings})`);

if (errors > CEILING.errors || warnings > CEILING.warnings) {
  for (const r of results) {
    for (const m of r.messages) {
      console.log(`${r.filePath}:${m.line}:${m.column} ${m.ruleId ?? ''} ${m.message}`);
    }
  }
  console.error('Lint problems increased above the ceiling. Fix the new problems.');
  process.exit(1);
}
