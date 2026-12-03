import { Clipboard, getSelectedText, LaunchProps, showHUD } from "@raycast/api";
import { basename } from "node:path";
import { createTextFile } from "./utils/create-text-file";

export default async function command({ arguments: args }: LaunchProps<{ arguments: Arguments.CopyAsFile }>) {
  try {
    const text = await getSelectedText();
    if (!text) throw new Error("Select some text first.");

    const file = await createTextFile(text, args);
    await Clipboard.copy({ file });
    await showHUD(`Copied ${basename(file)}`);
  } catch (error) {
    await showHUD(`Could not copy as file: ${error instanceof Error ? error.message : String(error)}`);
  }
}
