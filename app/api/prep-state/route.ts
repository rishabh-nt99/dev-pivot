import { promises as fs } from "node:fs";
import path from "node:path";
import { getStore } from "@netlify/blobs";
import { NextResponse } from "next/server";

const DATA_DIR = path.join(process.cwd(), "data");
const FILE_PATH = path.join(DATA_DIR, "prep-state.json");
const BLOBS_STORE = "prep-state";
const BLOBS_KEY = "state";

async function ensureDir(): Promise<void> {
  await fs.mkdir(DATA_DIR, { recursive: true });
}

async function readState(): Promise<string | null> {
  if (process.env.NETLIFY) {
    try {
      const store = getStore(BLOBS_STORE);
      const value = await store.get(BLOBS_KEY, { type: "text" });
      return typeof value === "string" ? value : null;
    } catch {
      return null;
    }
  }
  try {
    await ensureDir();
    return await fs.readFile(FILE_PATH, "utf8");
  } catch {
    return null;
  }
}

export async function GET() {
  const value = await readState();
  return NextResponse.json({ value });
}

export async function PUT(req: Request) {
  const body = (await req.json()) as { value?: string };
  if (typeof body.value !== "string") {
    return NextResponse.json(
      { error: "Expected { value: string }" },
      { status: 400 }
    );
  }
  if (process.env.NETLIFY) {
    const store = getStore(BLOBS_STORE);
    await store.set(BLOBS_KEY, body.value);
  } else {
    await ensureDir();
    await fs.writeFile(FILE_PATH, body.value, "utf8");
  }
  return NextResponse.json({ ok: true });
}

export async function DELETE() {
  if (process.env.NETLIFY) {
    const store = getStore(BLOBS_STORE);
    await store.delete(BLOBS_KEY);
  } else {
    try {
      await fs.unlink(FILE_PATH);
    } catch {
      // File might not exist yet.
    }
  }
  return NextResponse.json({ ok: true });
}
