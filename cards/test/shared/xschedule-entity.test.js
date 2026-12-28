import { expect } from '@open-wc/testing';
import { isXSchedulePlayer } from '../../src/shared/xschedule-entity.js';

describe('shared/xschedule-entity', () => {
  it('detects by integration attribute', () => {
    expect(isXSchedulePlayer({ attributes: { integration: 'xschedule' } })).to.equal(true);
  });
  it('detects by playlist_songs or queue attribute', () => {
    expect(isXSchedulePlayer({ attributes: { playlist_songs: [] } })).to.equal(true);
    expect(isXSchedulePlayer({ attributes: { queue: [] } })).to.equal(true);
  });
  it('is false for generic players', () => {
    expect(isXSchedulePlayer({ attributes: { integration: 'other' } })).to.equal(false);
  });
  it('is false (no throw) for missing entity', () => {
    expect(isXSchedulePlayer(undefined)).to.equal(false);
    expect(isXSchedulePlayer(null)).to.equal(false);
  });
});
