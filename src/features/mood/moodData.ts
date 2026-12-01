// 家長端讀心情紀錄。家長模式每換一個分頁都會重算分頁上的紅點，
// 這裡先記住剛讀到的資料一小段時間，不用每次都把整個心情資料表重讀一遍。
import { listMoodEntries } from "../../db/repository";
import type { MoodEntry } from "../../types";

let cache: { at: number; entries: MoodEntry[] } | null = null;

/** maxAgeMs 內讀過就用記住的；0 = 一定重讀 */
export async function loadAllMoodEntries(maxAgeMs = 0): Promise<MoodEntry[]> {
  if (cache && Date.now() - cache.at <= maxAgeMs) return cache.entries;
  const entries = await listMoodEntries();
  cache = { at: Date.now(), entries };
  return entries;
}

/** 這支手機上剛種了花：下次一定重讀 */
export function forgetMoodEntries(): void {
  cache = null;
}
