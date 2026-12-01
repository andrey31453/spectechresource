import re, zlib, sys, collections

path = sys.argv[1]
data = open(path, "rb").read()

streams = []
pos = 0
while True:
    i = data.find(b"stream", pos)
    if i < 0: break
    j = i + 6
    if data[j:j+2] == b"\r\n": j += 2
    elif data[j:j+1] in (b"\n", b"\r"): j += 1
    k = data.find(b"endstream", j)
    if k < 0: break
    streams.append(data[j:k])
    pos = k + 9

def classify(d):
    if d[:4] == b"\x00\x01\x00\x00": return "TrueType-font"
    if d[:4] in (b"OTTO", b"wOFF", b"wOF2", b"ttcf"): return "font/"+d[:4].decode('latin1')
    if d[:8] == b"\x89PNG\r\n\x1a\n": return "PNG"
    if d[:3] == b"GIF": return "GIF"
    if d[:2] == b"\xff\xd8": return "JPEG"
    if d[:5] in (b"%!PS-", b"%!PS"): return "PostScript"
    if d[:2] == b"\x1f\x8b": return "gzip"
    # content guess
    sample = d[:2000]
    if b"BT" in sample and (b"Tm" in sample or b"Tj" in sample): return "content"
    if b"re" in sample and b"f" in sample: return "content?"
    # printable ratio
    printable = sum(1 for b in sample if 32 <= b < 127 or b in (9,10,13))
    if len(sample) and printable/len(sample) > 0.9: return "ascii?"+repr(d[:24])
    return "binary"

inflated = []
for idx, raw in enumerate(streams):
    body = raw
    if body.endswith(b"\r\n"): body = body[:-2]
    elif body.endswith(b"\n") or body.endswith(b"\r"): body = body[:-1]
    try:
        d = zlib.decompress(body); inflated.append((idx, d)); continue
    except Exception: pass
    for skip in range(1, 4):
        try:
            d = zlib.decompress(body[skip:]); inflated.append((idx, d)); break
        except Exception: pass

print(f"streams={len(streams)} inflated={len(inflated)}")
for i, d in inflated:
    kind = classify(d)
    print(f"#{i:>3} size={len(d):>9} {kind}")

# pick the page content: the inflated stream containing many BT/ET and Tj
def score(d):
    return len(re.findall(rb"\bTj\b", d)) + len(re.findall(rb"\bTJ\b", d)) + len(re.findall(rb"\bET\b", d))
content = max(inflated, key=lambda t: score(t[1]))
print(f"\n=== page content stream #{content[0]} (size {len(content[1])}) ===")
c = content[1]

# color operators
hexes = collections.Counter()
for m in re.finditer(rb"(?m)^([-\d.]+)\s+([-\d.]+)\s+([-\d.]+)\s+(rg|RG)\s*$", c):
    r, g, b = (round(float(x)*255) for x in m.groups()[:3])
    hexes["#%02X%02X%02X" % (r, g, b)] += 1
for m in re.finditer(rb"(?m)^([-\d.]+)\s+(g|G)\s*$", c):
    v = round(float(m.group(1))*255)
    hexes["#%02X%02X%02X" % (v, v, v)] += 1
print("\n=== RGB/Gray colors in content (hex x count) ===")
for h, cnt in hexes.most_common(40):
    print(f"  {h}  x{cnt}")

# CMYK operators (k/K)
cm = collections.Counter()
for m in re.finditer(rb"(?m)^([-\d.]+)\s+([-\d.]+)\s+([-\d.]+)\s+([-\d.]+)\s+(k|K)\s*$", c):
    cm[" ".join(x.decode() for x in m.groups()[:4])] += 1
if cm:
    print("\n=== CMYK in content ===")
    for k_, cnt in cm.most_common(20): print(f"  CMYK({k_}) x{cnt}")

# XObject usage order
print("\n=== XObject Do usage (order) ===")
dos = re.findall(rb"(/(?:Fm|Im)\d+)\s+Do", c)
print("  " + " ".join(x.decode() for x in dos))
print(f"  count={len(dos)}")

# color spaces declared
print("\n=== color-space ops ===")
for op in (b"cs", b"CS", b"scn", b"SCN", b"gs"):
    print(f"  {op.decode()}: {len(re.findall(rb'\\b'+op+rb'\\b', c))}")
