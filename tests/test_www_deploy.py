"""The card lazy-loads its editor, so the editor file must be deployed to /local."""
from pathlib import Path

from custom_components.xschedule import _copy_cards_to_www


async def test_editor_is_copied_to_www(hass):
    await _copy_cards_to_www(hass)

    www = Path(hass.config.path("www"))
    for name in (
        "xschedule-card.js",
        "xschedule-card-editor.js",
        "xschedule-playlist-browser.js",
    ):
        assert (www / name).exists(), f"{name} was not copied to www"
