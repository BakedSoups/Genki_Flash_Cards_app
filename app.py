#!/usr/bin/env python3
"""Small, dependency-free Japanese flashcard web app."""

from __future__ import annotations

import argparse
import csv
from datetime import datetime, timezone
import json
import re
import threading
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import unquote, urlparse


ROOT = Path(__file__).resolve().parent
LESSON_PATTERN = re.compile(r"lesson(\d+)(?:-(\d+))?\.csv", re.IGNORECASE)
SPECIAL_LESSONS = {"final-oral.csv": "Final Oral Review", "lesson12-2.json": "Lesson 12-02 Vocabulary", "lesson12.json": "Lesson 12 Vocabulary", "lesson9-10-quiz-vocab.json": "Lesson 9–10 Grammar Quiz Vocabulary Test", "lesson9-10-grammar.json": "Lesson 9–10 Grammar Quiz", "midterm-oral.csv": "Midterm Oral Test", "midterm-vocabulary.json": "Midterm Vocabulary (Lessons 1–5)", "midterm-directions.csv": "Midterm Lesson 1 — Directions", "lesson8-skills.csv": "Lesson 8 Review — Lesson 4", "lesson8-clothing.csv": "Lesson 8 Review — Lesson 5", "lesson8-routine.csv": "Lesson 8 Review — Lesson 3", "lesson8-review.json": "Lesson 8 Review (Lessons 1–5)", "lesson8-letter.csv": "Lesson 8 Review — Lesson 2", "midterm-part2.csv": "Midterm Review Part 2 (Lessons 1–5)", "lesson7-kanji.csv": "Lesson 7 Kanji", "lesson9-kanji.csv": "Lesson 9 Kanji", "lesson9-kanji-vocabulary.csv": "Lesson 9 Kanji Vocabulary", "lesson9.json": "Lesson 9 Vocabulary", "lesson10-kanji-vocabulary.csv": "Lesson 10 Kanji Vocabulary", "lesson10.json": "Lesson 10 Vocabulary", "lesson11-kanji-vocabulary.csv": "Lesson 11 Kanji Vocabulary", "lesson11.json": "Lesson 11 Vocabulary", "lesson11-2.json": "Lesson 11-2 Vocabulary", "lesson11-katakana.json": "Lesson 11 Katakana (English only)", "lesson10-2.json": "Lesson 10-2 Vocabulary", "lesson9-2.json": "Lesson 9-2 Vocabulary", "lesson9-katakana.json": "Lesson 9 Katakana", "lesson8-1-katakana.csv": "Lesson 8-1 Katakana", "lesson7-sentences.csv": "Lesson 7 Sentences", "lesson8-sentences.csv": "Lesson 8 Sentences", "learn-kanji.csv": "Learn Kanji", "learn-katakana.csv": "Learn Katakana"}
SPECIAL_LESSONS["writing-final.csv"] = "Writing Final Review (Parts 2, 4–6)"
SPECIAL_LESSONS["writing-final-building-blocks.json"] = "Writing Final — Building Blocks & Transitions"
SPECIAL_LESSONS["writing-final-kanji.json"] = "Writing Final — Kanji by Section"
SPECIAL_LESSONS["writing-final-katakana.json"] = "Writing Final — Katakana by Section"
HISTORY_FILE = ROOT / "history.json"
HISTORY_LOCK = threading.Lock()


def available_lessons() -> list[dict[str, object]]:
    """Return all quizzes in natural lesson order, then reviews and practice."""
    lessons: list[tuple[tuple[int, int], dict[str, object]]] = []
    for path in ROOT.iterdir():
        match = LESSON_PATTERN.fullmatch(path.name)
        if match and path.is_file():
            major = int(match.group(1))
            minor = int(match.group(2)) if match.group(2) is not None else None
            number = f"{major}-{minor}" if minor is not None else str(major)
            name = f"Lesson {number} Kanji" if path.name in {"lesson5.csv", "lesson6.csv"} else f"Lesson {number}"
            lessons.append(
                (
                    (major, minor if minor is not None else -1),
                    {"number": number, "name": name, "file": path.name},
                )
            )
    result = [lesson for _, lesson in sorted(lessons, key=lambda item: item[0])]
    result = [
        {"number": filename.removeprefix("learn-").removesuffix(".csv"), "name": name, "file": filename}
        for filename, name in SPECIAL_LESSONS.items() if (ROOT / filename).is_file()
    ] + result
    def sort_key(lesson: dict[str, object]) -> tuple:
        filename = str(lesson["file"])
        match = re.match(r"lesson(\d+)(?:-(\d+))?", filename, re.IGNORECASE)
        if match:
            return (0, int(match.group(1)), int(match.group(2) or 0),
                    str(lesson["name"]).casefold(), filename)
        return (1 if filename.startswith("midterm-") else 2, 0, 0,
                str(lesson["name"]).casefold(), filename)

    return sorted(result, key=sort_key)


def load_cards(filename: str) -> list[dict[str, str]]:
    """Load a validated lesson filename as romaji/meaning card pairs."""
    if filename not in SPECIAL_LESSONS and not LESSON_PATTERN.fullmatch(filename):
        raise ValueError("Invalid lesson filename")

    if filename == "midterm-part2.csv":
        return load_cards("lesson8-review.json")

    path = ROOT / filename
    if not path.is_file():
        raise FileNotFoundError(filename)

    if path.suffix == ".json":
        entries = json.loads(path.read_text(encoding="utf-8"))
        if filename == "lesson9-10-grammar.json":
            return entries
        if filename == "lesson8-review.json":
            return [dict(card, group=lesson["name"])
                    for lesson in entries["lessons"] for card in load_cards(lesson["file"])]
        if filename == "midterm-vocabulary.json":
            return [dict(entry, meaning=entry["english"], kind="midterm-vocabulary",
                         id=f"{entry['romaji']}:{entry['english']}") for entry in entries]
        return [
            {"romaji": entry["romaji"], "meaning": entry["english"],
             "kana": entry["kana"], "spelling": entry["japanese"],
             "topic": entry.get("topic", ""),
             "breakdown": entry.get("breakdown", []),
             "romaji_answers": entry.get("romaji_answers", []), "kana_answers": entry.get("kana_answers", []),
             "kind": entry.get("kind") or ("katakana" if all("ァ" <= c <= "ヺ" or c == "ー" for c in entry["japanese"]) else "vocabulary")}
            for entry in entries
        ]

    cards = []
    with path.open(encoding="utf-8-sig", newline="") as csv_file:
        for row_number, row in enumerate(csv.reader(csv_file), start=1):
            if not row or all(not cell.strip() for cell in row):
                continue
            if len(row) < 2:
                raise ValueError(f"{filename}, row {row_number}: expected two columns")
            romaji, meaning = row[0].strip(), row[1].strip()
            kana = row[2].strip() if len(row) >= 3 else ""
            if romaji and meaning:
                card = {"romaji": romaji, "meaning": meaning, "kana": kana}
                if len(row) >= 4 and row[3].strip().lower() in {"kanji", "kanji-word", "katakana", "sentence", "reading-word"}:
                    card["kind"] = row[3].strip().lower()
                if card.get("kind") == "sentence" and len(row) >= 5:
                    card["original"] = row[4].strip()
                if card.get("kind") == "sentence" and len(row) >= 6:
                    card["kana_tokens"] = row[5].split("|")
                if card.get("kind") == "sentence" and len(row) >= 8:
                    card["token_meanings"] = row[6].split("|")
                    card["grammar_note"] = row[7].strip()
                if card.get("kind") == "sentence" and len(row) >= 9 and row[8].strip():
                    card["verbs"] = json.loads(row[8])
                if card.get("kind") == "sentence" and len(row) >= 10:
                    card["prompt"] = row[9].strip()
                if card.get("kind") == "sentence" and len(row) >= 11:
                    card["topic"] = row[10].strip()
                if card.get("kind") == "reading-word" and len(row) >= 5:
                    card["spelling"] = row[4].strip()
                cards.append(card)
    if filename == "midterm-directions.csv":
        full = {
            "romaji": "Massugu itte, futatsume no kado o hidari ni magatte kudasai. Honya wa michi no hidarigawa ni arimasu yo.",
            "meaning": "Go straight, turn left at the second corner. The bookstore is on the left side of the street.",
            "kana": "まっすぐ行って、二つ目の角を左に曲がってください。本屋は道の左側にありますよ。",
            "kind": "sentence",
            "original": "すみません、本屋はどこですか？\nSumimasen, honya wa doko desu ka?",
            "prompt": "Excuse me, where is the bookstore? Give the whole answer.",
            "kana_tokens": [token for card in cards for token in card["kana_tokens"]],
            "token_meanings": [token for card in cards for token in card["token_meanings"]],
            "grammar_note": "Put all three parts together: go straight, turn left at the second corner, then explain where the bookstore is.",
            "requires": [card["romaji"] for card in cards],
        }
        for card in cards:
            card["answer_segment"] = True
        cards.append(full)

    guide_path = ROOT / "sentence-guides.json"
    if guide_path.is_file():
        guides = json.loads(guide_path.read_text(encoding="utf-8"))
        for card in cards:
            if card["romaji"] in guides:
                card["guide"] = guides[card["romaji"]]
    return cards


def load_history() -> list[dict[str, object]]:
    if not HISTORY_FILE.exists():
        return []
    try:
        value = json.loads(HISTORY_FILE.read_text(encoding="utf-8"))
        return value if isinstance(value, list) else []
    except (json.JSONDecodeError, OSError):
        return []


def save_history_entry(value: object) -> dict[str, object]:
    if not isinstance(value, dict):
        raise ValueError("History entry must be an object")
    lesson = value.get("lesson")
    if not isinstance(lesson, str) or (lesson not in SPECIAL_LESSONS and not LESSON_PATTERN.fullmatch(lesson)):
        raise ValueError("Invalid lesson")

    groups = value.get("groups", [])
    if not isinstance(groups, list) or any(not isinstance(group, str) for group in groups):
        raise ValueError("Review groups must be a list of strings")
    topics = value.get("topics", [])
    if not isinstance(topics, list) or any(not isinstance(topic, str) for topic in topics):
        raise ValueError("Review topics must be a list of strings")
    entry = {
        "topics": [topic[:100] for topic in topics[:8]],
        "groups": [group[:100] for group in groups[:5]],
        "timestamp": datetime.now(timezone.utc).isoformat(),
        "lesson": lesson,
        "mode": str(value.get("mode", ""))[:30],
        "direction": str(value.get("direction", ""))[:30],
        "word_set": str(value.get("word_set", "all"))[:30],
        "loops": max(1, min(20, int(value.get("loops", 1)))),
        "correct": max(0, int(value.get("correct", 0))),
        "attempts": max(0, int(value.get("attempts", 0))),
        "words": value.get("words", []),
    }
    if not isinstance(entry["words"], list):
        raise ValueError("Words must be a list")

    with HISTORY_LOCK:
        history = load_history()
        history.append(entry)
        HISTORY_FILE.write_text(
            json.dumps(history[-1000:], ensure_ascii=False, indent=2) + "\n",
            encoding="utf-8",
        )
    return entry


class FlashcardHandler(SimpleHTTPRequestHandler):
    def __init__(self, *args: object, **kwargs: object) -> None:
        # Serve the project files even when app.py is started from another folder.
        super().__init__(*args, directory=str(ROOT), **kwargs)

    def do_GET(self) -> None:
        path = unquote(urlparse(self.path).path)
        try:
            if path == "/api/lessons":
                self.send_json(available_lessons())
                return
            if path == "/api/history":
                self.send_json(load_history())
                return
            if path.startswith("/api/lessons/"):
                filename = path.removeprefix("/api/lessons/")
                self.send_json(load_cards(filename))
                return
        except FileNotFoundError:
            self.send_json({"error": "Lesson not found"}, status=404)
            return
        except ValueError as error:
            self.send_json({"error": str(error)}, status=400)
            return

        if path == "/":
            self.path = "/static/index.html"
        super().do_GET()

    def do_POST(self) -> None:
        path = unquote(urlparse(self.path).path)
        if path != "/api/history":
            self.send_json({"error": "Not found"}, status=404)
            return
        try:
            length = int(self.headers.get("Content-Length", "0"))
            if length <= 0 or length > 250_000:
                raise ValueError("Invalid request size")
            value = json.loads(self.rfile.read(length))
            self.send_json(save_history_entry(value), status=201)
        except (ValueError, TypeError, json.JSONDecodeError) as error:
            self.send_json({"error": str(error)}, status=400)

    def send_json(self, value: object, status: int = 200) -> None:
        body = json.dumps(value, ensure_ascii=False).encode("utf-8")
        self.send_response(status)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        self.wfile.write(body)


def main() -> None:
    parser = argparse.ArgumentParser(description="Run the flashcard website")
    parser.add_argument("--host", default="127.0.0.1")
    parser.add_argument("--port", type=int, default=8001)
    args = parser.parse_args()

    server = ThreadingHTTPServer((args.host, args.port), FlashcardHandler)
    print(f"Flashcards available at http://{args.host}:{args.port}")
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        print("\nStopping server")
    finally:
        server.server_close()


if __name__ == "__main__":
    main()
