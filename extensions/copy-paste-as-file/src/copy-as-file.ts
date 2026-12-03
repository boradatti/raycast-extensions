import { Clipboard, getSelectedText, LaunchProps, showHUD } from "@raycast/api";
import { showFailureToast } from "@raycast/utils";
import { basename } from "node:path";
import { createTextFile } from "./utils/create-text-file";

export default async function command({ arguments: args }: LaunchProps<{ arguments: Arguments.CopyAsFile }>) {
  try {
    const text = await getSelectedText();

    const file = await createTextFile(text, args);
    await Clipboard.copy({ file });
    await showHUD(`Copied ${basename(file)}`);
  } catch (error) {
    await showFailureToast(error, { title: "Could not copy as file" });
  }
}
