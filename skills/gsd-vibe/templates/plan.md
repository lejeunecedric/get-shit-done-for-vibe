---
phase: "01"
status: "draft"
updated: "{{UPDATED_AT}}"
---

# Plan

## Goal

{{PHASE_GOAL}}

## Tasks

<task id="01-01">
  <name>{{SHORT_OBSERVABLE_TASK_NAME}}</name>
  <files>{{INTENDED_FILE_PATHS}}</files>
  <action>{{SPECIFIC_CHANGE_AFTER_READING_CURRENT_CODE}}</action>
  <verify>{{NARROWEST_USEFUL_CHECK_COMMAND}}</verify>
  <done>{{OBSERVABLE_RESULT_AND_REQUIRED_CHECK_OUTCOME}}</done>
</task>

## Dependency order

{{TASK_ORDER_AND_DEPENDENCIES}}

## Final verification

{{RELEVANT_TEST_LINT_TYPECHECK_BUILD_AND_VALIDATION_COMMANDS}}
