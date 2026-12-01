# Kotoba Cards

A lightweight Japanese flashcard web app powered by Python.

## Features

- **Lesson 10 Kanji Vocabulary** includes 24 Lesson 10 words that use kanji.
  Its individual-kanji mode focuses on the 14 most recently learned characters.

- **Lesson 11 Kanji Vocabulary** practices 11 supplied words in kanji, with
  hiragana readings and English meanings. Its individual-kanji mode follows
  the 16 characters and highlighted readings from the Lesson 11 kanji pages.

- **Lesson 12-02 Vocabulary** adds 23 words and expressions from page 275,
  using keyboard-friendly romaji with doubled vowels.

- **Lesson 12 Vocabulary** contains 30 words from the supplied lesson quiz CSV.
  Quizzes are sorted by lesson number, followed by midterm reviews and character practice.

- **Lesson 8 Review** lets you select Lesson 1 (three bookstore-direction segments), Lesson 2 (an 18-card
  family letter), Lesson 3 (an 11-card daily routine), Lesson 4 (likes and skills), Lesson 5 (clothing and appearance, kana only),
  or all 43 cards mixed together.
  Use the Lesson 1–5 checkboxes to mix any subset. Choices are remembered, and
  cards, results, and saved runs retain their lesson labels. The sentence guide explains all 43 cards
  with dictionary forms, particles, past-tense changes, and word substitutions.

- **Midterm Review Part 2** practices answering the bookstore directions question
  in romaji, with Japanese, English, and verb explanations after checking.

- Choose **Write kanji (drawing pad)** in a single-kanji lesson to draw with a
  finger, stylus, or mouse. Compare your drawing with the correct kanji beside it,
  then choose **Got it** or **Needs practice**. Scores use your own assessment.

- **Lesson 7 Kanji** contains 13 kanji with separate reading boxes, matching
  Lessons 5 and 6. Use plain romaji (`kyou`, `tou`, `kou`); multiple readings
  can be entered in either order.

- **Lesson 9-2 Vocabulary** adds 30 verbs, expressions, and counters from one to ten.

- **Lesson 9 Vocabulary** contains the 26 supplied JSON words. **Lesson 9 Katakana**
  contains seven words with katakana and English shown; answer in romaji.
  Choose **Show katakana → Katakana only** to read katakana without English,
  or **English only** for English prompts, with katakana revealed
  after checking. This preference is saved in your browser. Long
  vowels accept macrons or expanded spellings, such as `mēru` / `meeru`.

- Practice **Lesson 7 Sentences** with token scores, colored Japanese feedback,
  English explanations, verb dictionary forms and conjugation breakdowns, progressive hints, and immediate retries with hints enabled.
- Practice **Lesson 8 Sentences** with 21 cards from the grammar review sheet:
  informal questions and negative answers, thoughts, negative requests, reported
  speech, and personal answers about drawing, sports, the gym, and driving.
- Study **Lesson 8-1** vocabulary or its **Lesson 8-1 Katakana** subset.
  Katakana words reveal their katakana spelling after checking an answer.
- Study **Lesson 8-2** for 28 more vocabulary entries, with romaji, English,
  and hiragana readings.
- Study Hiragana → English, Hiragana → Romaji, English → Romaji, or English → Hiragana.
- Select **Learn Katakana** for the 46 basic katakana characters, answered in romaji.
- Select **Learn Kanji** for a separate lesson of 14 single kanji characters.
  Guess any listed reading in romaji using one answer field.
- Select **Lesson 5 Kanji** for 14 kanji, from 山 (mountain) to 飲 (to drink).
  It defaults to separate reading boxes, like Lesson 4. Enter `ta` and `da`
  in separate boxes for 田, in either order.
- Select **Lesson 6 Kanji** for 15 kanji, from 東 (east) to 国 (country),
  with the same question directions and separate reading boxes as Lesson 5.
- Choose **Kanji → Romaji (all readings)** to enter all listed readings in separate boxes
  or the full reading of a kanji word. Select Lesson 4 or Lesson 4-2 to try it.
- Practice kanji-to-romaji readings in any order with up to three separate
  answer fields.
- Practice kanji meanings in English; cards with multiple listed meanings
  accept any one of them.
- Choose removal, fixed-loop, or introduction mode.
- Choose **Most wrong cards (top 10)** in **Study mode** to practice the
  selected lesson’s most frequently missed cards with removal after correct answers.
- Practice every word or focus on your most-missed words.
- Choose **Cards I got wrong** under **Word set** to review every card you
  answered incorrectly in completed runs of the selected lesson.
- Set 1–5 loops, shuffle cards, and enable progressive hints.
- Review each word's right/wrong ratio, accuracy, and recent runs in study history.
- Refresh to return to the home screen with your dropdown selections preserved.
  The browser remembers question direction per lesson; active card progress resets.

Press `Enter` to check an answer or continue. Press `Ctrl+H` for a hint when
hints are enabled. In kanji practice, use the arrow keys to move between
reading fields. With hints enabled, press `Enter` after an incorrect kanji
answer to see the next card in the deck, then retry the missed kanji, just like
other vocabulary cards. If only one card remains, it repeats immediately.
With hints off, it returns later.

## Screenshots

| Practice and feedback | Study history |
| --- | --- |
| ![Correct answer feedback](docs/images/study-correct.png) | ![Study history and most-missed words](docs/images/study-history.png) |

![Incorrect answer feedback](docs/images/study-feedback.png)

## Run

```bash
python app.py
```

Open <http://127.0.0.1:8001>.

## Add lessons

Create files such as `lesson8.csv` beside `app.py` using this format:

```csv
inu,dog,いぬ
neko,cat,ねこ
```

Lessons appear automatically after a refresh.

Kanji-reading lessons use `kanji` in the fourth CSV column. Separate multiple
hiragana readings with `|`:

```csv
日,day / sun,に|にち|び,kanji
本,book / origin,ほん,kanji
```

The `kanji` marker makes the card show the kanji and ask for all readings in romaji.
Regular three-column lessons continue to use romaji, English, and hiragana as
shown above.

Compound-kanji lessons use the `kanji-word` marker and ask for one complete
word reading. They support kanji-to-romaji, kanji-to-hiragana, and
English-to-romaji practice. English-to-romaji feedback also reveals the full
kanji spelling below the reading:

```csv
日本,Japan,にほん,kanji-word
日曜日,Sunday,にちようび,kanji-word
```

## Study history

Progress is stored in the Git-ignored `history.json`. The app creates it after
your first session. For sample data, run:

```bash
cp history.example.json history.json
```

Older history remains compatible. All guesses in an older word record are
treated as right, with zero wrong guesses, until new results are recorded.

## Mobile / Vercel

The same app adapts to phone screens with large touch controls and compact
sentence feedback. Vercel serves a static build with every lesson included.
Study history is saved in that browser's local storage; it does not sync between
devices or import your desktop history. Clearing site data removes that progress.
The Python app continues to use `history.json`.

Build and preview the hosted version locally:

```bash
python3 scripts/build_static.py
python3 -m http.server 8002 --directory dist
```

Open <http://localhost:8002>. Import this repository in Vercel using the Other
framework preset; `vercel.json` supplies the build command and `dist` output
folder. No database, environment variables, or Python server is required at
runtime. Only static assets and lesson JSON are exported; personal study history
is excluded. Rebuild after editing lesson CSV files.

The same Lesson 1–5 checkboxes are available under **Midterm Review Part 2**.
Lesson 1 contains only the bookstore directions; the original grammar deck remains
available separately as **Lesson 8 Sentences**.

Lesson 1 unlocks the full bookstore-directions answer once all three segments
are recalled correctly without hints in the current run. The whole answer is
then practiced as one card and included in the score and history.

Lesson 2 has nested section checkboxes for greeting, weather, family members,
residence, ages, jobs and school, activities together, and closing. Selections
are remembered; section labels are retained in cards, results, and run history.
