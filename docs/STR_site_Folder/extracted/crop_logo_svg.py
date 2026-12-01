import re, sys

src, dst = sys.argv[1], sys.argv[2]
s = open(src, "r", encoding="utf-8").read()

# crop window in page coords (y down), from text bbox of the logo lock-up
x, y, w, h = 80, 95, 320, 130
# pad the window a little for accents/marks
x, y, w, h = x - 10, y - 15, w + 20, h + 30

before = len(s)
# drop raster background photos and their blend filters (logo itself is vector text/paths)
s = re.sub(r'<image\b[^>]*?/>', '', s, flags=re.S)
s = re.sub(r'<image\b[^>]*?></image>', '', s, flags=re.S)
s = re.sub(r'<feImage\b[^>]*?/>', '', s, flags=re.S)
after_img = len(s)

# retarget the canvas to the logo window
s = re.sub(r'<svg\b[^>]*>', f'<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="{w}" height="{h}" viewBox="{x} {y} {w} {h}">', s, count=1)

open(dst, "w", encoding="utf-8").write(s)
print(f"src={before} after_drop_images={after_img} saved={len(s)}")
print(f"viewBox={x} {y} {w} {h}")
print("images_left:", s.count("<image"))
print("paths:", s.count("<path"))
print("uses:", s.count("<use"))
