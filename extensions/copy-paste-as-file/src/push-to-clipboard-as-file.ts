import { Clipboard, LaunchProps, showHUD } from "@raycast/api";
import { showFailureToast } from "@raycast/utils";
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
    await showFailureToast(error, { title: "Could not copy clipboard text as file" });
  }
}
