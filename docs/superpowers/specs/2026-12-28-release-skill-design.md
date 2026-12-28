# Release skill — design

**Intent:** make dev and final releases fast and impossible to get out of order (today's failures: tag before bump, tag moved after publish, next version guessed from stale local tags).

**Flow (approved by user):** after each push to a PR branch, ask "ready for a dev release?"; if yes, cut `X.Y.Z-dev.N` and publish a pre-release. When a merge is requested, ask patch/minor/major, commit the final bump on the PR branch, get approval, merge, get approval, tag the merge commit and publish.

**Approach (chosen: skill + script + CLAUDE.md pointer):** `scripts/release.sh` (`dev` | `prepare <level>` | `publish`, with `--dry-run`) does the deterministic work, deriving the next version from the highest stable remote tag. `.claude/skills/release/SKILL.md` covers when to ask and what needs approval. A `CLAUDE.md` line triggers it after pushes. Rejected: skill only (relies on memory); also adding a `git push` hook (possible later if pushes are missed).

**Defaults:** dev pre-releases publish without further confirmation once the user says yes; merging and publishing a final release always need explicit approval.

**Non-goals:** changing `release.yml`, `update-version.sh` or `check-version.sh`.
