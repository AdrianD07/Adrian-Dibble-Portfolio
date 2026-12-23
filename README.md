# Adrian Dibble | Cybersecurity Portfolio

I’m studying cybersecurity at Austin Peay State University and working toward a career in federal cyber operations. This site brings together my projects, coursework, and campus leadership.

## Run locally

Open `index.html` in a browser. The site uses HTML, CSS, and vanilla JavaScript. All fonts, graphics, and sample data are included. There’s no build step or API key.

To test on a local server in Windows, open a terminal in the project folder and run the following command if Python is installed.

```powershell
py -m http.server 8000 --bind 127.0.0.1
```

Open [the local site](http://127.0.0.1:8000/) and press Ctrl+C in the terminal when you’re done. On macOS or Linux, use `python3` in place of `py`.

## Projects

- **Login Lens** is an in-progress sign-in analysis project. The browser demo applies a five-minute rule to fictional records and shows how changing the threshold affects the result.
- **Java File I/O Lab** includes a JavaScript simulation of the append-and-read behavior from my Java coursework. Entries stay in memory until reset or reload.
- **Resident Voice** describes a QR-based feedback form for Castle Heights residents. The illustration is decorative. The live form and resident responses stay private.

This repository contains the portfolio and its browser demos. The standalone Java lab and planned Python analyzer are separate projects.

## Where to edit

| File | What it controls |
| --- | --- |
| `index.html` | Page text, project descriptions, sample sign-ins, navigation, and contact details |
| `styles.css` | Colors, typography, responsive layouts, and project dialogs |
| `portfolio.js` | Navigation, modals, demo logic, and email copying |
| `globe.js` | Globe projection, decorative network paths, animation, and drag controls |
| `coast.js` | Generated coastlines used by the globe |
| `art/` and `fonts/` | SVG illustrations, the monogram, local fonts, and license notices |
| `Adrian-Dibble-Resume.pdf` | The résumé linked from the homepage |
| `tools/` | Optional [asset generation scripts](tools/README.md) and their inputs |

To update the résumé, replace the PDF with a new one of the same name or edit `tools/resume.py` and regenerate it. If you change the sample records, also update the explanations in `index.html` and `portfolio.js` that refer to Alex and Sam.

## Quick checks

- Drag the globe and check that the view rotates.
- In Login Lens, select two failures to flag Alex at 09:02 UTC. A threshold of three flags Alex at 09:04. A threshold of four flags nobody.
- In the Java lab, append two lines and check that the starting line stays first. Reset should restore the original entry.
- Open the résumé, copy the contact email, and try the navigation at phone width.

## Credits

The globe uses Natural Earth land data distributed by [world-atlas](https://github.com/topojson/world-atlas). Its license is in [art/atlas-LICENSE.txt](art/atlas-LICENSE.txt). The [fonts](fonts/) folder contains the SIL Open Font License notices for DM Sans, DM Mono, and Space Grotesk.
