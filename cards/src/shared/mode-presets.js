/**
 * Mode Presets for xSchedule Card
 * 
 * Shared configuration presets for different card display modes
 */

export const MODE_PRESETS = {
  simple: {
    playlistDisplay: 'collapsed',
    songsDisplay: 'hidden',
    queueDisplay: 'hidden',
    showVolumeControl: false,
    showProgressBar: true,
    showPlaybackControls: true,
    enableSeek: false,
    showEntityName: false,
    showPlaylistName: false,
    showSongActions: false,
    showPlayButton: true,
    showAddToQueueButton: true,
    showDuration: true,
    compactMode: false,
    autoHideSongsWhenEmpty: true,
    showPowerOffButton: false,
    entityName: '',
    entityIcon: '',
  },
  dj: {
    playlistDisplay: 'expanded',
    songsDisplay: 'expanded',
    queueDisplay: 'expanded',
    showVolumeControl: false,
    showProgressBar: true,
    showPlaybackControls: true,
    showSongActions: true,
    enableSeek: false,
    showEntityName: false,
    showPlaylistName: false,
    showPlayButton: true,
    showAddToQueueButton: true,
    showDuration: true,
    compactMode: false,
    autoHideSongsWhenEmpty: false,
    showPowerOffButton: true,
    entityName: '',
    entityIcon: '',
  },
  jukebox: {
    playlistDisplay: 'collapsed',
    songsDisplay: 'expanded',
    queueDisplay: 'expanded',
    showVolumeControl: false,
    showProgressBar: true,
    showPlaybackControls: true,
    showSongActions: true,
    enableSeek: false,
    showEntityName: false,
    showPlaylistName: false,
    showPlayButton: true,
    showAddToQueueButton: true,
    showDuration: true,
    compactMode: false,
    autoHideSongsWhenEmpty: false,
    showPowerOffButton: false,
    entityName: '',
    entityIcon: '',
  },
  minimal: {
    playlistDisplay: 'hidden',
    songsDisplay: 'hidden',
    queueDisplay: 'hidden',
    showVolumeControl: false,
    showProgressBar: true,
    showPlaybackControls: true,
    enableSeek: false,
    showEntityName: false,
    showPlaylistName: false,
    showSongActions: false,
    showPlayButton: true,
    showAddToQueueButton: true,
    showDuration: true,
    compactMode: false,
    autoHideSongsWhenEmpty: true,
    showPowerOffButton: false,
    entityName: '',
    entityIcon: '',
  },
  custom: {
    // Custom mode uses user-provided settings
  },
};


/** Preset for a mode; unknown modes fall back to `simple`. */
export function presetFor(mode) {
  return MODE_PRESETS[mode] || MODE_PRESETS.simple;
}

/** Config keys controlled by mode presets. */
export function presetKeys() {
  return new Set(Object.keys(MODE_PRESETS.simple));
}

/** Expand a (possibly partial) saved config: preset values, then user overrides. */
export function resolveConfig(config) {
  const mode = config.mode || 'simple';
  return {
    entity: config.entity,
    mode,
    ...presetFor(mode),
    ...config, // User config overrides preset
  };
}

/**
 * Build the config for switching to `mode`. Non-preset fields are preserved;
 * preset keys take the mode's values, except `custom` which keeps the
 * config's current values.
 */
export function applyMode(config, mode) {
  const keys = presetKeys();
  const preserved = {};
  for (const key in config) {
    if (key !== 'entity' && key !== 'mode' && !keys.has(key)) {
      preserved[key] = config[key];
    }
  }
  let presetValues;
  if (mode === 'custom') {
    presetValues = {};
    for (const key of keys) {
      if (config[key] !== undefined) presetValues[key] = config[key];
    }
  } else {
    presetValues = presetFor(mode);
  }
  return { ...preserved, entity: config.entity, mode, ...presetValues };
}
