import { Clipboard, LaunchProps, showHUD } from "@raycast/api";
import { basename } from "node:path";
import { createClipboardFile } from "./utils/create-clipboard-file";

export default async function command({
  arguments: args,
}: LaunchProps<{ arguments: Arguments.PushToClipboardAsFile }>) {
  try {
    const file = await createClipboardFile(args);
    await Clipboard.copy({ file });
    await showHUD(`Copied ${basename(file)}`);
  } catch (error) {
    await showHUD(`Could not copy clipboard text as file: ${error instanceof Error ? error.message : String(error)}`);
  }
}
