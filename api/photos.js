// Vercel function for the shared photo gallery.
//   GET  /api/photos  -> list every saved photo (everyone sees the same photos)
//   POST /api/photos  -> save one photo into Vercel Blob storage
//
// Photos are stored in your Vercel Blob store under the "images/" folder.
// Vercel adds BLOB_READ_WRITE_TOKEN automatically when you connect a Blob store
// to this project, so there is nothing to configure in the code.

import { put, list } from '@vercel/blob';
import crypto from 'node:crypto';

const FOLDER = 'images/';
const MAX_BYTES = 4 * 1024 * 1024; // Vercel functions accept at most ~4.5 MB per request
const MAX_PHOTOS = 300;            // stops strangers from filling up your storage

const EXTENSIONS = {
  'image/jpeg': 'jpg',
  'image/png': 'png',
  'image/gif': 'gif',
  'image/webp': 'webp'
};

function json(data, status = 200) {
  return Response.json(data, { status, headers: { 'Cache-Control': 'no-store' } });
}

// Check the first bytes of the file so a renamed non-image is rejected.
function matchesType(bytes, type) {
  const ascii = (start, end) => Buffer.from(bytes.subarray(start, end)).toString('ascii');
  switch (type) {
    case 'image/jpeg': return bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff;
    case 'image/png': return bytes[0] === 0x89 && ascii(1, 4) === 'PNG';
    case 'image/gif': return ascii(0, 4) === 'GIF8';
    case 'image/webp': return ascii(0, 4) === 'RIFF' && ascii(8, 12) === 'WEBP';
    default: return false;
  }
}

async function listPhotos() {
  const blobs = [];
  let cursor;
  do {
    const page = await list({ prefix: FOLDER, cursor });
    blobs.push(...page.blobs);
    cursor = page.hasMore ? page.cursor : undefined;
  } while (cursor);

  return blobs
    .sort((a, b) => new Date(a.uploadedAt) - new Date(b.uploadedAt))
    .map(blob => blob.url);
}

export async function GET() {
  try {
    return json({ photos: await listPhotos() });
  } catch (error) {
    console.error(error);
    return json({ error: 'The photos could not be loaded right now.' }, 500);
  }
}

export async function POST(request) {
  const type = (request.headers.get('content-type') || '').split(';')[0].trim().toLowerCase();
  if (!EXTENSIONS[type]) {
    return json({ error: 'Only JPG, PNG, GIF or WEBP photos are allowed.' }, 400);
  }

  const declaredSize = Number(request.headers.get('content-length') || 0);
  if (declaredSize > MAX_BYTES) {
    return json({ error: 'That photo is too large. Please choose a smaller one.' }, 413);
  }

  try {
    const bytes = new Uint8Array(await request.arrayBuffer());
    if (bytes.length === 0) return json({ error: 'The photo was empty.' }, 400);
    if (bytes.length > MAX_BYTES) return json({ error: 'That photo is too large. Please choose a smaller one.' }, 413);
    if (!matchesType(bytes, type)) return json({ error: 'That file does not look like a photo.' }, 400);

    const existing = await listPhotos();
    if (existing.length >= MAX_PHOTOS) {
      return json({ error: 'The gallery is full. No more photos can be added.' }, 403);
    }

    // Never trust the visitor's file name: make a new, safe one.
    // The timestamp keeps photos in upload order.
    const name = `${FOLDER}${Date.now()}-${crypto.randomBytes(6).toString('hex')}.${EXTENSIONS[type]}`;
    const blob = await put(name, Buffer.from(bytes), { access: 'public', contentType: type });

    return json({ photos: [...existing, blob.url] }, 201);
  } catch (error) {
    console.error(error);
    return json({ error: 'The upload did not work. Please try again.' }, 500);
  }
}
