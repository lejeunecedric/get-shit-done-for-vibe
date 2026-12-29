#!/usr/bin/env node
'use strict';

const fs = require('node:fs');
const path = require('node:path');

const ROOT_ARTIFACTS = ['PROJECT.md', 'REQUIREMENTS.md', 'ROADMAP.md', 'STATE.md'];
const PHASE_ARTIFACTS = ['CONTEXT.md', 'PLAN.md', 'SUMMARY.md', 'VERIFICATION.md'];
const STATE_STATUSES = new Set(['new', 'discussing', 'planned', 'in_progress', 'needs_verification', 'needs_review', 'blocked', 'complete']);
const PLAN_STATUSES = new Set(['draft', 'planned', 'approved', 'in_progress', 'complete']);
const SUMMARY_STATUSES = new Set(['in_progress', 'complete', 'incomplete']);
const VERIFICATION_STATUSES = new Set(['passed', 'gaps_found', 'human_needed']);

function makeError(code, message, details = {}) {
  return { code, message, ...details };
}

function readSource(filePath, errors, required = true) {
  try {
    const stat = fs.lstatSync(filePath);
    if (stat.isSymbolicLink()) {
      errors.push(makeError('unsafe_artifact', `Symbolic links are not allowed: ${filePath}`, { path: filePath }));
      return null;
    }
    if (!stat.isFile()) {
      errors.push(makeError('invalid_artifact', `Not a regular file: ${filePath}`, { path: filePath }));
      return null;
    }
    return fs.readFileSync(filePath, 'utf8');
  } catch (err) {
    if (!required && err.code === 'ENOENT') return null;
    const code = err.code === 'ENOENT' ? 'missing_artifact' : 'unreadable_artifact';
    errors.push(makeError(code, `Cannot read ${filePath}: ${err.message}`, { path: filePath }));
    return null;
  }
}

function parseScalar(value) {
  const trimmed = value.trim();
  if (trimmed.length >= 2 && ((trimmed.startsWith('"') && trimmed.endsWith('"')) || (trimmed.startsWith("'") && trimmed.endsWith("'")))) {
    return trimmed.slice(1, -1);
  }
  return trimmed;
}

function parseFrontmatter(source, filePath, errors) {
  const match = source.match(/^---\r?\n([\s\S]*?)\r?\n---(?:\r?\n|$)/);
  if (!match) {
    errors.push(makeError('invalid_frontmatter', `Missing or malformed frontmatter: ${filePath}`, { path: filePath }));
    return { data: {}, body: source };
  }
  const data = {};
  for (const line of match[1].split(/\r?\n/)) {
    const field = line.match(/^([a-zA-Z0-9_-]+):\s*(.*)$/);
    if (field) data[field[1]] = parseScalar(field[2]);
  }
  return { data, body: source.slice(match[0].length) };
}

function validateStatus(value, allowed, code, filePath, errors) {
  if (!value || !allowed.has(value)) {
    errors.push(makeError(code, `Invalid status ${JSON.stringify(value)} in ${filePath}`, { path: filePath, status: value || null }));
  }
}

function validatePhaseIdentity(data, expectedPhase, filePath, errors) {
  if (data.phase !== expectedPhase) {
    errors.push(makeError('phase_mismatch', `Expected phase ${expectedPhase} in ${filePath}`, {
      path: filePath,
      expectedPhase,
      actualPhase: data.phase || null,
    }));
  }
}

function validatePlan(body, phaseId, filePath, errors) {
  const taskPattern = /<task\b([^>]*)>([\s\S]*?)<\/task>/g;
  const taskIds = new Set();
  let match;
  let count = 0;
  while ((match = taskPattern.exec(body)) !== null) {
    count += 1;
    const attributes = match[1];
    const taskBody = match[2];
    const idMatch = attributes.match(/\bid\s*=\s*"([^"]+)"/);
    const taskId = idMatch ? idMatch[1] : `#${count}`;
    if (!idMatch) {
      errors.push(makeError('invalid_task', `Task ${taskId} is missing an id`, { path: filePath, phase: phaseId, task: taskId, field: 'id' }));
    } else if (taskIds.has(taskId)) {
      errors.push(makeError('duplicate_task', `Duplicate task id ${taskId}`, { path: filePath, phase: phaseId, task: taskId }));
    } else {
      taskIds.add(taskId);
    }
    for (const field of ['name', 'files', 'action', 'verify', 'done']) {
      const fieldMatch = taskBody.match(new RegExp(`<${field}>([\\s\\S]*?)</${field}>`));
      if (!fieldMatch || !fieldMatch[1].trim()) {
        errors.push(makeError('invalid_task', `Task ${taskId} is missing <${field}>`, { path: filePath, phase: phaseId, task: taskId, field }));
      }
    }
  }
  if (count === 0) {
    errors.push(makeError('empty_plan', `No tasks found in ${filePath}`, { path: filePath, phase: phaseId }));
  }
}

function validateProject(projectDir) {
  const errors = [];
  const warnings = [];
  const phases = [];
  const root = path.resolve(projectDir);
  const planningDir = path.join(root, '.planning');
  const buildResult = () => ({ ok: errors.length === 0, projectDir: root, planningDir, errors, warnings, phases });

  let planningStat;
  try {
    planningStat = fs.lstatSync(planningDir);
  } catch (err) {
    const code = err.code === 'ENOENT' ? 'missing_planning' : 'unreadable_planning';
    errors.push(makeError(code, `Cannot read ${planningDir}: ${err.message}`, { path: planningDir }));
    return buildResult();
  }
  if (planningStat.isSymbolicLink() || !planningStat.isDirectory()) {
    errors.push(makeError('unsafe_planning', `Planning root must be a real directory: ${planningDir}`, { path: planningDir }));
    return buildResult();
  }

  const rootSources = {};
  for (const name of ROOT_ARTIFACTS) {
    rootSources[name] = readSource(path.join(planningDir, name), errors);
  }

  let currentPhase = null;
  if (rootSources['STATE.md'] !== null) {
    const statePath = path.join(planningDir, 'STATE.md');
    const state = parseFrontmatter(rootSources['STATE.md'], statePath, errors);
    validateStatus(state.data.status, STATE_STATUSES, 'invalid_state_status', statePath, errors);
    currentPhase = state.data.current_phase || null;
    if (currentPhase && !/^\d{2}$/.test(currentPhase)) {
      errors.push(makeError('invalid_current_phase', `Invalid current_phase ${JSON.stringify(currentPhase)}`, { path: statePath, currentPhase }));
    }
  }

  const requirementIds = [];
  if (rootSources['REQUIREMENTS.md'] !== null) {
    for (const line of rootSources['REQUIREMENTS.md'].split(/\r?\n/)) {
      const match = line.match(/^\|\s*(REQ-\d{3,})\s*\|/);
      if (match) requirementIds.push(match[1]);
    }
    if (requirementIds.length === 0) {
      warnings.push(makeError('no_requirements', 'No requirement rows found', { path: path.join(planningDir, 'REQUIREMENTS.md') }));
    }
  }
  const uniqueRequirements = new Set();
  for (const requirement of requirementIds) {
    if (uniqueRequirements.has(requirement)) {
      errors.push(makeError('duplicate_requirement', `Duplicate requirement ${requirement}`, { requirement }));
    }
    uniqueRequirements.add(requirement);
  }

  const roadmapIds = [];
  if (rootSources['ROADMAP.md'] !== null) {
    const roadmapPath = path.join(planningDir, 'ROADMAP.md');
    const headingPattern = /^## Phase (\d{2}) — \S.*$/gm;
    let heading;
    while ((heading = headingPattern.exec(rootSources['ROADMAP.md'])) !== null) {
      roadmapIds.push(heading[1]);
    }
    if (roadmapIds.length === 0) {
      warnings.push(makeError('no_roadmap_phases', 'No phase headings found', { path: roadmapPath }));
    }
    const roadmapRequirements = new Set(rootSources['ROADMAP.md'].match(/REQ-\d{3,}/g) || []);
    for (const requirement of uniqueRequirements) {
      if (!roadmapRequirements.has(requirement)) {
        errors.push(makeError('unmapped_requirement', `Requirement ${requirement} is not mapped in ROADMAP.md`, { requirement, path: roadmapPath }));
      }
    }
  }
  const uniqueRoadmapIds = new Set();
  for (const phaseId of roadmapIds) {
    if (uniqueRoadmapIds.has(phaseId)) {
      errors.push(makeError('duplicate_phase', `Duplicate roadmap phase ${phaseId}`, { phase: phaseId }));
    }
    uniqueRoadmapIds.add(phaseId);
  }
  if (currentPhase && uniqueRoadmapIds.size > 0 && !uniqueRoadmapIds.has(currentPhase)) {
    errors.push(makeError('unknown_current_phase', `Current phase ${currentPhase} is absent from ROADMAP.md`, { currentPhase }));
  }

  const phasesDir = path.join(planningDir, 'phases');
  let entries = [];
  try {
    const stat = fs.lstatSync(phasesDir);
    if (stat.isSymbolicLink() || !stat.isDirectory()) {
      errors.push(makeError('unsafe_phases', `Phases root must be a real directory: ${phasesDir}`, { path: phasesDir }));
    } else {
      entries = fs.readdirSync(phasesDir, { withFileTypes: true }).sort((a, b) => a.name.localeCompare(b.name));
    }
  } catch (err) {
    if (err.code !== 'ENOENT') {
      errors.push(makeError('unreadable_phases', `Cannot read ${phasesDir}: ${err.message}`, { path: phasesDir }));
    }
  }

  for (const entry of entries) {
    const phaseDir = path.join(phasesDir, entry.name);
    if (entry.isSymbolicLink()) {
      errors.push(makeError('unsafe_phase_dir', `Symbolic link phase directory is not allowed: ${entry.name}`, { path: phaseDir }));
      continue;
    }
    if (!entry.isDirectory()) continue;
    const match = entry.name.match(/^(\d{2})-([a-z0-9-]+)$/);
    if (!match) {
      errors.push(makeError('invalid_phase_dir', `Invalid phase directory name: ${entry.name}`, { path: phaseDir, directory: entry.name }));
      continue;
    }
    const phaseId = match[1];
    if (uniqueRoadmapIds.size > 0 && !uniqueRoadmapIds.has(phaseId)) {
      errors.push(makeError('unlisted_phase', `Phase directory ${entry.name} is absent from ROADMAP.md`, { path: phaseDir, phase: phaseId }));
    }
    const phase = { id: phaseId, directory: entry.name, artifacts: [] };
    const phaseSources = {};
    for (const name of PHASE_ARTIFACTS) {
      const artifactPath = path.join(phaseDir, name);
      phaseSources[name] = readSource(artifactPath, errors, false);
      if (phaseSources[name] !== null) phase.artifacts.push(name);
    }
    if (!phase.artifacts.includes('CONTEXT.md')) {
      warnings.push(makeError('missing_context', `Phase ${phaseId} has no readable CONTEXT.md`, { phase: phaseId, path: path.join(phaseDir, 'CONTEXT.md') }));
    }
    if (!phase.artifacts.includes('PLAN.md')) {
      warnings.push(makeError('missing_plan', `Phase ${phaseId} has no readable PLAN.md`, { phase: phaseId, path: path.join(phaseDir, 'PLAN.md') }));
    }

    if (phaseSources['PLAN.md'] !== null) {
      const planPath = path.join(phaseDir, 'PLAN.md');
      const plan = parseFrontmatter(phaseSources['PLAN.md'], planPath, errors);
      validatePhaseIdentity(plan.data, phaseId, planPath, errors);
      validateStatus(plan.data.status, PLAN_STATUSES, 'invalid_plan_status', planPath, errors);
      validatePlan(plan.body, phaseId, planPath, errors);
    }
    if (phaseSources['SUMMARY.md'] !== null) {
      const summaryPath = path.join(phaseDir, 'SUMMARY.md');
      const summary = parseFrontmatter(phaseSources['SUMMARY.md'], summaryPath, errors);
      validatePhaseIdentity(summary.data, phaseId, summaryPath, errors);
      validateStatus(summary.data.status, SUMMARY_STATUSES, 'invalid_summary_status', summaryPath, errors);
    }
    if (phaseSources['VERIFICATION.md'] !== null) {
      const verificationPath = path.join(phaseDir, 'VERIFICATION.md');
      const verification = parseFrontmatter(phaseSources['VERIFICATION.md'], verificationPath, errors);
      validatePhaseIdentity(verification.data, phaseId, verificationPath, errors);
      validateStatus(verification.data.status, VERIFICATION_STATUSES, 'invalid_verification_status', verificationPath, errors);
      if (verification.data.status === 'passed' && phaseSources['SUMMARY.md'] === null) {
        errors.push(makeError('missing_summary', `Phase ${phaseId} is marked passed without SUMMARY.md`, { phase: phaseId, path: verificationPath }));
      }
    }
    phases.push(phase);
  }

  for (const phaseId of uniqueRoadmapIds) {
    if (!phases.some(phase => phase.id === phaseId)) {
      warnings.push(makeError('missing_phase_dir', `Roadmap phase ${phaseId} has no phase directory`, { phase: phaseId }));
    }
  }
  phases.sort((a, b) => a.id.localeCompare(b.id) || a.directory.localeCompare(b.directory));
  return buildResult();
}

function main(argv) {
  if (argv.length === 1 && (argv[0] === '--help' || argv[0] === '-h')) {
    process.stdout.write('Usage: node validate.cjs <project-dir>\n');
    return 0;
  }
  if (argv.length !== 1) {
    process.stdout.write(`${JSON.stringify({ ok: false, errors: [makeError('usage', 'Usage: node validate.cjs <project-dir>')] }, null, 2)}\n`);
    return 2;
  }
  try {
    const result = validateProject(argv[0]);
    process.stdout.write(`${JSON.stringify(result, null, 2)}\n`);
    return result.ok ? 0 : 1;
  } catch (err) {
    process.stdout.write(`${JSON.stringify({ ok: false, errors: [makeError('internal_error', err.message)] }, null, 2)}\n`);
    return 2;
  }
}

if (require.main === module) process.exitCode = main(process.argv.slice(2));

module.exports = { validateProject, parseFrontmatter, main };
