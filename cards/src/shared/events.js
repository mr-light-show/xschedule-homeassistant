/** Notify Home Assistant's card editor host that the card config changed. */
export function fireConfigChanged(element, config) {
  element.dispatchEvent(
    new CustomEvent('config-changed', {
      detail: { config },
      bubbles: true,
      composed: true,
    })
  );
}
