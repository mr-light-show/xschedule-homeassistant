import { expect } from '@open-wc/testing';
import { FEATURES, supportsFeature } from '../../src/shared/ha-features.js';

describe('shared/ha-features', () => {
  it('uses Home Assistant values (SELECT_SOURCE is 0x800, not VOLUME_STEP 0x400)', () => {
    expect(FEATURES.SELECT_SOURCE).to.equal(0x800);
    expect(FEATURES.PLAY_MEDIA).to.equal(0x200);
  });
  it('supportsFeature checks the bitmask', () => {
    const entity = { attributes: { supported_features: FEATURES.PLAY } };
    expect(supportsFeature(entity, FEATURES.PLAY)).to.equal(true);
    expect(supportsFeature(entity, FEATURES.STOP)).to.equal(false);
  });
  it('supportsFeature is false for missing entity, attributes or features', () => {
    expect(supportsFeature(undefined, FEATURES.PLAY)).to.equal(false);
    expect(supportsFeature({}, FEATURES.PLAY)).to.equal(false);
    expect(supportsFeature({ attributes: {} }, FEATURES.PLAY)).to.equal(false);
  });
});
