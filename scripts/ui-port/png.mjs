/**
 * Minimal PNG reading and writing with Node's zlib, so the port tooling needs no image library.
 * Reads 8-bit, non-interlaced greyscale/RGB/RGBA (what Chrome's screenshots are) and writes 8-bit RGB.
 */
import { crc32, deflateSync, inflateSync } from 'node:zlib';

/**
 * decode a PNG buffer into { width, height, data } with 3 bytes (RGB) per pixel
 */
export function readPng(buffer) {
    let offset = 8;
    let width = 0;
    let height = 0;
    let colorType = 0;
    const idat = [];
    while (offset < buffer.length) {
        const length = buffer.readUInt32BE(offset);
        const type = buffer.toString('ascii', offset + 4, offset + 8);
        const body = buffer.subarray(offset + 8, offset + 8 + length);
        if (type === 'IHDR') {
            width = body.readUInt32BE(0);
            height = body.readUInt32BE(4);
            if (body[8] !== 8 || body[12] !== 0) throw new Error('only 8-bit, non-interlaced PNGs are supported');
            colorType = body[9];
        } else if (type === 'IDAT') idat.push(body);
        else if (type === 'IEND') break;
        offset += 12 + length;
    }
    const channels = { 0: 1, 2: 3, 4: 2, 6: 4 }[colorType];
    if (!channels) throw new Error(`unsupported PNG colour type ${colorType}`);
    const raw = inflateSync(Buffer.concat(idat));
    const stride = width * channels;
    const pixels = Buffer.alloc(stride * height);
    for (let y = 0; y < height; y++) {
        const filter = raw[y * (stride + 1)];
        const row = raw.subarray(y * (stride + 1) + 1, (y + 1) * (stride + 1));
        const out = pixels.subarray(y * stride, (y + 1) * stride);
        const prev = y > 0 ? pixels.subarray((y - 1) * stride, y * stride) : null;
        for (let x = 0; x < stride; x++) {
            const left = x >= channels ? out[x - channels] : 0;
            const up = prev ? prev[x] : 0;
            const upLeft = prev && x >= channels ? prev[x - channels] : 0;
            let value = row[x];
            if (filter === 1) value += left;
            else if (filter === 2) value += up;
            else if (filter === 3) value += (left + up) >> 1;
            else if (filter === 4) {
                const p = left + up - upLeft;
                const pa = Math.abs(p - left);
                const pb = Math.abs(p - up);
                const pc = Math.abs(p - upLeft);
                value += pa <= pb && pa <= pc ? left : pb <= pc ? up : upLeft;
            }
            out[x] = value & 0xff;
        }
    }
    const data = Buffer.alloc(width * height * 3);
    for (let i = 0; i < width * height; i++) {
        const grey = channels < 3;
        data[i * 3] = pixels[i * channels];
        data[i * 3 + 1] = pixels[i * channels + (grey ? 0 : 1)];
        data[i * 3 + 2] = pixels[i * channels + (grey ? 0 : 2)];
    }
    return { width, height, data };
}

/**
 * encode { width, height, data } (RGB) as a PNG buffer
 */
export function writePng({ width, height, data }) {
    const chunk = (type, body) => {
        const head = Buffer.alloc(8);
        head.writeUInt32BE(body.length, 0);
        head.write(type, 4, 'ascii');
        const crc = Buffer.alloc(4);
        crc.writeUInt32BE(crc32(Buffer.concat([head.subarray(4), body])) >>> 0, 0);
        return Buffer.concat([head, body, crc]);
    };
    const header = Buffer.alloc(13);
    header.writeUInt32BE(width, 0);
    header.writeUInt32BE(height, 4);
    header[8] = 8;
    header[9] = 2;
    const raw = Buffer.alloc((width * 3 + 1) * height);
    for (let y = 0; y < height; y++) data.copy(raw, y * (width * 3 + 1) + 1, y * width * 3, (y + 1) * width * 3);
    return Buffer.concat([
        Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
        chunk('IHDR', header),
        chunk('IDAT', deflateSync(raw)),
        chunk('IEND', Buffer.alloc(0)),
    ]);
}

/**
 * Compare two screenshots. Returns the stats and a PNG of [reference | ours | diff]: missing area in
 * magenta, differing pixels (any channel off by more than `threshold`) in red over a faded copy of ours.
 */
export function diffPng(refBuffer, oursBuffer, threshold = 8) {
    const ref = readPng(refBuffer);
    const ours = readPng(oursBuffer);
    const width = Math.max(ref.width, ours.width);
    const height = Math.max(ref.height, ours.height);
    const gap = 4;
    const sheet = { width: width * 3 + gap * 2, height, data: Buffer.alloc((width * 3 + gap * 2) * height * 3, 128) };
    const pixel = (image, x, y) =>
        x < image.width && y < image.height
            ? image.data.subarray((y * image.width + x) * 3, (y * image.width + x) * 3 + 3)
            : [255, 0, 255];
    const put = (x, y, rgb) => {
        const i = (y * sheet.width + x) * 3;
        sheet.data[i] = rgb[0];
        sheet.data[i + 1] = rgb[1];
        sheet.data[i + 2] = rgb[2];
    };
    let changed = 0;
    for (let y = 0; y < height; y++) {
        for (let x = 0; x < width; x++) {
            const a = pixel(ref, x, y);
            const b = pixel(ours, x, y);
            put(x, y, a);
            put(width + gap + x, y, b);
            const differs = Math.max(Math.abs(a[0] - b[0]), Math.abs(a[1] - b[1]), Math.abs(a[2] - b[2])) > threshold;
            if (differs) changed++;
            put(
                width * 2 + gap * 2 + x,
                y,
                differs ? [230, 0, 50] : [b[0], b[1], b[2]].map((c) => 255 - ((255 - c) >> 2)),
            );
        }
    }
    const total = width * height;
    return {
        stats: {
            size_ref: [ref.width, ref.height],
            size_ours: [ours.width, ours.height],
            diff_pct: total ? Math.round((changed * 10000) / total) / 100 : 0,
        },
        png: writePng(sheet),
    };
}
