"""Rebuild the four web fonts using the original TTFs and FontTools."""
from pathlib import Path

from fontTools import subset

here = Path(__file__).resolve().parent
output = here.parent / "fonts"
output.mkdir(exist_ok=True)

for face in sorted((here / "inputs").glob("*.ttf")):
    target = output / (face.stem + ".woff")
    subset.main([
        str(face),
        "--unicodes=U+0000-00FF,U+0100-017F,U+2000-206F,U+2190-2199,U+20AC",
        "--layout-features=*",
        "--flavor=woff",
        "--output-file=" + str(target),
    ])
    print("Saved", target.name)
