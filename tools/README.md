# Optional asset tools

The website is ready to use with the included files. Run these commands from the repository root only when you want to regenerate assets. Each command replaces the corresponding output.

## Illustrations and globe data

These scripts use Node.js and its built-in modules.

```sh
node tools/illustrations.cjs
node tools/coast.cjs
```

The first command writes the three project covers to `art/`. The monogram is hand-authored SVG and can be edited directly. The second command reads `inputs/land-50m.json` from world-atlas 2.0.2 and writes `coast.js`. The [atlas license](../art/atlas-LICENSE.txt) applies to the map data.

## Résumé and web fonts

The following commands use Python 3 on Windows. On macOS or Linux, replace `py` with `python3`.

```powershell
py -m pip install -r tools/requirements.txt
py tools/resume.py
py tools/fonts.py
```

Edit the text in `resume.py` before running it to change the one-page PDF. If you manually replaced the résumé, save a copy of that PDF before running this script. The fonts script generates WOFF files from the TTF files in `inputs/`. The [font licenses](../fonts/) apply to both formats.
