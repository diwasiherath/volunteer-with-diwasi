// Visitor-submitted blog stories and photo reviews, stored in Vercel Blob
// (files only — no database). Server-side only: never import from a client
// component.
//
// Layout in the Blob store:
//   community/images/<id>-<n>-<random>.<ext>      photos (public URLs)
//   community/<kind>/pending/<id>.json            waiting for approval
//   community/<kind>/approved/<id>.json           live on the site
//
// Env:
//   BLOB_READ_WRITE_TOKEN  set automatically when a Blob store is connected
//   ADMIN_PASSWORD         password for /admin/moderation

import { put, list, copy, del } from "@vercel/blob";

export const MAX_PHOTO_BYTES = 1024 * 1024; // 1 MB
export type Kind = "posts" | "reviews";
export type Status = "pending" | "approved";

export interface CommunityPost {
  id: string;
  title: string;
  author: string;
  country: string;
  category: string;
  body: string; // plain text, paragraphs separated by blank lines
  coverUrl: string | null;
  photoUrls: string[];
  createdAt: string;
}

export interface CommunityReview {
  id: string;
  name: string;
  country: string;
  trackLabel: string;
  rating: number;
  story: string;
  photoUrls: string[];
  createdAt: string;
}

export function storageConfigured(): boolean {
  return Boolean(process.env.BLOB_READ_WRITE_TOKEN || process.env.BLOB_STORE_ID);
}

export function newId(): string {
  const d = new Date().toISOString().slice(0, 10).replace(/-/g, "");
  return `${d}-${crypto.randomUUID().slice(0, 8)}`;
}

export function cleanText(value: FormDataEntryValue | null, max: number): string {
  return typeof value === "string" ? value.replace(/\r\n/g, "\n").trim().slice(0, max) : "";
}

/** Check size (≤ 1 MB) and real file type from the file's first bytes. */
export async function checkPhoto(file: File): Promise<{ ok: true; ext: string; type: string; bytes: Uint8Array } | { ok: false; error: string }> {
  if (file.size === 0) return { ok: false, error: `"${file.name}" is empty.` };
  if (file.size > MAX_PHOTO_BYTES) {
    return { ok: false, error: `"${file.name}" is ${(file.size / 1024 / 1024).toFixed(1)} MB. Photos must be 1 MB or smaller.` };
  }
  const bytes = new Uint8Array(await file.arrayBuffer());
  const b = bytes;
  if (b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff) return { ok: true, ext: "jpg", type: "image/jpeg", bytes };
  if (b[0] === 0x89 && b[1] === 0x50 && b[2] === 0x4e && b[3] === 0x47) return { ok: true, ext: "png", type: "image/png", bytes };
  if (b[0] === 0x52 && b[1] === 0x49 && b[2] === 0x46 && b[3] === 0x46 && b[8] === 0x57 && b[9] === 0x45 && b[10] === 0x42 && b[11] === 0x50) {
    return { ok: true, ext: "webp", type: "image/webp", bytes };
  }
  return { ok: false, error: `"${file.name}" is not a JPG, PNG or WebP image.` };
}

/** Validate every photo first, then upload them. Returns URLs or an error message. */
export async function uploadPhotos(files: File[], id: string): Promise<{ urls: string[] } | { error: string }> {
  const checked = [];
  for (const f of files) {
    const r = await checkPhoto(f);
    if (!r.ok) return { error: r.error };
    checked.push(r);
  }
  const urls: string[] = [];
  for (let i = 0; i < checked.length; i++) {
    const c = checked[i];
    const blob = await put(`community/images/${id}-${i + 1}.${c.ext}`, Buffer.from(c.bytes), {
      access: "public",
      contentType: c.type,
      addRandomSuffix: true,
    });
    urls.push(blob.url);
  }
  return { urls };
}

export function photoFiles(form: FormData, field: string, max: number): File[] | { error: string } {
  const files = form.getAll(field).filter((v): v is File => typeof v !== "string" && v.size > 0);
  if (files.length > max) return { error: `You can upload up to ${max} photo${max > 1 ? "s" : ""}.` };
  return files;
}

const path = (kind: Kind, status: Status, id: string) => `community/${kind}/${status}/${id}.json`;

export async function saveSubmission(kind: Kind, record: { id: string }) {
  await put(path(kind, "pending", record.id), JSON.stringify(record), {
    access: "public",
    contentType: "application/json",
    addRandomSuffix: false,
    allowOverwrite: true,
  });
}

export async function listSubmissions<T extends { id: string; createdAt: string }>(kind: Kind, status: Status): Promise<T[]> {
  const out: T[] = [];
  let cursor: string | undefined;
  do {
    const page = await list({ prefix: `community/${kind}/${status}/`, cursor, limit: 1000 });
    const items = await Promise.all(
      page.blobs.map(async (b) => {
        try {
          const res = await fetch(b.url, { cache: "no-store" });
          return res.ok ? ((await res.json()) as T) : null;
        } catch {
          return null;
        }
      })
    );
    for (const it of items) if (it) out.push(it);
    cursor = page.cursor;
  } while (cursor);
  return out.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export async function getApproved<T>(kind: Kind, id: string): Promise<T | null> {
  if (!/^[0-9a-z-]{6,40}$/.test(id)) return null;
  const page = await list({ prefix: path(kind, "approved", id), limit: 1 });
  const b = page.blobs[0];
  if (!b) return null;
  const res = await fetch(b.url, { cache: "no-store" });
  return res.ok ? ((await res.json()) as T) : null;
}

export async function approve(kind: Kind, id: string) {
  const from = path(kind, "pending", id);
  await copy(from, path(kind, "approved", id), {
    access: "public",
    contentType: "application/json",
    addRandomSuffix: false,
    allowOverwrite: true,
  });
  await del(from);
}

/** Delete a submission (pending or approved) and its photos. */
export async function remove(kind: Kind, status: Status, id: string) {
  const p = path(kind, status, id);
  const page = await list({ prefix: p, limit: 1 });
  const b = page.blobs[0];
  if (!b) return;
  try {
    const res = await fetch(b.url, { cache: "no-store" });
    const rec = (await res.json()) as { coverUrl?: string | null; photoUrls?: string[] };
    const photos = [...(rec.photoUrls ?? []), ...(rec.coverUrl ? [rec.coverUrl] : [])];
    if (photos.length) await del(photos);
  } catch {
    /* photos may already be gone */
  }
  await del(p);
}

export function adminAuthorized(request: Request): boolean {
  const expected = process.env.ADMIN_PASSWORD;
  const given = request.headers.get("x-admin-password") ?? "";
  if (!expected || given.length !== expected.length) return false;
  let diff = 0;
  for (let i = 0; i < expected.length; i++) diff |= expected.charCodeAt(i) ^ given.charCodeAt(i);
  return diff === 0;
}
