import { Clipboard } from "@raycast/api";
import { execFile } from "node:child_process";
import { promisify } from "node:util";
import { createTextFile } from "./create-text-file";

const readPasteboard = `
  ObjC.import("AppKit");
  function run() {
    const board = $.NSPasteboard.generalPasteboard;
    if (board.isNil()) throw new Error("Could not access the macOS pasteboard.");
    const types = board.types;
    if (types.isNil() || types.containsObject($.NSPasteboardTypeFileURL)) return;
    const text = board.stringForType($.NSPasteboardTypeString);
    if (!text.isNil()) {
      $.NSFileHandle.fileHandleWithStandardOutput.writeData(text.dataUsingEncoding($.NSUTF8StringEncoding));
    }
  }
`;

export async function createClipboardFile(overrides: { name?: string; extension?: string }) {
  if (process.platform === "darwin") {
    const { stdout } = await promisify(execFile)("/usr/bin/osascript", ["-l", "JavaScript", "-e", readPasteboard], {
      maxBuffer: Infinity,
    });
    if (stdout) return createTextFile(stdout, overrides);
  }

  // Raycast exposes the current clipboard item and up to five previous items.
  for (let offset = 0; offset <= 5; offset++) {
    const item = await Clipboard.read({ offset });
    if (item?.text && !item.file) return createTextFile(item.text, overrides);
  }
  throw new Error("No recent clipboard text found.");
}
