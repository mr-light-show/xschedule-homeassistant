---
name: release
description: Use after pushing commits to a PR branch in this repo (ask whether to cut a dev release), and whenever the user asks to merge a PR or cut/publish a release (ask the bump level, prepare, merge, tag, publish). Covers dev pre-releases (X.Y.Z-dev.N) and final releases.
---

# Release

All mechanics live in `scripts/release.sh`. Never hand-edit versions, tag manually, or move/delete a published tag: the script derives the next version from the highest stable tag on the remote and keeps the five version files, the tag and the release in sync. The release workflow (`release.yml`) runs only when a GitHub release is **published**, and fails if the version files do not match the tag.

## After every push to a PR branch

Ask: **"Ready for a dev release?"** (skip when the push is the release commit itself, or the user has said not to ask on this branch).

If yes:

1. `scripts/release.sh dev` — bumps to the next `X.Y.Z-dev.N`, commits, pushes, tags and publishes a GitHub **pre-release**. No further confirmation needed once the user said yes.
2. Report the tag it printed, and that it can be installed from HACS (pre-releases may need "show beta versions" enabled).

Use `--no-publish` if the user wants the tag without a release. Needs a clean working tree (commit or stash first).

## When the user asks to merge / release

1. Confirm dev testing is done. If the PR has no dev release yet, ask whether to cut one first.
2. Ask: **"Which bump: patch, minor or major?"** (show the current stable tag and what each would produce; `scripts/release.sh prepare <level> --dry-run` prints the version).
3. `scripts/release.sh prepare <level>` — commits `chore: release X.Y.Z` on the PR branch with all five files at the final version (this also rebuilds `www/`). Wait for CI.
4. **Ask the user to approve the merge**, then merge: `gh pr merge <n> --merge`. If GitHub says the PR is part of a stack, use `gh api -X PUT repos/<owner>/<repo>/pulls/<n>/merge-async -f merge_method=merge` (merge the base of the stack first).
5. **Ask the user to approve the publish**, then on `main`: `git checkout main && git pull --ff-only && scripts/release.sh publish` — tags the merge commit `vX.Y.Z` and publishes the release.

## Rules

- Publishing a final release and merging always need explicit user approval each time; dev releases do not, once the user said yes.
- If `release.sh` fails a check, fix the cause; do not bypass it. A failed `release.yml` run on a published release means a tag/version mismatch: tell the user, do not move the tag silently.
- The next version never comes from local tags or the manifest alone; `release.sh` fetches the remote.
