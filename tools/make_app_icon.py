"""Makes the app's icon layers (432 x 432) from the owner's two pictures: python3 tools/make_app_icon.py. Run it when the icon is drawn anew. Needs Pillow."""
from pathlib import Path
from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
SIZE = 432   # 108 dp on the sharpest phones; they show the middle two thirds
out = ROOT / 'app/android/app/src/main/res/mipmap-xxxhdpi'
for layer, name in (('app_icon_lara', 'foreground'), ('app_icon_background', 'background')):
    with Image.open(ROOT / f'assets/incoming/final_set/{layer}.png') as im:
        im.resize((SIZE, SIZE), Image.LANCZOS).save(out / f'ic_launcher_{name}.webp', lossless=True)
        print(name, im.size, '->', SIZE)
