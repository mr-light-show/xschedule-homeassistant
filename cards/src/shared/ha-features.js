/**
 * MediaPlayerEntityFeature flags used by the cards.
 *
 * Names and values must match Home Assistant's
 * homeassistant/components/media_player/const.py. This is enforced by
 * tests/test_card_feature_flags.py.
 */
export const FEATURES = {
  PAUSE: 0x1,
  SEEK: 0x2,
  VOLUME_SET: 0x4,
  VOLUME_MUTE: 0x8,
  PREVIOUS_TRACK: 0x10,
  NEXT_TRACK: 0x20,
  TURN_ON: 0x80,
  TURN_OFF: 0x100,
  PLAY_MEDIA: 0x200,
  SELECT_SOURCE: 0x800,
  STOP: 0x1000,
  PLAY: 0x4000,
  BROWSE_MEDIA: 0x20000,
};

/** True if the media_player entity advertises the given feature flag. */
export function supportsFeature(entity, flag) {
  const features = entity?.attributes?.supported_features || 0;
  return (features & flag) !== 0;
}
