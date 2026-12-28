import { expect } from '@open-wc/testing';
import { MODE_PRESETS, presetFor, presetKeys, resolveConfig, applyMode } from '../../src/shared/mode-presets.js';

describe('shared/mode-presets', () => {
  describe('resolveConfig', () => {
    it('expands the preset for the mode', () => {
      const c = resolveConfig({ entity: 'e', mode: 'dj' });
      expect(c.songsDisplay).to.equal('expanded');
      expect(c.mode).to.equal('dj');
      expect(c.entity).to.equal('e');
    });
    it('lets user config override the preset', () => {
      const c = resolveConfig({ entity: 'e', mode: 'dj', songsDisplay: 'hidden' });
      expect(c.songsDisplay).to.equal('hidden');
    });
    it('defaults to simple when mode is missing', () => {
      const c = resolveConfig({ entity: 'e' });
      expect(c.mode).to.equal('simple');
      expect(c.playlistDisplay).to.equal(MODE_PRESETS.simple.playlistDisplay);
    });
    it('falls back to simple values for an unknown mode', () => {
      const c = resolveConfig({ entity: 'e', mode: 'nope' });
      expect(c.mode).to.equal('nope');
      expect(c.queueDisplay).to.equal(MODE_PRESETS.simple.queueDisplay);
    });
    it('adds no preset keys for custom mode and does not throw', () => {
      const c = resolveConfig({ entity: 'e', mode: 'custom', compactMode: true });
      expect(c.compactMode).to.equal(true);
      expect(c).to.not.have.property('playlistDisplay');
    });
  });

  describe('applyMode', () => {
    it('replaces preset values but keeps entity and non-preset fields', () => {
      const out = applyMode({ entity: 'e', mode: 'simple', title: 'x', songsDisplay: 'hidden' }, 'dj');
      expect(out.title).to.equal('x');
      expect(out.entity).to.equal('e');
      expect(out.mode).to.equal('dj');
      expect(out.songsDisplay).to.equal('expanded');
    });
    it('keeps current preset values when switching to custom', () => {
      const out = applyMode({ entity: 'e', mode: 'dj', compactMode: true, title: 'x' }, 'custom');
      expect(out.mode).to.equal('custom');
      expect(out.compactMode).to.equal(true);
      expect(out.title).to.equal('x');
    });
  });

  describe('presetFor / presetKeys', () => {
    it('presetFor falls back to simple', () => {
      expect(presetFor('nope')).to.equal(MODE_PRESETS.simple);
    });
    it('presetKeys has preset keys only', () => {
      const keys = presetKeys();
      expect(keys.has('playlistDisplay')).to.equal(true);
      expect(keys.has('entity')).to.equal(false);
    });
  });
});
