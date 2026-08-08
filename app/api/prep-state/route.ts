import { promises as fs } from "node:fs";
import path from "node:path";
import { getStore } from "@netlify/blobs";
import { NextResponse } from "next/server";

const DATA_DIR = path.join(process.cwd(), "data");
const FILE_PATH = path.join(DATA_DIR, "prep-state.json");
const BLOBS_STORE = "prep-state";
const BLOBS_KEY = "state";
const IS_READ_ONLY_SERVERLESS_FS = process.cwd().startsWith("/var/task");
const SHOULD_TRY_BLOBS = Boolean(
  process.env.NETLIFY ||
    process.env.NETLIFY_LOCAL ||
    process.env.CONTEXT ||
    IS_READ_ONLY_SERVERLESS_FS
);
const CAN_USE_FILE_STORAGE = !IS_READ_ONLY_SERVERLESS_FS;

async function ensureDir(): Promise<void> {
  await fs.mkdir(DATA_DIR, { recursive: true });
}

function logError(message: string, error: unknown): void {
  console.error(`[prep-state] ${message}`, error);
}

async function readFromBlobs(): Promise<string | null> {
  const store = getStore(BLOBS_STORE);
  const value = await store.get(BLOBS_KEY, { type: "text" });
  return typeof value === "string" ? value : null;
}

async function readFromFile(): Promise<string | null> {
  await ensureDir();
  return await fs.readFile(FILE_PATH, "utf8");
}

async function readState(): Promise<string | null> {
  if (SHOULD_TRY_BLOBS) {
    try {
      return await readFromBlobs();
    } catch (error) {
      logError("Blob read failed", error);
    }
  }
  if (!CAN_USE_FILE_STORAGE) {
    return null;
  }
  try {
    return await readFromFile();
  } catch (error) {
    logError("File read failed", error);
    return null;
  }
}

export async function GET() {
  const value = await readState();
  return NextResponse.json({ value });
}

export async function PUT(req: Request) {
  let body: { value?: string };
  try {
    body = (await req.json()) as { value?: string };
  } catch (error) {
    logError("Invalid JSON payload", error);
    return NextResponse.json({ error: "Invalid JSON payload" }, { status: 400 });
  }
  if (typeof body.value !== "string") {
    return NextResponse.json(
      { error: "Expected { value: string }" },
      { status: 400 }
    );
  }
  if (SHOULD_TRY_BLOBS) {
    try {
      const store = getStore(BLOBS_STORE);
      await store.set(BLOBS_KEY, body.value);
      return NextResponse.json({ ok: true, storage: "blobs" });
    } catch (error) {
      logError("Blob write failed", error);
      if (!CAN_USE_FILE_STORAGE) {
        return NextResponse.json(
          { error: "Blob storage write failed and file storage is unavailable" },
          { status: 500 }
        );
      }
    }
  }
  if (!CAN_USE_FILE_STORAGE) {
    return NextResponse.json({ error: "File storage unavailable" }, { status: 500 });
  }
  try {
    await ensureDir();
    await fs.writeFile(FILE_PATH, body.value, "utf8");
    return NextResponse.json({ ok: true, storage: "file" });
  } catch (error) {
    logError("File write failed", error);
    return NextResponse.json({ error: "File storage write failed" }, { status: 500 });
  }
}

export async function DELETE() {
  if (SHOULD_TRY_BLOBS) {
    try {
      const store = getStore(BLOBS_STORE);
      await store.delete(BLOBS_KEY);
      return NextResponse.json({ ok: true, storage: "blobs" });
    } catch (error) {
      logError("Blob delete failed", error);
      if (!CAN_USE_FILE_STORAGE) {
        return NextResponse.json(
          { error: "Blob storage delete failed and file storage is unavailable" },
          { status: 500 }
        );
      }
    }
  }
  if (!CAN_USE_FILE_STORAGE) {
    return NextResponse.json({ error: "File storage unavailable" }, { status: 500 });
  }
  try {
    await fs.unlink(FILE_PATH);
  } catch {
    // File might not exist yet.
  }
  return NextResponse.json({ ok: true, storage: "file" });
}
