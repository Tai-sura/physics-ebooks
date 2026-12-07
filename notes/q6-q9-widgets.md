# Q6–Q9 widget notes (PR)

## Architecture
- Shared: explainers/jpfm08-moment-lab/{lab.css,lab.js,packs.js}
- Entries: explainers/jpfm08-q{6,7,8,9}-moment/jpfm08-q*-moment.html
- Wired in books/jpfm08/book.json embeds (page 4), same openEmbedInPane path as Q4
- Q4 left untouched (still full rich monolith)

## Per question
- Q6 netMoment: beam 4 kN, P at 3 m, 2 kN at end → 2 kN m ACW (B)
- Q7 netMoment: meter rule 2 N @70 cm pivot, 5 N @100 cm → 1.1 N m CW (C)
- Q8 solveForce: selfie stick moments about F1 → F2≈19.3 N (B)
- Q9 solveWeight: rod pivot ℓ/4, 14 N & 3 N → W=5 N (B)

All four support Explore / Step-by-Step / Variation / Sandbox + EN+繁中.
CACHE not bumped; official live untouched.
