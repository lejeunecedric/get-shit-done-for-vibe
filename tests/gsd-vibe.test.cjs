'use strict';

const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { spawnSync } = require('node:child_process');

const CLI = path.join(__dirname, '..', 'skills', 'gsd-vibe', 'scripts', 'validate.cjs');

function createProject(t) {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'gsd-vibe-'));
  t.after(() => fs.rmSync(root, { recursive: true, force: true }));
  return root;
}

function write(root, relativePath, content) {
  const filePath = path.join(root, relativePath);
  fs.mkdirSync(path.dirname(filePath), { recursive: true });
  fs.writeFileSync(filePath, content);
}

function writeValidProject(root) {
  write(root, '.planning/PROJECT.md', '# Demo\n\n## Vision\n\nA test project.\n');
  write(root, '.planning/REQUIREMENTS.md', '# Requirements\n\n| ID | Requirement | Acceptance criterion | Phase |\n| --- | --- | --- | --- |\n| REQ-001 | Validate artifacts | Validator accepts a valid project | 01 |\n');
  write(root, '.planning/ROADMAP.md', '# Roadmap\n\n## Phase 01 — Core\n\n**Status:** in_progress  \n**Goal:** Validate artifacts  \n**Requirements:** REQ-001  \n**Artifacts:** `.planning/phases/01-core/`\n');
  write(root, '.planning/STATE.md', '---\nstatus: "in_progress"\ncurrent_phase: "01"\nupdated: "2026-01-01T00:00:00Z"\n---\n\n# State\n\n## Next action\n\nVerify the phase.\n');
  write(root, '.planning/phases/01-core/CONTEXT.md', '# Phase Context\n\n## Goal\n\nValidate artifacts.\n');
  write(root, '.planning/phases/01-core/PLAN.md', '---\nphase: "01"\nstatus: "approved"\nupdated: "2026-01-01T00:00:00Z"\n---\n\n# Plan\n\n<task id="01-01">\n  <name>Create validator</name>\n  <files>scripts/validate.cjs</files>\n  <action>Implement artifact validation.</action>\n  <verify>node --test tests/gsd-vibe.test.cjs</verify>\n  <done>Validator tests pass.</done>\n</task>\n');
  write(root, '.planning/phases/01-core/SUMMARY.md', '---\nphase: "01"\nstatus: "complete"\nupdated: "2026-01-01T00:00:00Z"\n---\n\n# Summary\n\n## Checks run\n\nTests passed.\n');
  write(root, '.planning/phases/01-core/VERIFICATION.md', '---\nphase: "01"\nstatus: "passed"\nupdated: "2026-01-01T00:00:00Z"\n---\n\n# Verification\n\n| Requirement | Verdict | Evidence |\n| --- | --- | --- |\n| REQ-001 | Pass | Tests passed |\n');
}

function runValidator(args) {
  const run = spawnSync(process.execPath, [CLI, ...args], { encoding: 'utf8' });
  return { exitCode: run.status, result: JSON.parse(run.stdout) };
}

function hasError(result, code, fields = {}) {
  return result.errors.some(error => error.code === code && Object.entries(fields).every(([key, value]) => error[key] === value));
}

test('accepts a complete valid project', t => {
  const root = createProject(t);
  writeValidProject(root);
  const { exitCode, result } = runValidator([root]);
  assert.equal(exitCode, 0);
  assert.equal(result.ok, true);
  assert.deepEqual(result.errors, []);
  assert.deepEqual(result.warnings, []);
  assert.equal(result.phases.length, 1);
  assert.equal(result.phases[0].id, '01');
  assert.deepEqual(result.phases[0].artifacts, ['CONTEXT.md', 'PLAN.md', 'SUMMARY.md', 'VERIFICATION.md']);
});

test('reports a missing required artifact', t => {
  const root = createProject(t);
  writeValidProject(root);
  fs.rmSync(path.join(root, '.planning', 'STATE.md'));
  const { exitCode, result } = runValidator([root]);
  assert.equal(exitCode, 1);
  assert.equal(result.ok, false);
  assert.equal(hasError(result, 'missing_artifact'), true);
});

test('reports an unmapped requirement with its identifier', t => {
  const root = createProject(t);
  writeValidProject(root);
  write(root, '.planning/REQUIREMENTS.md', '# Requirements\n\n| ID | Requirement | Acceptance criterion | Phase |\n| --- | --- | --- | --- |\n| REQ-001 | First | First acceptance | 01 |\n| REQ-002 | Second | Second acceptance | 01 |\n');
  const { exitCode, result } = runValidator([root]);
  assert.equal(exitCode, 1);
  assert.equal(hasError(result, 'unmapped_requirement', { requirement: 'REQ-002' }), true);
});

test('matches requirement identifiers exactly rather than by prefix', t => {
  const root = createProject(t);
  writeValidProject(root);
  write(root, '.planning/ROADMAP.md', '# Roadmap\n\n## Phase 01 — Core\n\n**Requirements:** REQ-0010\n');
  const { exitCode, result } = runValidator([root]);
  assert.equal(exitCode, 1);
  assert.equal(hasError(result, 'unmapped_requirement', { requirement: 'REQ-001' }), true);
});

test('reports the missing field in an incomplete task', t => {
  const root = createProject(t);
  writeValidProject(root);
  write(root, '.planning/phases/01-core/PLAN.md', '---\nphase: "01"\nstatus: "approved"\n---\n\n<task id="01-01">\n  <name>Create validator</name>\n  <files>scripts/validate.cjs</files>\n  <action>Implement artifact validation.</action>\n  <done>Validator tests pass.</done>\n</task>\n');
  const { exitCode, result } = runValidator([root]);
  assert.equal(exitCode, 1);
  assert.equal(hasError(result, 'invalid_task', { task: '01-01', field: 'verify' }), true);
});

test('rejects a passed verdict without a summary', t => {
  const root = createProject(t);
  writeValidProject(root);
  fs.rmSync(path.join(root, '.planning', 'phases', '01-core', 'SUMMARY.md'));
  const { exitCode, result } = runValidator([root]);
  assert.equal(exitCode, 1);
  assert.equal(hasError(result, 'missing_summary', { phase: '01' }), true);
});

test('rejects an unknown state status', t => {
  const root = createProject(t);
  writeValidProject(root);
  write(root, '.planning/STATE.md', '---\nstatus: "done"\ncurrent_phase: "01"\n---\n\n# State\n');
  const { exitCode, result } = runValidator([root]);
  assert.equal(exitCode, 1);
  assert.equal(hasError(result, 'invalid_state_status', { status: 'done' }), true);
});

test('warns about a future roadmap phase without a directory', t => {
  const root = createProject(t);
  writeValidProject(root);
  const roadmapPath = path.join(root, '.planning', 'ROADMAP.md');
  fs.appendFileSync(roadmapPath, '\n## Phase 02 — Later\n\n**Requirements:** REQ-001\n');
  const { exitCode, result } = runValidator([root]);
  assert.equal(exitCode, 0);
  assert.equal(result.ok, true);
  assert.equal(result.warnings.some(warning => warning.code === 'missing_phase_dir' && warning.phase === '02'), true);
});

test('rejects duplicate requirement identifiers', t => {
  const root = createProject(t);
  writeValidProject(root);
  write(root, '.planning/REQUIREMENTS.md', '# Requirements\n\n| ID | Requirement | Acceptance criterion | Phase |\n| --- | --- | --- | --- |\n| REQ-001 | First | First acceptance | 01 |\n| REQ-001 | Duplicate | Duplicate acceptance | 01 |\n');
  const { exitCode, result } = runValidator([root]);
  assert.equal(exitCode, 1);
  assert.equal(hasError(result, 'duplicate_requirement', { requirement: 'REQ-001' }), true);
});

test('rejects an invalid phase directory name', t => {
  const root = createProject(t);
  writeValidProject(root);
  fs.mkdirSync(path.join(root, '.planning', 'phases', '01_Invalid'));
  const { exitCode, result } = runValidator([root]);
  assert.equal(exitCode, 1);
  assert.equal(hasError(result, 'invalid_phase_dir', { directory: '01_Invalid' }), true);
});

test('rejects a symbolic-link planning root', { skip: process.platform === 'win32' ? 'requires symlink privilege' : false }, t => {
  const root = createProject(t);
  const actual = createProject(t);
  writeValidProject(actual);
  fs.symlinkSync(path.join(actual, '.planning'), path.join(root, '.planning'), 'dir');
  const { exitCode, result } = runValidator([root]);
  assert.equal(exitCode, 1);
  assert.equal(hasError(result, 'unsafe_planning'), true);
});

test('returns a typed usage error', () => {
  const { exitCode, result } = runValidator([]);
  assert.equal(exitCode, 2);
  assert.equal(result.ok, false);
  assert.equal(result.errors[0].code, 'usage');
});
