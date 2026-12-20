# Challenge 01 — Walt's Formula

**Target:** `10.20.3.242:8084`
**Flag:** `flag{heisenberg_hides_in_plain_sight}`
**Access Key:** `1b3770963e78b9e36794ce6dc0d2e6226240e207233f776aba9df145b91bb65b`

Every command and every block of output below was run for real against the
downloaded files in this folder — nothing is reconstructed from memory.

---

## Step 1 — Download the file

```bash
curl -s http://10.20.3.242:8084/evidence -o family_photo.jpg
```

Downloads the challenge's photo.

---

## Step 2 — Find the hidden zip inside the JPEG

```bash
grep -aboP 'PK\x03\x04' family_photo.jpg
```

Output:

```
70224:PK
70405:PK
```

Two matches turn up. The **first** one (70224) is the real start of the
embedded ZIP's local-file header — the second is a coincidental repeat of
those same two bytes sitting inside the ZIP's own compressed data later
on, and has to be ignored. (Note: `-P` is required here for `\x` hex
escapes to work — plain `grep -abo` without `-P` won't interpret them.)

---

## Step 3 — Carve the hidden zip out

```bash
tail -c +70225 family_photo.jpg > trailer.zip
```

OFFSET is 70224 + 1 = 70225, because `tail -c +N` counts from 1 while
grep's offset counts from 0.

```bash
unzip -l trailer.zip
```

Output:

```
Archive:  trailer.zip
  Length      Date    Time    Name
---------  ---------- -----   ----
      198  2026-12-20 06:38   lab_notes.txt
    30224  2026-12-20 06:38   chemical_formula.png
---------                     -------
    30422                     2 files
```

Confirms it's a valid, intact zip holding exactly the two files we expect.

---

## Step 4 — Extract and read the note

```bash
unzip trailer.zip -d extracted
cat extracted/lab_notes.txt
```

Output:

```
Recovered lab note fragment
===========================
The family photo was not the container. It was only the drawer.
Walter hides chemistry where nobody looks.

Next sample: chemical_formula.png
```

Points us at `chemical_formula.png`, which was extracted alongside it.

---

## Step 5 — Pull the access key out of the PNG

```bash
grep -a 'ACCESS_KEY=' chemical_formula.png
```

Output:

```
ACCESS_KEY=1b3770963e78b9e36794ce6dc0d2e6226240e207233f776aba9df145b91bb65b
```

The key is sitting in the file as plain trailing bytes, appended after
the PNG's real image data ends.

---

## Step 6 — Pull the flag out of the PNG

```bash
grep -ao 'flag{[^}]*}' chemical_formula.png
```

Output:

```
flag{heisenberg_hides_in_plain_sight}
```

Lives inside a PNG `tEXt` chunk, which stores plain uncompressed text
directly in the file — no chunk parser required, a plain grep finds it.
