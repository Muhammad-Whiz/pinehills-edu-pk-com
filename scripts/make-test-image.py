#!/usr/bin/env python3
"""Generate a real PNG test image (pine + gold brand colors) for upload verification."""
import struct
import zlib

W, H = 480, 320
rows = b''
for y in range(H):
    row = b'\x00'
    for x in range(W):
        r = int(16 + (x / W) * 40)
        g = int(42 + (y / H) * 60)
        b = int(35 + (x / W) * 80)
        if 100 <= y < 200:
            r, g, b = 242, 183, 5
        row += bytes([r, g, b])
    rows += row


def chunk(tag: bytes, data: bytes) -> bytes:
    return struct.pack('>I', len(data)) + tag + data + struct.pack('>I', zlib.crc32(tag + data) & 0xFFFFFFFF)


png = (
    b'\x89PNG\r\n\x1a\n'
    + chunk(b'IHDR', struct.pack('>IIBBBBB', W, H, 8, 2, 0, 0, 0))
    + chunk(b'IDAT', zlib.compress(rows))
    + chunk(b'IEND', b'')
)
with open('/tmp/test-upload.png', 'wb') as f:
    f.write(png)
print('wrote /tmp/test-upload.png', len(png), 'bytes')
