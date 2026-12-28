import { expect } from '@open-wc/testing';
import { stub } from 'sinon';
import { fetchBrowseSongs } from '../../src/shared/browse-songs.js';

describe('shared/browse-songs', () => {
  it('calls browse_media for the playlist and maps children', async () => {
    const callWS = stub().resolves({
      children: [{ title: 'A', duration: 12.5 }, { title: 'B' }],
    });
    const songs = await fetchBrowseSongs({ callWS }, 'media_player.x', 'Show');
    expect(callWS.firstCall.args[0]).to.deep.equal({
      type: 'media_player/browse_media',
      entity_id: 'media_player.x',
      media_content_type: 'playlist',
      media_content_id: 'Show',
    });
    expect(songs).to.deep.equal([{ name: 'A', duration: 12500 }, { name: 'B', duration: 0 }]);
  });
  it('returns [] when children is missing', async () => {
    const callWS = stub().resolves({});
    expect(await fetchBrowseSongs({ callWS }, 'e', 'p')).to.deep.equal([]);
  });
  it('propagates errors to the caller', async () => {
    const callWS = stub().rejects(new Error('boom'));
    let err;
    try { await fetchBrowseSongs({ callWS }, 'e', 'p'); } catch (e) { err = e; }
    expect(err.message).to.equal('boom');
  });
});
