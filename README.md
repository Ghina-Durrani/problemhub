# ProblemHub (working name)

[![DevSecOps CI](https://github.com/Ghina-Durrani/problemhub/actions/workflows/ci.yml/badge.svg?branch=main)](https://github.com/Ghina-Durrani/problemhub/actions/workflows/ci.yml)

A platform where people post real-world problems and CS/IT students build and showcase solutions. Includes AI problem analysis, searchable problem board, project showcase, SEO-friendly public pages, and a full DevSecOps pipeline.

## For the teammate using Claude Code — start here
1. Install Claude Code, open a terminal in this folder, run `claude`.
2. Claude Code automatically reads `CLAUDE.md`. All detailed specs are in `docs/`.
3. Paste this as your first prompt:

> Read CLAUDE.md and every file in docs/. Summarize the project back to me in 10 lines, list any questions or ambiguities, then start Phase 0 of docs/09-BUILD_PLAN.md. Work phase by phase, run tests after each phase, and tick the checkboxes in docs/09-BUILD_PLAN.md.

4. After each phase use prompts like: "Continue with the next phase" or "Review Phase N against docs/02-REQUIREMENTS.md and fix gaps".
5. Fill `.env` (copy from `.env.example`; generate secrets with `openssl rand -hex 32`). Login works out of the box in **mock mode** (`AUTH_MODE=mock`, no Google account needed). For real Google Sign-In follow `docs/GOOGLE_OAUTH_SETUP.md`. Later phases need an Anthropic API key and a Resend key (or SMTP).

## Pre-commit hooks (once per clone)
```bash
pip install pre-commit && pre-commit install
```
On every commit this runs gitleaks, detect-private-key, ruff (lint + format) on `backend/`, hadolint on the Dockerfiles (needs Docker running), check-yaml, end-of-file-fixer and trailing-whitespace (config: `.pre-commit-config.yaml`). Run `pre-commit run --all-files` to check everything. CI runs the same command, so commits that skip the hooks still fail the pipeline.

## Tips
- Use `/clear` between phases to keep context small; `CLAUDE.md` reloads automatically.
- If something is ambiguous, Claude should write the decision to `docs/DECISIONS.md`.
- Commit after each phase.

## Stack
Next.js + TypeScript · FastAPI · PostgreSQL · Anthropic API · Docker Compose (local deployment) · GitHub Actions.

## Out of scope (future work)
Payments, purchasing solutions, commissions, licensing, ownership transfer.
