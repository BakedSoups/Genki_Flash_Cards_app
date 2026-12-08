"""Download bundled Japanese MP3s for the Final Oral teacher questions.

Run this only when the question text changes. The resulting files are committed
under static/audio/final-oral so the deployed site plays local files.
"""

from pathlib import Path
import re
from urllib.parse import urlencode
from urllib.request import Request, urlopen

import sys


ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT))
from app import load_cards

OUTPUT = ROOT / "static" / "audio" / "final-oral"

def questions_in_card_order() -> list[str]:
    """Read the same prompt mapping that the browser uses for each response."""
    source = (ROOT / "static" / "app.js").read_text(encoding="utf-8")
    match = re.search(r"const finalOralQuestions = \{(.*?)\n\};", source, re.DOTALL)
    if not match:
        raise RuntimeError("Could not find finalOralQuestions in static/app.js")
    prompts = dict(re.findall(r'^  "([^"]+)": "([^"]+)",$', match.group(1), re.MULTILINE))
    cards = load_cards("final-oral.csv")
    missing = [card["romaji"] for card in cards if card["romaji"] not in prompts]
    if missing:
        raise RuntimeError(f"Missing Final Oral prompts: {missing}")
    return [prompts[card["romaji"]] for card in cards]


def download(text: str, destination: Path) -> None:
    query = urlencode({"ie": "UTF-8", "client": "tw-ob", "tl": "ja", "q": text})
    request = Request(
        f"https://translate.google.com/translate_tts?{query}",
        headers={"User-Agent": "Mozilla/5.0"},
    )
    with urlopen(request, timeout=30) as response:
        destination.write_bytes(response.read())


def main() -> None:
    OUTPUT.mkdir(parents=True, exist_ok=True)
    for number, question in enumerate(questions_in_card_order(), start=1):
        destination = OUTPUT / f"{number:02}.mp3"
        download(question, destination)
        print(destination.relative_to(ROOT))


if __name__ == "__main__":
    main()
