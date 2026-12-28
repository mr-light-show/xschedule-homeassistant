import { html, fixture, expect } from '@open-wc/testing';
import '../src/xschedule-card-editor.js';
import { createMockHass, createMockCardConfig } from './helpers/mock-hass.js';

describe('XScheduleCardEditor', () => {
  let element;
  let mockHass;

  beforeEach(async () => {
    mockHass = createMockHass();
  });

  describe('Initialization', () => {
    it('renders editor with config', async () => {
      element = await fixture(html`
        <xschedule-card-editor></xschedule-card-editor>
      `);

      const config = createMockCardConfig();
      element.setConfig(config);
      element.hass = mockHass;

      await element.updateComplete;

      expect(element).to.exist;
      expect(element.config.entity).to.equal('media_player.xschedule');
    });

    it('renders without config', async () => {
      element = await fixture(html`
        <xschedule-card-editor></xschedule-card-editor>
      `);

      await element.updateComplete;

      // Should render empty when no config
      expect(element).to.exist;
    });
  });

  describe('Entity Selection', () => {
    it('has entity selection dropdown', async () => {
      element = await fixture(html`
        <xschedule-card-editor></xschedule-card-editor>
      `);

      const config = createMockCardConfig();
      element.setConfig(config);
      element.hass = mockHass;

      await element.updateComplete;

      const entitySelect = element.shadowRoot.querySelector('select#entity');
      expect(entitySelect).to.exist;
    });

    it('stores entity in config', async () => {
      element = await fixture(html`
        <xschedule-card-editor></xschedule-card-editor>
      `);

      const config = createMockCardConfig({ entity: 'media_player.test' });
      element.setConfig(config);
      element.hass = mockHass;

      await element.updateComplete;

      expect(element.config.entity).to.equal('media_player.test');
    });
  });

  describe('Mode Selection', () => {
    it('has mode selector', async () => {
      element = await fixture(html`
        <xschedule-card-editor></xschedule-card-editor>
      `);

      const config = createMockCardConfig();
      element.setConfig(config);
      element.hass = mockHass;

      await element.updateComplete;

      const modeSelect = element.shadowRoot.querySelector('select#mode');
      expect(modeSelect).to.exist;
    });

    it('shows selected mode', async () => {
      element = await fixture(html`
        <xschedule-card-editor></xschedule-card-editor>
      `);

      const config = createMockCardConfig({ mode: 'custom' });
      element.setConfig(config);
      element.hass = mockHass;

      await element.updateComplete;

      expect(element.config.mode).to.equal('custom');
    });

    it('leaves config unset and renders nothing when given no config', async () => {
      element = await fixture(html`
        <xschedule-card-editor></xschedule-card-editor>
      `);
      element.hass = mockHass;

      element.setConfig(undefined);
      await element.updateComplete;

      expect(element.config).to.equal(undefined);
      expect(element.shadowRoot.children.length).to.equal(0);
    });

    it('merges simple mode preset values', async () => {
      element = await fixture(html`
        <xschedule-card-editor></xschedule-card-editor>
      `);

      // Only pass entity and mode - presets should be merged
      const config = { entity: 'media_player.xschedule', mode: 'simple' };
      element.setConfig(config);
      element.hass = mockHass;

      await element.updateComplete;

      expect(element.config.mode).to.equal('simple');
      expect(element.config.playlistDisplay).to.equal('collapsed');
      expect(element.config.songsDisplay).to.equal('hidden');
      expect(element.config.queueDisplay).to.equal('hidden');
      expect(element.config.showSongActions).to.equal(false);
    });

    it('merges dj mode preset values', async () => {
      element = await fixture(html`
        <xschedule-card-editor></xschedule-card-editor>
      `);

      const config = { entity: 'media_player.xschedule', mode: 'dj' };
      element.setConfig(config);
      element.hass = mockHass;

      await element.updateComplete;

      expect(element.config.mode).to.equal('dj');
      expect(element.config.playlistDisplay).to.equal('expanded');
      expect(element.config.songsDisplay).to.equal('expanded');
      expect(element.config.queueDisplay).to.equal('expanded');
      expect(element.config.showSongActions).to.equal(true);
    });

    it('merges jukebox mode preset values', async () => {
      element = await fixture(html`
        <xschedule-card-editor></xschedule-card-editor>
      `);

      const config = { entity: 'media_player.xschedule', mode: 'jukebox' };
      element.setConfig(config);
      element.hass = mockHass;

      await element.updateComplete;

      expect(element.config.mode).to.equal('jukebox');
      expect(element.config.playlistDisplay).to.equal('collapsed');
      expect(element.config.songsDisplay).to.equal('expanded');
      expect(element.config.queueDisplay).to.equal('expanded');
      expect(element.config.showSongActions).to.equal(true);
    });

    it('merges minimal mode preset values', async () => {
      element = await fixture(html`
        <xschedule-card-editor></xschedule-card-editor>
      `);

      const config = { entity: 'media_player.xschedule', mode: 'minimal' };
      element.setConfig(config);
      element.hass = mockHass;

      await element.updateComplete;

      expect(element.config.mode).to.equal('minimal');
      expect(element.config.playlistDisplay).to.equal('hidden');
      expect(element.config.songsDisplay).to.equal('hidden');
      expect(element.config.queueDisplay).to.equal('hidden');
      expect(element.config.showSongActions).to.equal(false);
    });

    it('allows user config to override preset values', async () => {
      element = await fixture(html`
        <xschedule-card-editor></xschedule-card-editor>
      `);

      // User config should override preset
      const config = {
        entity: 'media_player.xschedule',
        mode: 'simple',
        playlistDisplay: 'expanded', // Override preset
      };
      element.setConfig(config);
      element.hass = mockHass;

      await element.updateComplete;

      expect(element.config.mode).to.equal('simple');
      expect(element.config.playlistDisplay).to.equal('expanded'); // User override
      expect(element.config.songsDisplay).to.equal('hidden'); // From preset
    });

    it('replaces preset-related settings when mode changes', async () => {
      element = await fixture(html`
        <xschedule-card-editor></xschedule-card-editor>
      `);

      // Start with minimal mode
      const config1 = {
        type: 'custom:xschedule-card', // Include type property
        entity: 'media_player.xschedule',
        mode: 'minimal',
        maxVisibleSongs: 20, // Advanced setting
        confirmDisruptive: false, // Advanced setting
      };
      element.setConfig(config1);
      element.hass = mockHass;
      await element.updateComplete;

      expect(element.config.mode).to.equal('minimal');
      expect(element.config.playlistDisplay).to.equal('hidden');
      expect(element.config.maxVisibleSongs).to.equal(20);
      expect(element.config.confirmDisruptive).to.equal(false);
      expect(element.config.type).to.equal('custom:xschedule-card');

      // Simulate mode change to jukebox
      const modeSelect = element.shadowRoot.querySelector('select#mode');
      modeSelect.value = 'jukebox';
      modeSelect.dispatchEvent(new Event('change', { bubbles: true }));
      await element.updateComplete;

      // Preset-related settings should be replaced with jukebox preset
      expect(element.config.mode).to.equal('jukebox');
      expect(element.config.playlistDisplay).to.equal('collapsed'); // From jukebox preset
      expect(element.config.songsDisplay).to.equal('expanded'); // From jukebox preset
      expect(element.config.queueDisplay).to.equal('expanded'); // From jukebox preset
      
      // Advanced settings should be preserved
      expect(element.config.maxVisibleSongs).to.equal(20);
      expect(element.config.confirmDisruptive).to.equal(false);
      
      // Type property should be preserved
      expect(element.config.type).to.equal('custom:xschedule-card');
    });

    it('preserves current preset values when switching to custom mode', async () => {
      element = await fixture(html`
        <xschedule-card-editor></xschedule-card-editor>
      `);

      // Start with jukebox mode (has expanded songs and queue)
      const config1 = {
        type: 'custom:xschedule-card',
        entity: 'media_player.xschedule',
        mode: 'jukebox',
        maxVisibleSongs: 25, // Advanced setting
        confirmDisruptive: false, // Advanced setting
      };
      element.setConfig(config1);
      element.hass = mockHass;
      await element.updateComplete;

      // Verify jukebox preset values are applied
      expect(element.config.mode).to.equal('jukebox');
      expect(element.config.playlistDisplay).to.equal('collapsed'); // From jukebox preset
      expect(element.config.songsDisplay).to.equal('expanded'); // From jukebox preset
      expect(element.config.queueDisplay).to.equal('expanded'); // From jukebox preset
      expect(element.config.showSongActions).to.equal(true); // From jukebox preset
      expect(element.config.showPlaybackControls).to.equal(true); // From jukebox preset

      // Simulate mode change to custom
      const modeSelect = element.shadowRoot.querySelector('select#mode');
      modeSelect.value = 'custom';
      modeSelect.dispatchEvent(new Event('change', { bubbles: true }));
      await element.updateComplete;

      // Mode should be custom
      expect(element.config.mode).to.equal('custom');
      
      // All jukebox preset values should be preserved
      expect(element.config.playlistDisplay).to.equal('collapsed'); // Preserved from jukebox
      expect(element.config.songsDisplay).to.equal('expanded'); // Preserved from jukebox
      expect(element.config.queueDisplay).to.equal('expanded'); // Preserved from jukebox
      expect(element.config.showSongActions).to.equal(true); // Preserved from jukebox
      expect(element.config.showPlaybackControls).to.equal(true); // Preserved from jukebox
      
      // Advanced settings should be preserved
      expect(element.config.maxVisibleSongs).to.equal(25);
      expect(element.config.confirmDisruptive).to.equal(false);
      
      // Type property should be preserved
      expect(element.config.type).to.equal('custom:xschedule-card');
    });

    it('preserves advanced settings when resetting to defaults', async () => {
      element = await fixture(html`
        <xschedule-card-editor></xschedule-card-editor>
      `);

      // Set up config with advanced settings
      const config = {
        type: 'custom:xschedule-card', // Include type property
        entity: 'media_player.xschedule',
        mode: 'dj',
        maxVisibleSongs: 15,
        confirmDisruptive: true,
        showTooltips: false,
      };
      element.setConfig(config);
      element.hass = mockHass;
      await element.updateComplete;

      // Mock confirm to return true
      const originalConfirm = window.confirm;
      window.confirm = () => true;

      try {
        // Reset to defaults
        element._resetToDefaults();
        await element.updateComplete;

        // Should reset to simple mode preset
        expect(element.config.mode).to.equal('simple');
        expect(element.config.playlistDisplay).to.equal('collapsed'); // From simple preset
        
        // Advanced settings should be preserved
        expect(element.config.maxVisibleSongs).to.equal(15);
        expect(element.config.confirmDisruptive).to.equal(true);
        expect(element.config.showTooltips).to.equal(false);
        
        // Type property should be preserved
        expect(element.config.type).to.equal('custom:xschedule-card');
      } finally {
        // Restore original confirm
        window.confirm = originalConfirm;
      }
    });
  });

  describe('Display Mode Configuration', () => {
    it('has playlist display config', async () => {
      element = await fixture(html`
        <xschedule-card-editor></xschedule-card-editor>
      `);

      const config = createMockCardConfig({
        mode: 'custom',
        playlistDisplay: 'expanded',
      });
      element.setConfig(config);
      element.hass = mockHass;

      await element.updateComplete;

      expect(element.config.playlistDisplay).to.equal('expanded');
    });

    it('has songs display config', async () => {
      element = await fixture(html`
        <xschedule-card-editor></xschedule-card-editor>
      `);

      const config = createMockCardConfig({
        mode: 'custom',
        songsDisplay: 'collapsed',
      });
      element.setConfig(config);
      element.hass = mockHass;

      await element.updateComplete;

      expect(element.config.songsDisplay).to.equal('collapsed');
    });

    it('has queue display config', async () => {
      element = await fixture(html`
        <xschedule-card-editor></xschedule-card-editor>
      `);

      const config = createMockCardConfig({
        mode: 'custom',
        queueDisplay: 'hidden',
      });
      element.setConfig(config);
      element.hass = mockHass;

      await element.updateComplete;

      expect(element.config.queueDisplay).to.equal('hidden');
    });
  });

  describe('Custom Mode Options', () => {
    it('supports custom mode', async () => {
      element = await fixture(html`
        <xschedule-card-editor></xschedule-card-editor>
      `);

      const config = createMockCardConfig({ mode: 'custom' });
      element.setConfig(config);
      element.hass = mockHass;

      await element.updateComplete;

      expect(element.config.mode).to.equal('custom');
    });

    it('supports simple mode', async () => {
      element = await fixture(html`
        <xschedule-card-editor></xschedule-card-editor>
      `);

      const config = createMockCardConfig({ mode: 'simple' });
      element.setConfig(config);
      element.hass = mockHass;

      await element.updateComplete;

      expect(element.config.mode).to.equal('simple');
    });
  });

  describe('Boolean Options', () => {
    it('stores boolean config values', async () => {
      element = await fixture(html`
        <xschedule-card-editor></xschedule-card-editor>
      `);

      const config = createMockCardConfig({
        mode: 'custom',
        hidePlaylistName: true,
      });
      element.setConfig(config);
      element.hass = mockHass;

      await element.updateComplete;

      expect(element.config.hidePlaylistName).to.be.true;
    });

    it('supports progress bar config', async () => {
      element = await fixture(html`
        <xschedule-card-editor></xschedule-card-editor>
      `);

      const config = createMockCardConfig({
        showProgressBar: false,
      });
      element.setConfig(config);
      element.hass = mockHass;

      await element.updateComplete;

      expect(element.config.showProgressBar).to.be.false;
    });
  });

  describe('Config Updates', () => {
    it('maintains config state', async () => {
      element = await fixture(html`
        <xschedule-card-editor></xschedule-card-editor>
      `);

      const config = createMockCardConfig();
      element.setConfig(config);
      element.hass = mockHass;

      await element.updateComplete;

      expect(element.config).to.exist;
      expect(element.config.entity).to.equal('media_player.xschedule');
    });

    it('can update config', async () => {
      element = await fixture(html`
        <xschedule-card-editor></xschedule-card-editor>
      `);

      const config1 = createMockCardConfig({ name: 'Name 1' });
      element.setConfig(config1);
      element.hass = mockHass;

      await element.updateComplete;

      expect(element.config.name).to.equal('Name 1');

      const config2 = createMockCardConfig({ name: 'Name 2' });
      element.setConfig(config2);

      await element.updateComplete;

      expect(element.config.name).to.equal('Name 2');
    });
  });

  describe('Tab Navigation', () => {
    it('initializes with default tab', async () => {
      element = await fixture(html`
        <xschedule-card-editor></xschedule-card-editor>
      `);

      expect(element._currentTab).to.equal('general');
    });

    it('can track current tab', async () => {
      element = await fixture(html`
        <xschedule-card-editor></xschedule-card-editor>
      `);

      element._currentTab = 'display';

      await element.updateComplete;

      expect(element._currentTab).to.equal('display');
    });
  });
});
