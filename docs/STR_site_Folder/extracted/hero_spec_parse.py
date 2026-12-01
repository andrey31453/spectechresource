import re, zlib, sys, collections

PATH = sys.argv[1] if len(sys.argv) > 1 else "STR_site.ai"
data = open(PATH, "rb").read()

# ---------- object map ----------
obj_start = {}
for m in re.finditer(rb'(\d+)\s+(\d+)\s+obj', data):
    num = int(m.group(1))
    obj_start.setdefault(num, m.start())

def raw(num):
    s = obj_start[num]
    e = data.find(b'endobj', s)
    return data[s:e]

def header(num):
    ch = raw(num)
    p = ch.find(b'obj') + 3
    body = ch[p:]
    si = body.find(b'stream')
    return body[:si] if si != -1 else body

def stream_bytes(num):
    ch = raw(num)
    si = ch.find(b'stream')
    if si == -1:
        return None
    j = si + 6
    if ch[j:j+2] == b'\r\n':
        j += 2
    elif ch[j:j+1] in (b'\n', b'\r'):
        j += 1
    ei = ch.find(b'endstream', j)
    body = ch[j:ei]
    if body.endswith(b'\r\n'):
        body = body[:-2]
    elif body.endswith(b'\n') or body.endswith(b'\r'):
        body = body[:-1]
    return body

def inflate(num):
    b = stream_bytes(num)
    if b is None:
        return None
    try:
        return zlib.decompress(b)
    except Exception:
        for k in range(1, 4):
            try:
                return zlib.decompress(b[k:])
            except Exception:
                pass
    return b

# ---------- ToUnicode CMap ----------
def parse_tounicode(num):
    d = inflate(num)
    mp = {}
    if not d:
        return mp
    txt = d
    for blk in re.findall(rb'beginbfchar(.*?)endbfchar', txt, re.S):
        for a, b in re.findall(rb'<([0-9A-Fa-f]+)>\s*<([0-9A-Fa-f]+)>', blk):
            src = int(a, 16)
            dst = bytes.fromhex(b.decode())
            mp[src] = dst.decode('utf-16-be', 'replace')
    for blk in re.findall(rb'beginbfrange(.*?)endbfrange', txt, re.S):
        for a, b, c in re.findall(rb'<([0-9A-Fa-f]+)>\s*<([0-9A-Fa-f]+)>\s*<([0-9A-Fa-f]+)>', blk):
            lo, hi, dst = int(a, 16), int(b, 16), int(c, 16)
            for k in range(lo, hi + 1):
                mp[k] = chr(dst + (k - lo))
    return mp

# font resource map (from page Resources)
FONTMAP = {'C2_0': 5, 'C2_1': 7, 'C2_2': 8, 'TT0': 6}
BASEFONT = {}
TOUNI = {}
for name, onum in FONTMAP.items():
    h = header(onum)
    bf = re.search(rb'/BaseFont/([^\s/<>\[\]]+)', h)
    BASEFONT[name] = bf.group(1).decode() if bf else '?'
    if name == 'TT0':
        TOUNI[name] = None  # WinAnsi single-byte
    else:
        tu = re.search(rb'/ToUnicode\s+(\d+)\s+0\s+R', h)
        TOUNI[name] = parse_tounicode(int(tu.group(1))) if tu else {}

# ---------- tokenizer ----------
NUM_RE = re.compile(rb'[+-]?(?:\d+\.?\d*|\.\d+)')
OP_RE = re.compile(rb'[^\s/\[\]<>(){}%]+')

def tokenize(s):
    i, n = 0, len(s)
    toks = []
    while i < n:
        c = s[i]
        if c in b' \t\r\n\f\x00':
            i += 1; continue
        if c == 0x25:
            while i < n and s[i] not in b'\r\n':
                i += 1
            continue
        if c == 0x2f:
            j = i + 1
            while j < n and s[j] not in b' \t\r\n\f\x00/[]<>(){}%':
                j += 1
            toks.append(('name', s[i+1:j].decode('latin1'))); i = j; continue
        if c == 0x28:
            depth = 0; j = i + 1; buf = bytearray()
            while j < n:
                ch = s[j]
                if ch == 0x5c:
                    buf += s[j:j+2]; j += 2; continue
                if ch == 0x28:
                    depth += 1; buf.append(ch)
                elif ch == 0x29:
                    if depth == 0:
                        j += 1; break
                    depth -= 1; buf.append(ch)
                else:
                    buf.append(ch)
                j += 1
            toks.append(('str', bytes(buf))); i = j; continue
        if c == 0x3c:
            if s[i:i+2] == b'<<':
                toks.append(('op', '<<')); i += 2; continue
            j = s.find(b'>', i)
            toks.append(('hex', s[i+1:j])); i = j + 1; continue
        if c == 0x3e and s[i:i+2] == b'>>':
            toks.append(('op', '>>')); i += 2; continue
        if c == 0x5b:
            toks.append(('op', '[')); i += 1; continue
        if c == 0x5d:
            toks.append(('op', ']')); i += 1; continue
        m = NUM_RE.match(s, i)
        if m:
            toks.append(('num', float(m.group(0)))); i = m.end(); continue
        m = OP_RE.match(s, i)
        if m:
            toks.append(('op', m.group(0).decode('latin1'))); i = m.end(); continue
        i += 1
    return toks

def num(v):
    return v

def fmt_c(v):
    return round(v * 255)

def color_of(op, ops, cs):
    vals = [o[1] for o in ops if o[0] == 'num']
    if op in ('rg', 'RG') and len(vals) >= 3:
        return '#%02X%02X%02X' % tuple(fmt_c(v) for v in vals[:3])
    if op in ('g', 'G') and len(vals) >= 1:
        v = fmt_c(vals[0]); return '#%02X%02X%02X' % (v, v, v)
    if op in ('scn', 'SCN'):
        if len(vals) == 3:
            return '#%02X%02X%02X' % tuple(fmt_c(v) for v in vals)
        if len(vals) == 1:
            v = fmt_c(vals[0]); return '#%02X%02X%02X' % (v, v, v)
        if len(vals) == 4:
            return 'CMYK(%s)' % ','.join('%.3f' % v for v in vals)
    return None

def decode_text(raw, font):
    if font == 'TT0':
        return raw.decode('latin1')
    mp = TOUNI.get(font) or {}
    out = []
    for k in range(0, len(raw) - 1, 2):
        cid = (raw[k] << 8) | raw[k+1]
        out.append(mp.get(cid, '?'))
    return ''.join(out)

def matmul(m1, m2):
    a1, b1, c1, d1, e1, f1 = m1
    a2, b2, c2, d2, e2, f2 = m2
    return (a1*a2 + b1*c2, a1*b2 + b1*d2,
            c1*a2 + d1*c2, c1*b2 + d1*d2,
            e1*a2 + f1*c2 + e2, e1*b2 + f1*d2 + f2)

# ---------- interpreter ----------
def run(content, label, base_ctm=(1, 0, 0, 1, 0, 0), out=None):
    if out is None:
        out = []
    toks = tokenize(content)
    gs = {'ctm': base_ctm, 'fill': '#000000', 'stroke': '#000000',
          'font': None, 'size': 0.0, 'cs': 'CS0', 'tl': 0.0, 'blend': None}
    stack = [gs]
    operands = []
    tm = (1, 0, 0, 1, 0, 0)
    tlm = (1, 0, 0, 1, 0, 0)
    i, n = 0, len(toks)
    while i < n:
        t = toks[i]
        if t[0] == 'op' and t[1] == '[':
            arr = []; depth = 1; i += 1
            while i < n:
                tt = toks[i]
                if tt == ('op', '['):
                    depth += 1; arr.append(tt)
                elif tt == ('op', ']'):
                    depth -= 1
                    if depth == 0:
                        break
                    arr.append(tt)
                else:
                    arr.append(tt)
                i += 1
            operands.append(('array', arr)); i += 1; continue
        if t[0] in ('num', 'name', 'str', 'hex'):
            operands.append(t); i += 1; continue
        op = t[1]
        vals = [o[1] for o in operands if o[0] == 'num']
        names = [o[1] for o in operands if o[0] == 'name']
        arrays = [o[1] for o in operands if o[0] == 'array']
        hexes = [o[1] for o in operands if o[0] == 'hex']
        if op == 'q':
            stack.append(dict(gs))
        elif op == 'Q':
            if len(stack) > 1:
                gs = stack.pop()
        elif op == 'cm' and len(vals) >= 6:
            gs['ctm'] = matmul(tuple(vals[:6]), gs['ctm'])
        elif op == 'gs' and names:
            gsname = names[0]
            gs['_gs'] = gsname
        elif op == 'cs' and names:
            gs['cs'] = names[0]
        elif op in ('rg', 'g', 'scn', 'sc') :
            c = color_of(op, operands, gs['cs'])
            if c:
                gs['fill'] = c
        elif op in ('RG', 'G', 'SCN', 'SC'):
            c = color_of(op, operands, gs['cs'])
            if c:
                gs['stroke'] = c
        elif op == 'BT':
            tm = (1, 0, 0, 1, 0, 0); tlm = (1, 0, 0, 1, 0, 0)
        elif op == 'Tf' and len(operands) >= 2:
            fn = [o[1] for o in operands if o[0] == 'name']
            gs['font'] = fn[0] if fn else None
            gs['size'] = vals[-1] if vals else 0.0
        elif op == 'TL' and vals:
            gs['tl'] = vals[0]
        elif op == 'Tm' and len(vals) >= 6:
            tm = tuple(vals[:6]); tlm = tm
        elif op in ('Td', 'TD') and len(vals) >= 2:
            if op == 'TD' and len(vals) >= 3:
                gs['tl'] = -vals[1]
            tlm = matmul((1, 0, 0, 1, vals[0], vals[1]), tlm)
            tm = tlm
        elif op == 'T*':
            tlm = matmul((1, 0, 0, 1, 0, -gs['tl']), tlm)
            tm = tlm
        elif op in ('Tj', "'", '"'):
            rawhex = hexes[0] if hexes else b''
            strs = [o[1] for o in operands if o[0] == 'str']
            raw = bytes.fromhex(rawhex.decode()) if rawhex else (strs[0] if strs else b'')
            txt = decode_text(raw, gs['font'])
            trm = matmul(tm, gs['ctm'])
            eff = gs['size'] * abs(trm[0]) if gs['font'] else 0
            out.append(dict(label=label, text=txt, font=gs['font'],
                            basefont=BASEFONT.get(gs['font'], '?'),
                            tfsize=gs['size'], tmscale=abs(tm[0]),
                            x=tm[4], y=tm[5], ytop=3707 - tm[5],
                            eff=eff, fill=gs['fill']))
        elif op == 'TJ':
            arr = arrays[0] if arrays else []
            txt = ''
            for o in arr:
                if o[0] == 'hex':
                    txt += decode_text(bytes.fromhex(o[1].decode()), gs['font'])
                elif o[0] == 'str':
                    txt += decode_text(o[1], gs['font'])
            trm = matmul(tm, gs['ctm'])
            eff = gs['size'] * abs(trm[0]) if gs['font'] else 0
            out.append(dict(label=label, text=txt, font=gs['font'],
                            basefont=BASEFONT.get(gs['font'], '?'),
                            tfsize=gs['size'], tmscale=abs(tm[0]),
                            x=tm[4], y=tm[5], ytop=3707 - tm[5],
                            eff=eff, fill=gs['fill']))
        operands = []
        i += 1
    return out

if __name__ == '__main__':
    c = inflate(15)
    runs = run(c, 'page')
    print("total text runs:", len(runs))
    for r in runs:
        print("%-26s %-6s %-24s tf=%-7.4g tm=%-8.4g eff=%-7.2f x=%-9.3f ytop=%-9.3f %s" % (
            repr(r['text']), r['font'], r['basefont'], r['tfsize'], r['tmscale'],
            r['eff'], r['x'], r['ytop'], r['fill']))
