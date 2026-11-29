# jpfm08 media: where each film comes from

Every file in this folder must be rebuildable from this record alone (docs/06 § 17).
A media file with no row here is not delivered. Values below are the **shipped**
(committed) file; when a film is re-cut the row is updated in the same commit, and the
old row stays while the old file is still in the folder.

Byte sizes and md5 were measured on the files in this folder (`Get-FileHash -Algorithm
MD5`); frame count, frame size and duration were measured on the delivered mp4
(`ffprobe`). The poster is what the reader shows before ▶, so a poster that is not a
frame of its own film is a delivery error, not a style choice.

Five films pre-date this file. Their mp4 and poster shipped, but nothing in the repo
records the scene, renderer or encode, so their `source` and `rebuild` cells say so
rather than guessing. `p7-couples` and `p7-centre-of-gravity` carry full provenance
because they were made after this file existed.

| file | source | rebuild | duration | frame | bytes | md5 |
|---|---|---|---|---|---|---|
| `p3-moments.mp4` | source **not recorded** (predates this file) | not recorded | 9.500 s | 1692 × 684, 30 fps, 285 frames | 574,176 | `94E4C653244B4108552F382C574BAD64` |
| `p3-moments-poster.png` | first frame of `p3-moments.mp4` | — | 9.500 s | 1692 × 684 | 126,570 | `BE4BF5E4BFA70B1C07244AEDF1C1BD7C` |
| `p5-equilibrium.mp4` | source **not recorded** (predates this file) | not recorded | 4.500 s | 864 × 276, 30 fps, 135 frames | 77,030 | `87B26801DBD3B07BDF0DDEFB5EA8DED7` |
| `p5-equilibrium-poster.png` | first frame of `p5-equilibrium.mp4` | — | 4.500 s | 864 × 276 | 51,584 | `E05291D4CDFC74FD4B727C64F4636759` |
| `moment-concept-1.mp4` | source **not recorded** (predates this file); `book.json` names the scene `jpfm08:MomentConcept` and attaches the `p1` widget to it | not recorded | 13.033 s | 1464 × 522, 30 fps, 391 frames | 334,590 | `20EABADE2B427A94349E066D3D7C9BF4` |
| `moment-concept-1-poster.png` | first frame of `moment-concept-1.mp4` | — | 13.033 s | 1464 × 522 | 127,820 | `0AD74D0DD5AAF160E8FDC5E32F3BD7F7` |
| `q31-com-2.mp4` | source **not recorded** (predates this file); `book.json` names the scene `jpfm08:CentreOfMass` | not recorded | 12.000 s | 1070 × 1000, 30 fps, 360 frames | 483,234 | `31B991C04C707D9C234FED189DC09828` |
| `q31-com-2-poster.png` | first frame of `q31-com-2.mp4` | — | 12.000 s | 1070 × 1000 | 38,273 | `6619265BE85E4EE3432A64ED27E46C7A` |
| `q31-com.mp4` | source **not recorded**; superseded by `q31-com-2.mp4`, kept because the folder ships every cut (the live `book.json` entry points at `-2`) | not recorded | 12.000 s | 1070 × 1000, 30 fps, 360 frames | 278,476 | `39EB7F35243A9BE818F5D6779D41AAFF` |
| `q31-com-poster.png` | first frame of `q31-com.mp4` | — | 12.000 s | 1070 × 1000 | 26,238 | `429352C1030A8AB7BD6BEC32B05BDEAA` |
| `q25-lever-2.mp4` | source **not recorded** (predates this file); `book.json` names the scene `jpfm08:LeverArm` | not recorded | 10.000 s | 1090 × 600, 30 fps, 300 frames | 157,830 | `37D0D16632F72BB2AD7B57666BA9D600` |
| `q25-lever-2-poster.png` | first frame of `q25-lever-2.mp4` | — | 10.000 s | 1090 × 600 | 81,464 | `47D7BFE8C41597A818BB473384E1CC9E` |
| `q25-lever.mp4` | source **not recorded**; superseded by `q25-lever-2.mp4`, kept for the same reason | not recorded | 10.000 s | 1090 × 600, 30 fps, 300 frames | 163,818 | `09D65A4372498F23916E2CA8514D1FD6` |
| `q25-lever-poster.png` | first frame of `q25-lever.mp4` | — | 10.000 s | 1090 × 600 | 83,545 | `FE205A43C82881F5BF9CFC44715CAEC9` |
| `p7-couples.mp4` | **not Manim.** Vector redraw of the printed p07 Couples figure by the visual bot; geometry from `pages/p07.jpg` (rod 19.88° above horizontal, both forces perpendicular to it and equal, D = 155.4 pt between the two lines of action, O at 49.7 % between the application points). Renderer `films/jpfm08_p07_couples/render_couples.py`, timeline and encode `films/jpfm08_p07_couples/make_film.py` — **both untracked, working-tree versions only**. Master `films/jpfm08_p07_couples/Couples_master_1426x1366_30fps.mp4` | `python films/jpfm08_p07_couples/make_film.py` (needs Pillow + ffmpeg). Delivery is a **passthrough** of the master: no re-encode, CRF 16, 1426×1366, +faststart, no audio. Canvas 1426 × 1366 at 6.000 px/pt against region 237.67 × 227.67 pt (aspect 1.043923 vs 1.043924, 0.0001 %), so `object-fit: fill` does not stretch anything | 10.000 s | 1426 × 1366, 30 fps, 300 frames, h264 High yuv420p, +faststart, no audio | 726,124 | `184D21F12B5768EF5FF8EC62A8DD74C0` |
| `p7-couples-poster.png` | **frame 0** of that mp4, and frame 0 is the printed state: the whole couple figure with the lower 106.67 pt of the region left white, so before ▶ the panel reads like the printed page. The film returns to this frame at frame 299 (seam MAD 0.02) | PNG of frame 0 of the delivered mp4 | 10.000 s | 1426 × 1366 | 129,762 | `3226B41CAEA7CE2D1629B39BAC3C90CB` |
| `p7-centre-of-gravity.mp4` | **not Manim.** Vector redraw of the printed p07 hanging figures by the visual bot: bare outline → Fig.2 → Fig.3, two plumb lines at the printed x = 281.3 / 459.0 pt, the c.g. as a black square, and the body turning between the two hangers so that the `previous position of the string` line angle equals the body's actual turn. Renderer `films/jpfm08_p07_cg/render_cg.py`, timeline `films/jpfm08_p07_cg/make_cg_film.py`, body outline `films/jpfm08_p07_cg/cg_body.npy` — **all untracked, working-tree versions only**. Master `films/jpfm08_p07_cg/CentreOfGravity_master_1772x652_30fps.mp4` | `python films/jpfm08_p07_cg/make_cg_film.py` (needs numpy, Pillow + ffmpeg). Delivery is a **passthrough** of the master: no re-encode, CRF 16, 1772×652, +faststart, no audio. Canvas 1772 × 652 at 3.2654 px/pt against region 542.66 × 199.67 pt (aspect 2.717782 vs 2.717786, 0.0003 %) | 10.000 s | 1772 × 652, 30 fps, 300 frames, h264 High yuv420p, +faststart, no audio | 219,978 | `E39A276625C878727370D8D4D410A5B2` |
| `p7-centre-of-gravity-poster.png` | **frame 0** of that mp4, and frame 0 is the printed state (three figures, no motion yet); the film returns to it at frame 299 (seam MAD 0.03) | PNG of frame 0 of the delivered mp4 | 10.000 s | 1772 × 652 | 139,803 | `43A35D4076E532EF0AE6B7A90AE8FC9A` |

The two p7 films keep their acceptance package outside this folder, in
`films/jpfm08_p07_couples/delivery/` and `films/jpfm08_p07_cg/delivery/`
(`p7-*-manifest.json`, `p7-*-gate.txt`, `p7-*-gate.json`). Those three files per film are
the film's own record — encoder args, probe facts, gate result — and are not shipped
with the site, so this row set is what the site carries.

## Known differences from the print, and why they stay

- **`p7-centre-of-gravity` redraws the hanging body instead of copying the print's
  pose.** The printed figures draw the body in almost the same attitude for both
  hangers (0.2° apart) and then draw `previous position of the string` at 77.6° from the
  vertical, which cannot both be true. The film lets the body turn (80.30° measured
  between the two poses) so that the previous-line angle equals the turn (80.63°), the
  c.g. square sits on the plumb line in both poses, and the nut hangs at the bottom of a
  straight string. Physics-lead accepted this on 2026-11-29: the print's version teaches
  a construction that cannot be carried out, and the printed figures are covered by the
  film anyway.
- **The c.g. film's ink band is 9.2 % taller than the printed band** — top edge 5.4 pt
  higher (the `drawing pin` / `string` label row) and bottom edge 10.2 pt lower (the
  `nut` and `(Fig.2)` / `(Fig.3)` rows), while the width matches to 0.8 pt (515.1 vs
  514.3 pt). The shapes themselves are not enlarged; only the label rows sit slightly
  further out. Chief accepted this on 2026-11-29 rather than re-cut a film for label
  rows a student never sees side by side with the print. Recorded here so a later reader
  does not read it as an unfixed defect.
- **The two films are not interactive.** The couple's `O` slides between the two lines of
  action on its own timeline and the c.g. body swings on its own; a student cannot drag
  either. The drawer explainers that did offer interaction (`couple`,
  `centroid-hang`) were retired from page 7 when these films shipped, so the page now
  has one entry per printed figure instead of two tabs plus a figure.
