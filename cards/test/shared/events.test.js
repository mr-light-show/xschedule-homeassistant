import { expect } from '@open-wc/testing';
import { fireConfigChanged } from '../../src/shared/events.js';

describe('shared/events', () => {
  it('dispatches a bubbling, composed config-changed event with the config', () => {
    const el = document.createElement('div');
    const events = [];
    el.addEventListener('config-changed', (e) => events.push(e));
    const config = { entity: 'media_player.x' };
    fireConfigChanged(el, config);
    expect(events).to.have.length(1);
    expect(events[0].detail.config).to.equal(config);
    expect(events[0].bubbles).to.equal(true);
    expect(events[0].composed).to.equal(true);
  });
});
