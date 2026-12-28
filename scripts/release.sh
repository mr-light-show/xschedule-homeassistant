#!/bin/bash
# Release helper. Deterministic steps for dev and final releases.
#
#   scripts/release.sh dev [--dry-run] [--no-publish]
#       On a PR branch: bump to the next X.Y.Z-dev.N, commit, push, tag, and
#       publish a GitHub pre-release (so HACS can install it).
#   scripts/release.sh prepare <patch|minor|major> [--dry-run]
#       On a PR branch: bump all version files to the final X.Y.Z and commit
#       and push "chore: release X.Y.Z". Merge the PR afterwards.
#   scripts/release.sh publish [--dry-run]
#       On main after the release PR is merged: verify the version files, tag
#       the merge commit vX.Y.Z, push the tag, and publish the GitHub release.
#
# The next version is always derived from the highest *stable* tag on the
# remote (never from the possibly stale manifest or local tags).
set -euo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$ROOT"

die() { echo "Error: $*" >&2; exit 1; }
info() { echo "→ $*"; }

CMD="${1:-}"; shift || true
LEVEL=""
if [ "$CMD" = "prepare" ]; then LEVEL="${1:-}"; shift || true; fi
DRY=0; PUBLISH=1
for arg in "$@"; do
  case "$arg" in
    --dry-run) DRY=1 ;;
    --no-publish) PUBLISH=0 ;;
    *) die "unknown argument: $arg" ;;
  esac
done

run() { if [ "$DRY" = 1 ]; then echo "[dry-run] $*"; else "$@"; fi; }

latest_stable() {
  git ls-remote --tags --refs origin 'v*' | sed 's#.*refs/tags/v##' \
    | grep -E '^[0-9]+\.[0-9]+\.[0-9]+$' | sort -V | tail -1
}
bump() { # <version> <patch|minor|major>
  local IFS=.; read -r ma mi pa <<<"$1"
  case "$2" in
    major) echo "$((ma+1)).0.0" ;;
    minor) echo "$ma.$((mi+1)).0" ;;
    patch) echo "$ma.$mi.$((pa+1))" ;;
    *) die "level must be patch, minor or major" ;;
  esac
}
manifest_version() {
  grep -m1 -o '"version": "[^"]*"' custom_components/xschedule/manifest.json | sed 's/.*: "\(.*\)"/\1/'
}
remote_tag_exists() { [ -n "$(git ls-remote --tags origin "refs/tags/$1")" ]; }
require_clean() { [ -z "$(git status --porcelain --untracked-files=no)" ] || die "working tree has uncommitted changes"; }
current_branch() { git rev-parse --abbrev-ref HEAD; }

git fetch -q --tags origin

case "$CMD" in
  dev)
    require_clean
    BRANCH=$(current_branch)
    [ "$BRANCH" != "main" ] || die "dev releases are cut from a PR branch, not main"
    STABLE=$(latest_stable); [ -n "$STABLE" ] || die "no stable tag found"
    BASE=$(bump "$STABLE" patch)
    # Continue the dev series if the manifest is already a dev of a newer base.
    CUR=$(manifest_version)
    if [[ "$CUR" =~ ^([0-9]+\.[0-9]+\.[0-9]+)-dev\.([0-9]+)$ ]] \
       && [ "$(printf '%s\n%s\n' "${BASH_REMATCH[1]}" "$BASE" | sort -V | tail -1)" = "${BASH_REMATCH[1]}" ]; then
      BASE="${BASH_REMATCH[1]}"
    fi
    N=1
    while remote_tag_exists "v$BASE-dev.$N"; do N=$((N+1)); done
    VERSION="$BASE-dev.$N"
    info "latest stable v$STABLE → dev release v$VERSION on $BRANCH"
    run scripts/update-version.sh "$VERSION" >/dev/null
    run scripts/check-version.sh "v$VERSION" >/dev/null
    run git add -A custom_components cards/package.json cards/src package.json
    run git commit -q -m "chore: dev release $VERSION"
    run git push -q origin "$BRANCH"
    run git tag "v$VERSION"
    run git push -q origin "v$VERSION"
    if [ "$PUBLISH" = 1 ]; then
      run gh release create "v$VERSION" --prerelease --title "v$VERSION" --generate-notes
    fi
    echo "v$VERSION"
    ;;
  prepare)
    require_clean
    BRANCH=$(current_branch)
    [ "$BRANCH" != "main" ] || die "prepare runs on the PR branch, not main"
    [ -n "$LEVEL" ] || die "usage: release.sh prepare <patch|minor|major>"
    STABLE=$(latest_stable); [ -n "$STABLE" ] || die "no stable tag found"
    VERSION=$(bump "$STABLE" "$LEVEL")
    remote_tag_exists "v$VERSION" && die "tag v$VERSION already exists"
    info "latest stable v$STABLE → release v$VERSION ($LEVEL) on $BRANCH"
    run scripts/update-version.sh "$VERSION" >/dev/null
    run scripts/check-version.sh "v$VERSION" >/dev/null
    run git add -A custom_components cards/package.json cards/src package.json
    run git commit -q -m "chore: release $VERSION"
    run git push -q origin "$BRANCH"
    echo "v$VERSION"
    ;;
  publish)
    [ "$(current_branch)" = "main" ] || die "publish runs on main after the release PR is merged"
    require_clean
    git merge -q --ff-only origin/main || die "local main cannot fast-forward to origin/main"
    VERSION=$(manifest_version)
    [[ "$VERSION" =~ ^[0-9]+\.[0-9]+\.[0-9]+$ ]] || die "manifest version '$VERSION' is not a final X.Y.Z"
    remote_tag_exists "v$VERSION" && die "tag v$VERSION already exists"
    scripts/check-version.sh "v$VERSION" >/dev/null || die "version files do not all match $VERSION"
    info "tagging $(git rev-parse --short HEAD) as v$VERSION and publishing"
    run git tag "v$VERSION"
    run git push -q origin "v$VERSION"
    run gh release create "v$VERSION" --title "v$VERSION" --generate-notes --latest
    echo "v$VERSION"
    ;;
  *)
    sed -n '2,15p' "$0" | sed 's/^# \{0,1\}//'
    exit 1
    ;;
esac
