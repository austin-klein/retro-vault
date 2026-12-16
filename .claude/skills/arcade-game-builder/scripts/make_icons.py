#!/usr/bin/env python3
"""Make the app-install icons for an arcade game from one of its pixel sprites.

Usage:
    python3 make_icons.py spec.json

spec.json:
{
  "rows":    ["..w..", ".wcw.", ...],      # the sprite, same format as mk() in index.html
  "palette": {"w": "#f4f6ff", "c": "#3fd8ff"},
  "bg":      "#0b0820",                     # icon background
  "stars":   ["#ffffff", "#3fd8ff"],        # optional: colours for a few background dots ([] for none)
  "out":     "/path/to/game/icons"          # folder to write into
}

Writes icon-192.png, icon-512.png, maskable-512.png (sprite kept inside the
safe zone for Android's round masks) and apple-touch-icon.png (180 px).
Standard library only.
"""
import json, os, random, struct, sys, zlib


def hex_rgb(h):
    h = h.lstrip('#')
    return tuple(int(h[i:i + 2], 16) for i in (0, 2, 4))


def write_png(path, size, px):
    raw = b''.join(b'\x00' + bytes(c for p in px[y * size:(y + 1) * size] for c in p) for y in range(size))
    def chunk(t, d):
        return struct.pack('>I', len(d)) + t + d + struct.pack('>I', zlib.crc32(t + d) & 0xffffffff)
    data = (b'\x89PNG\r\n\x1a\n' + chunk(b'IHDR', struct.pack('>IIBBBBB', size, size, 8, 2, 0, 0, 0))
            + chunk(b'IDAT', zlib.compress(raw, 9)) + chunk(b'IEND', b''))
    with open(path, 'wb') as f:
        f.write(data)


def render(spec, size, fill):
    rows, pal = spec['rows'], {k: hex_rgb(v) for k, v in spec['palette'].items()}
    bg = hex_rgb(spec.get('bg', '#000000'))
    px = [bg] * (size * size)
    rnd = random.Random(7)
    stars = [hex_rgb(c) for c in spec.get('stars', ['#ffffff', '#3fd8ff', '#ffe04a', '#ff5a5a'])]
    dot = max(1, size // 64)
    for i in range(18 if stars else 0):
        sx, sy, c = rnd.randrange(size - dot), rnd.randrange(size - dot), stars[i % len(stars)]
        for y in range(sy, sy + dot):
            for x in range(sx, sx + dot):
                px[y * size + x] = c
    h, w = len(rows), len(rows[0])
    scale = max(1, int(size * fill / max(w, h)))
    ox, oy = (size - w * scale) // 2, (size - h * scale) // 2
    for j, r in enumerate(rows):
        for i, ch in enumerate(r):
            if ch == '.':
                continue
            if ch not in pal:
                sys.exit(f'palette has no colour for {ch!r}')
            for y in range(oy + j * scale, oy + (j + 1) * scale):
                for x in range(ox + i * scale, ox + (i + 1) * scale):
                    px[y * size + x] = pal[ch]
    return px


def main():
    if len(sys.argv) != 2:
        sys.exit(__doc__)
    spec = json.load(open(sys.argv[1]))
    if len({len(r) for r in spec['rows']}) != 1:
        sys.exit('all sprite rows must be the same length')
    out = spec['out']
    os.makedirs(out, exist_ok=True)
    for name, size, fill in [('icon-192.png', 192, .72), ('icon-512.png', 512, .72),
                             ('maskable-512.png', 512, .5), ('apple-touch-icon.png', 180, .62)]:
        write_png(os.path.join(out, name), size, render(spec, size, fill))
        print('wrote', os.path.join(out, name))


if __name__ == '__main__':
    main()
