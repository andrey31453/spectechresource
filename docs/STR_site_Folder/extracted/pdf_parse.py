import re, zlib, sys, collections

path = sys.argv[1]
data = open(path, "rb").read()
n = len(data)

streams = []
pos = 0
while True:
    i = data.find(b"stream", pos)
    if i < 0:
        break
    # skip stream keyword + EOL
    j = i + 6
    if data[j:j+2] == b"\r\n":
        j += 2
    elif data[j:j+1] in (b"\n", b"\r"):
        j += 1
    k = data.find(b"endstream", j)
    if k < 0:
        break
    raw = data[j:k]
    streams.append(raw)
    pos = k + 9

print(f"total 'stream' occurrences: {len(streams)}")

inflated = []
for idx, raw in enumerate(streams):
    body = raw
    # trim trailing EOL
    if body.endswith(b"\r\n"): body = body[:-2]
    elif body.endswith(b"\n") or body.endswith(b"\r"): body = body[:-1]
    try:
        d = zlib.decompress(body)
        inflated.append((idx, d))
    except Exception:
        # try skipping a couple bytes
        ok = False
        for skip in range(1, 4):
            try:
                d = zlib.decompress(body[skip:])
                inflated.append((idx, d)); ok = True; break
            except Exception:
                pass

print(f"inflated streams: {len(inflated)}")
total = sum(len(d) for _, d in inflated)
print(f"total inflated bytes: {total}")

# Find content-like streams (contain text/path operators)
def is_content(d):
    return b" BT" in d or d.lstrip().startswith(b"BT") or b" Tm" in d or b" re" in d or b" Tj" in d

content_streams = [(i, d) for i, d in inflated if b" Tj" in d or b" TJ" in d or b" Tm" in d or b" re" in d or b" m\n" in d or b" l\n" in d]
print(f"content-like streams: {len(content_streams)}")

# dump info about content streams
for i, d in content_streams:
    textops = len(re.findall(rb"\bTj\b", d)) + len(re.findall(rb"\bTJ\b", d))
    pathops = sum(len(re.findall(op, d)) for op in (rb"\bm\b", rb"\bl\b", rb"\bc\b", rb"\bre\b", rb"\bv\b", rb"\by\b"))
    fills = len(re.findall(rb"\bf\*?\b", d))
    strokes = len(re.findall(rb"\bS\b", d))
    print(f"  stream#{i}: bytes={len(d)} textops={textops} pathops={pathops} fill={fills} stroke={strokes}")
