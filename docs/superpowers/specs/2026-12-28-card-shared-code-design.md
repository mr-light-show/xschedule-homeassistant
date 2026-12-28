# Centralize shared card code — design

## Intent
Stop the three card bundles (`xschedule-card`, `xschedule-card-editor`,
`xschedule-playlist-browser`) from carrying duplicated logic that can drift.
Drift has already happened: the card checks `SELECT_SOURCE` as `0x400`
(HA's `VOLUME_STEP`); HA defines it as `0x800`.

## Goals
- One implementation of each duplicated piece of logic, in `cards/src/shared/`.
- Fix the select-source flag bug as part of the move.
- Unit tests pinning the shared behaviour.

## Non-goals
- No change to saved card configs or to what the editor writes (the
  "editor stores only overrides" idea is a separate, later decision).
- No merging of CSS, `_formatTime`/`_formatDuration`, or element registration.
- No Rollup restructuring; shared imports are inlined per bundle as today.

## Approaches considered
- **A (chosen):** shared modules with logic next to data; same build.
- B: A plus editor stores only overrides — larger behaviour change, deferred.
- C: shared Rollup chunk — removes duplicate bytes only, not logic drift.

## Design
`cards/src/shared/` (existing `mode-presets.js` moves here):
- `mode-presets.js`: keeps `MODE_PRESETS`; adds `resolveConfig(config)`
  (`{entity, mode, ...preset, ...config}`, unknown mode falls back to
  `simple`), `applyMode(config, mode)` (used by editor mode change and
  reset-to-defaults: preserves non-preset fields, `custom` keeps current
  preset values) and `presetKeys()`.
- `ha-features.js`: all `MediaPlayerEntityFeature` flags as one exported
  object (values verified against HA's `media_player/const.py`) and
  `supportsFeature(entity, flag)`.
- `xschedule-entity.js`: `isXSchedulePlayer(entity)`.
- `browse-songs.js`: `fetchBrowseSongs(hass, entityId, playlist)` doing the
  `media_player/browse_media` call and mapping children to
  `{name, duration(ms)}`; callers keep their own error handling/logging.
- `events.js`: `fireConfigChanged(element, config)` replacing the four
  hand-built `config-changed` events.

Card, editor and browser import these and delete their local copies. Class
methods like `_isXSchedulePlayer()` become thin wrappers or are inlined.

## Testing
New `cards/test/shared/*.test.js` for each module (merge precedence, unknown
mode fallback, custom-mode preservation, flag values incl. SELECT_SOURCE =
0x800, browse mapping, event shape). Existing card tests must still pass.

**HA drift guard:** `ha-features.js` is the single JS copy of the flags. A
Python test in `tests/` (backend suite, where `homeassistant` is installed)
parses `cards/src/shared/ha-features.js` and asserts every exported flag
equals the matching `MediaPlayerEntityFeature` member (same name, same
value), and that no flag the JS defines is missing from HA. Flags HA has but
the cards don't use are fine. This test is what would have caught the
`0x400` vs `0x800` mistake.

## Left to the builder
Exact function signatures, whether to keep wrapper methods, file layout of
the tests. Rebuild `www/` via `npm run build` and verify version guard.
