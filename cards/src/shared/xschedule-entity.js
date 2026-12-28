/** True if the media_player entity is the xSchedule integration (vs. a generic player). */
export function isXSchedulePlayer(entity) {
  if (!entity?.attributes) return false;
  const attrs = entity.attributes;
  return (
    attrs.integration === 'xschedule' ||
    attrs.playlist_songs !== undefined ||
    attrs.queue !== undefined
  );
}
