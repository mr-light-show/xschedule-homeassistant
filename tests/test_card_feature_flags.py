"""Keep the cards' shared MediaPlayerEntityFeature flags in sync with Home Assistant."""
import re
from pathlib import Path

from homeassistant.components.media_player import MediaPlayerEntityFeature

FEATURES_JS = Path(__file__).parent.parent / "cards" / "src" / "shared" / "ha-features.js"


def _parse_js_features() -> dict[str, int]:
    text = FEATURES_JS.read_text()
    block = re.search(r"export const FEATURES = \{(.*?)\};", text, re.S)
    assert block, "FEATURES object not found in ha-features.js"
    return {
        name: int(value, 16)
        for name, value in re.findall(r"^\s*([A-Z_]+):\s*(0x[0-9a-fA-F]+)", block.group(1), re.M)
    }


def test_js_features_match_home_assistant():
    js = _parse_js_features()
    assert js, "no flags parsed from ha-features.js"
    for name, value in js.items():
        assert hasattr(MediaPlayerEntityFeature, name), f"{name} is not a MediaPlayerEntityFeature"
        assert MediaPlayerEntityFeature[name].value == value, (
            f"{name}: JS has {value:#x}, Home Assistant has {MediaPlayerEntityFeature[name].value:#x}"
        )
