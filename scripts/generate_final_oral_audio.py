"""Download bundled Japanese MP3s for the Final Oral teacher questions.

Run this only when the question text changes. The resulting files are committed
under static/audio/final-oral so the deployed site plays local files.
"""

from pathlib import Path
from urllib.parse import urlencode
from urllib.request import Request, urlopen


ROOT = Path(__file__).resolve().parents[1]
OUTPUT = ROOT / "static" / "audio" / "final-oral"

# Keep this in the same order as final-oral.csv.
QUESTIONS = [
    "どうしたんですか。", "あしたしけんがありますが、休んだほうがいいですか。", "それから、くすりを飲んだほうがいいですか。",
    "しゅっしんはどこですか。", "オークランドからサンフランシスコまでどうやって行きますか。", "どのぐらいかかりますか。", "ふゆ休みは、オークランドで何をするつもりですか。", "先生のしゅっしんはどこですか。", "どんなところですか。",
    "さかなを食べますか。にくを食べますか。", "さかなとにくとどちらの方が好きですか。", "先生はさかなとにくとどちらの方が好きですか。", "日本りょうりを食べたことがありますね。日本りょうりの中で何が一ばん好きですか。", "先生は日本りょうりの中で何が一ばん好きですか。",
    "好きな日本りょうりは何ですか。", "それはいつはじめて食べましたか。", "どの国で食べましたか。", "お母さんが作りましたか。", "そのざいりょうは何ですか。", "それを食べて、どうでしたか。", "次に、もう一つ何をしょうかいしましたか。", "そのざいりょうは何ですか。", "それをもう食べましたか。", "それを食べて、どうでしたか。", "クッキングビデオを見て、どう思いましたか。",
    "アルバイトをしたことがありますか。", "じゃあ、どこで、何をしましたか。", "どうでしたか。", "しょうらいどんな仕事をしたいですか。それはどうしてですか。",
]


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
    for number, question in enumerate(QUESTIONS, start=1):
        destination = OUTPUT / f"{number:02}.mp3"
        download(question, destination)
        print(destination.relative_to(ROOT))


if __name__ == "__main__":
    main()
