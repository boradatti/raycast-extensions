import { Clipboard, getPreferenceValues, showHUD } from "@raycast/api";
import { showFailureToast } from "@raycast/utils";
import { lstat, readdir } from "node:fs/promises";
import { basename, join } from "node:path";
import { getOutputDirectory } from "./utils/output-directory";

async function findLatestPaste() {
  const directory = getOutputDirectory(getPreferenceValues<Preferences>());
  const entries = await readdir(directory).catch((error: NodeJS.ErrnoException) => {
    if (error.code === "ENOENT") return [];
    throw error;
  });

  let latest: { file: string; mtimeMs: number } | undefined;
  for (const entry of entries) {
    const file = join(directory, entry);
    const stats = await lstat(file).catch((error: NodeJS.ErrnoException) => {
      if (error.code === "ENOENT") return;
      throw error;
    });
    if (stats?.isFile() && (!latest || stats.mtimeMs > latest.mtimeMs)) {
      latest = { file, mtimeMs: stats.mtimeMs };
    }
  }

  if (!latest) throw new Error("No files found in the output folder.");
  return latest.file;
}

export default async function command() {
  try {
    const file = await findLatestPaste();
    await Clipboard.paste({ file });
    await showHUD(`Pasted ${basename(file)}`);
  } catch (error) {
    await showFailureToast(error, { title: "Could not paste latest file" });
  }
}
