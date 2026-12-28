# Centralize Shared Card Code Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Replace logic duplicated across the card, card editor and playlist browser with shared modules in `cards/src/shared/`, and fix the card's wrong `SELECT_SOURCE` flag.

**Architecture:** New `cards/src/shared/` modules hold logic next to its data; the three source files import them and delete local copies. Rollup inlines imports per bundle as today (no build changes). A Python backend test ties `ha-features.js` to Home Assistant's `MediaPlayerEntityFeature`.

**Tech Stack:** Lit (JS), web-test-runner + chai/sinon (`cd cards && npm test`), Rollup, pytest.

**Spec:** `docs/superpowers/specs/2026-12-28-card-shared-code-design.md`

## Global Constraints

- Saved card configs and what the editor writes must not change.
- No changes to CSS, `_formatTime`/`_formatDuration`, element registration, or Rollup config.
- Flag values must equal HA's `MediaPlayerEntityFeature` (SELECT_SOURCE = 0x800).
- Unknown `mode` falls back to `simple`.
- Existing card tests (`cd cards && npm test`) must keep passing after every task.
- Version files are not touched here; rebuild `www/` with `npm run build` (in `cards/`) in the last task.
- Branch from `origin/main`: `refactor/shared-card-code`.

## Review Focus

- `resolveConfig` with `mode: 'custom'` or an unknown mode: custom has no preset values (must not throw, user values win); unknown falls back to `simple`.
- `applyMode(config, 'custom')` keeps current preset-key values and non-preset fields.
- `isXSchedulePlayer(undefined/null)` returns false rather than throwing.
- `supportsFeature` with missing `attributes` or `supported_features` returns false.
- `fetchBrowseSongs` when a child has no `duration` yields `0`, and when `children` is missing yields `[]`.

---

### Task 1: Shared mode-preset logic

**Files:**
- Move: `cards/src/mode-presets.js` → `cards/src/shared/mode-presets.js` (`git mv`)
- Modify: `cards/src/xschedule-card.js:8,59-68`, `cards/src/xschedule-card-editor.js:8,52-62,490-545,600-650`
- Test: `cards/test/shared/mode-presets.test.js`

**Interfaces:**
- Produces (all exported from `shared/mode-presets.js`):
  - `MODE_PRESETS` (unchanged)
  - `presetFor(mode: string): object` — `MODE_PRESETS[mode] || MODE_PRESETS.simple`
  - `presetKeys(): Set<string>` — keys of `MODE_PRESETS.simple`
  - `resolveConfig(config: object): object` — `{entity: config.entity, mode: config.mode || 'simple', ...presetFor(mode), ...config}`
  - `applyMode(config: object, mode: string): object` — new config for a mode change: non-preset fields preserved, `entity` kept, `mode` set; preset values from `presetFor(mode)`, except `mode === 'custom'` keeps the config's current values for preset keys.

- [ ] **Step 1: Write failing tests** in `cards/test/shared/mode-presets.test.js` (import from `../../src/shared/mode-presets.js`):
  - `resolveConfig` — `{entity:'e', mode:'dj'}` gives `songsDisplay: 'expanded'`; user `{mode:'dj', songsDisplay:'hidden'}` overrides; no mode → `mode: 'simple'`; unknown mode `'nope'` → simple's values with `mode: 'nope'`; `custom` adds no preset keys.
  - `applyMode` — switching `simple`→`dj` preserves a non-preset field (e.g. `title: 'x'`) and `entity`, replaces preset values; `applyMode(cfg, 'custom')` keeps current `compactMode` etc.; result `mode` equals the requested mode.
  - `presetKeys()` contains `'playlistDisplay'` and not `'entity'`.
- [ ] **Step 2: Run** `cd cards && npm test` — expect the new file to FAIL (module missing).
- [ ] **Step 3:** `git mv` the file; add the four functions above to it; update the card's and editor's imports.
- [ ] **Step 4:** Replace the merge in `XScheduleCard.setConfig` and `XScheduleCardEditor.setConfig` with `resolveConfig(config)` (editor keeps its early return for falsy config). Replace the bodies of `_modeChanged` and `_resetToDefaults` in the editor with `applyMode(this.config, mode)` / `applyMode(this.config, 'simple')`, keeping their `confirm()` and event dispatch behaviour.
- [ ] **Step 5: Run** `cd cards && npm test` — expect all PASS (existing editor tests assert merged preset values and mode-change behaviour).
- [ ] **Step 6: Commit** `refactor(cards): share mode-preset logic between card and editor`

### Task 2: Shared HA feature flags, with HA drift guard

**Files:**
- Create: `cards/src/shared/ha-features.js`, `cards/test/shared/ha-features.test.js`, `tests/test_card_feature_flags.py`
- Modify: `cards/src/xschedule-card.js:422-427,941-944,973-991`, `cards/src/xschedule-playlist-browser.js:11-23,206-214,787-802`

**Interfaces:**
- Produces: `export const FEATURES = { PAUSE: 0x1, SEEK: 0x2, VOLUME_SET: 0x4, VOLUME_MUTE: 0x8, PREVIOUS_TRACK: 0x10, NEXT_TRACK: 0x20, TURN_ON: 0x80, TURN_OFF: 0x100, PLAY_MEDIA: 0x200, SELECT_SOURCE: 0x800, STOP: 0x1000, PLAY: 0x4000, BROWSE_MEDIA: 0x20000 }` (names exactly HA's `MediaPlayerEntityFeature` member names), and `supportsFeature(entity: object | undefined, flag: number): boolean`.

- [ ] **Step 1: Write failing tests.** JS (`ha-features.test.js`): `FEATURES.SELECT_SOURCE === 0x800`; `supportsFeature({attributes:{supported_features: 0x4000}}, FEATURES.PLAY)` true and `FEATURES.STOP` false; `supportsFeature(undefined, FEATURES.PLAY)` and entity without `attributes` return false. Python (`tests/test_card_feature_flags.py`): parse `cards/src/shared/ha-features.js` for `NAME: 0x…` entries inside `FEATURES`, assert each `MediaPlayerEntityFeature[NAME].value` equals the parsed value, and the parsed set is non-empty.
- [ ] **Step 2: Run** `cd cards && npm test` (FAIL: missing module) and `python3.12 -m pytest tests/test_card_feature_flags.py` with the repo venv site-packages on `PYTHONPATH` (FAIL: file missing).
- [ ] **Step 3: Implement** `ha-features.js` per the Interfaces block.
- [ ] **Step 4:** In the card, delete the inline `FEATURE_*`/`SUPPORT_*` constants and `_supportsFeature` body (keep `_supportsFeature(flag)` as a one-line wrapper over `supportsFeature(this._entity, flag)`); use `FEATURES.*` everywhere, which fixes `SELECT_SOURCE` to 0x800 in `_selectPlaylist`. In the browser, delete the module-level `FEATURE_*` constants and use `FEATURES.*`.
- [ ] **Step 5: Run** both suites — expect PASS. Also run a mutation check: temporarily set `SELECT_SOURCE: 0x400`, confirm the Python test fails, revert.
- [ ] **Step 6: Commit** `fix(cards): use shared HA feature flags (SELECT_SOURCE was 0x400)`

### Task 3: Shared entity detection and browse-songs fetch

**Files:**
- Create: `cards/src/shared/xschedule-entity.js`, `cards/src/shared/browse-songs.js`, `cards/test/shared/xschedule-entity.test.js`, `cards/test/shared/browse-songs.test.js`
- Modify: `cards/src/xschedule-card.js:917-929,946-965`, `cards/src/xschedule-playlist-browser.js:191-200,718-760`

**Interfaces:**
- Produces: `isXSchedulePlayer(entity: object | undefined): boolean` (true when `attributes.integration === 'xschedule'`, or `playlist_songs`/`queue` attribute is defined; false for missing entity) and `fetchBrowseSongs(hass: object, entityId: string, playlist: string): Promise<Array<{name: string, duration: number}>>` — calls `hass.callWS({type:'media_player/browse_media', entity_id, media_content_type:'playlist', media_content_id: playlist})`, maps children to `{name: child.title, duration: child.duration ? Math.round(child.duration * 1000) : 0}`, `[]` when `children` is missing; does not catch errors.

- [ ] **Step 1: Write failing tests** covering each Review Focus line above for these two functions (use a sinon stub for `hass.callWS`; assert the exact call payload).
- [ ] **Step 2: Run** `cd cards && npm test` — expect FAIL (modules missing).
- [ ] **Step 3: Implement** both modules.
- [ ] **Step 4:** Card and browser: make `_isXSchedulePlayer()` return `isXSchedulePlayer(this._entity)` (card `_supportsQueue` unchanged). Card `_fetchSongsViaBrowse` becomes try/`fetchBrowseSongs(this._hass, this.config.entity, playlist)`/catch→log+`[]`. Browser `_fetchPlaylistSongs` keeps its caching and state handling but replaces the inline `callWS` + mapping with `fetchBrowseSongs`, preserving its existing error handling.
- [ ] **Step 5: Run** `cd cards && npm test` — expect all PASS.
- [ ] **Step 6: Commit** `refactor(cards): share xSchedule entity detection and browse-songs fetch`

### Task 4: Shared config-changed event, rebuild, PR

**Files:**
- Create: `cards/src/shared/events.js`, `cards/test/shared/events.test.js`
- Modify: `cards/src/xschedule-card-editor.js` (three `config-changed` dispatches), `cards/src/xschedule-playlist-browser.js:1086-1092`; rebuilt `custom_components/xschedule/www/*.js`

**Interfaces:**
- Produces: `fireConfigChanged(element: HTMLElement, config: object): void` — dispatches `new CustomEvent('config-changed', {detail:{config}, bubbles:true, composed:true})` on `element`.

- [ ] **Step 1: Write failing test:** a `div` with a listener receives one `config-changed` event with `detail.config` equal to the passed object, `bubbles` and `composed` true.
- [ ] **Step 2: Run** `cd cards && npm test` — expect FAIL.
- [ ] **Step 3: Implement** `events.js`; replace the four hand-built events with `fireConfigChanged(this, …)` (same config object each site sends today).
- [ ] **Step 4:** `cd cards && npm run lint && npm test && npm run build`; `git diff --stat custom_components/xschedule/www` should show only the rebuilt bundles; run the backend suite for `tests/test_card_feature_flags.py`.
- [ ] **Step 5: Commit** `refactor(cards): share config-changed event helper`, add the spec and this plan, push the branch and open a PR to `main` titled `refactor(cards): centralize shared card code (fixes SELECT_SOURCE flag)`.
