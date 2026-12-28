/**
 * Fetch a playlist's songs via the standard media_player/browse_media
 * WebSocket call, mapped to `{name, duration}` (duration in ms).
 * Errors propagate; callers decide how to handle them.
 */
export async function fetchBrowseSongs(hass, entityId, playlist) {
  const result = await hass.callWS({
    type: 'media_player/browse_media',
    entity_id: entityId,
    media_content_type: 'playlist',
    media_content_id: playlist,
  });
  return (
    result.children?.map((child) => ({
      name: child.title,
      duration: child.duration ? Math.round(child.duration * 1000) : 0,
    })) || []
  );
}
