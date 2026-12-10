import { openStore, putRecord } from "@freeappstore/sdk/persist";
import { type SlimeColor, type WaxColor } from "./colors";

export interface CompletionEntry {
  id: string;
  slime: SlimeColor;
  wax: WaxColor;
  score: number;
  date: number;
}

const STORE_NAME = "wax-collection";

async function getDb() {
  return openStore<CompletionEntry>(STORE_NAME, {
    version: 1,
    indexes: [{ keyPath: "date" }],
  });
}

export async function saveCompletion(entry: Omit<CompletionEntry, "id" | "date">) {
  const db = await getDb();
  if (!db.ok) return;
  const full: CompletionEntry = {
    ...entry,
    id: `${Date.now()}-${Math.random().toString(36).slice(2)}`,
    date: Date.now(),
  };
  await putRecord(db.store, full.id, full);
}

export async function loadCollection(): Promise<CompletionEntry[]> {
  const db = await getDb();
  if (!db.ok) return [];
  const result = await db.store.getAll();
  if (!result.ok) return [];
  return result.records as CompletionEntry[];
}
