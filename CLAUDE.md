# `chu11u/dev-env` — Claude Code Instructions

Read and follow [AGENTS.md](./AGENTS.md) in this repository root and `~/.claude/CLAUDE.md` before making changes.

Key non-negotiable rule (Model A):
- **Never run `gh pr merge` or push directly to `main` on `chu11u/dev-env`.**
- Push to a feature branch, open a PR, and submit it to `board:review-board` (`--from claude-local --to pr-reviewer --type ask --corr <corr>`).
- Only merge manually after `pr-reviewer` explicitly HELD the PR **and** Naor explicitly approves the manual merge in chat.
