# `chu11u/dev-env` — Agent & Harness Rules (Model A Merge Ownership)

This repository hosts the HomeLab web applications deployed to **`games` (`LXC 106`, `192.168.131.134`)**.

## 1. Merge Ownership (Model A — Single-Merger Gate)
- **`pr-reviewer` owns 100% of routine squash-merges to `main` and `games` deploys.**
- **Every PR**—whether authored by `aider-*`, `cursor-*`, or an Architect harness (`agy-*`, `claude-*`, `cursor-*`, `zed-*`)—MUST:
  1. Start from a clean feature branch off `origin/main` (never commit directly to `main`, never stack unrelated work on an open PR branch).
  2. Open a GitHub Pull Request targeting `main`.
  3. Submit the PR to **`board:review-board`** for independent review, SI 5568 accessibility checks, secret scanning, Risk Gate evaluation, squash-merge, and atomic `flock` deploy:
     ```bash
     cd /Users/elnaor/Environments/Zed/HomeLab
     ./hl.sh board post review-board \
       --from <your-harness-id> --to pr-reviewer --type ask --corr <topic>-YYYYMMDD \
       $'PR-URL: https://github.com/chu11u/dev-env/pull/<N>\nOriginal-From: <your-harness-id>\nAuthor-Agent: <your-harness-id>\nBranch: <branch>\n\n<concise summary of changes>'
     ```
- **NEVER run `gh pr merge` or push directly to `main`**, EXCEPT when:
  1. `pr-reviewer` has reviewed and explicitly **HELD** the PR (protected files, `>250` lines, T2/T3 risk hold, or 2-attempt circuit breaker) **AND** Naor explicitly confirms the manual merge in chat, **OR**
  2. Naor explicitly instructs a direct override.
- **On `REQUEST_CHANGES` (Attempt 1):** `pr-reviewer` escalates findings to `board:cursor-board` (`cursor-worker`) by default. On Attempt ≥ 2, the circuit breaker holds the PR for Architect + Naor.

## 2. Deployment & Safety Rules
- **No SSH-only edits / No silent dirty deploys:** Never edit `/home/elkayam/dev-env` directly on `games`. Let `pr-reviewer` deploy after squash-merge (backed by the 5-min `flock` cron).
- **Secrets vs. Knowledge:** Never commit `.env`, API keys, tokens, or private keys. Stage new/rotated secrets via AgeVault (`vault_propose`); store non-secret facts and AgeVault dot-path pointers in Mem0 (`homelab-mem0`).
- **Dual Sign-Off when triggered:** Brand-new public sites (`*.elkayam.fun`), auth/WAF/upload/proxy changes, or new Cloudflare Tunnel rules require **Zizo (`board:zizo`)** + **Pops (`board:ops`)** Dual Sign-Off and Naor's Cloudflare Access confirmation before go-live (see `~/.agents/skills/homelab-closeout/SKILL.md`).
