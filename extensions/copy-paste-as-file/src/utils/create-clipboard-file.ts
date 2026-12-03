import { Clipboard } from "@raycast/api";
import { createTextFile } from "./create-text-file";

export async function createClipboardFile(overrides: { name?: string; extension?: string }) {
  // Raycast exposes the current clipboard item and up to five previous items.
  for (let offset = 0; offset <= 5; offset++) {
    const item = await Clipboard.read({ offset });
    if (item?.text && !item.file) return createTextFile(item.text, overrides);
  }
  throw new Error("No recent clipboard text found.");
}
