import { getPreferenceValues } from "@raycast/api";
import { randomBytes } from "node:crypto";
import { mkdir, mkdtemp, rename, rm, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { getOutputDirectory } from "./output-directory";

export async function createTextFile(text: string, overrides: { name?: string; extension?: string } = {}) {
  const preferences = getPreferenceValues<Preferences>();
  const defaultName = preferences.defaultFileName.trim();
  const name = overrides.name?.trim() || defaultName;
  const extension = (overrides.extension?.trim() || preferences.fileExtension.trim()).replace(/^\./, "");
  if ([name, extension].some((part) => !part || /^[.]+$|[\\/<>:"|?*\0]/.test(part))) {
    throw new Error("Enter a valid file name and extension without path separators.");
  }

  const directory = getOutputDirectory(preferences);
  await mkdir(directory, { recursive: true, mode: 0o700 });

  const suffixMode = preferences.randomSuffixMode;
  if (suffixMode === "always" || (suffixMode === "default-name" && name === defaultName)) {
    for (;;) {
      const suffix = randomBytes(4).toString("hex");
      const file = join(directory, `${name}.${suffix}.${extension}`);
      try {
        await writeFile(file, text, { flag: "wx", mode: 0o600 });
        return file;
      } catch (error) {
        if ((error as NodeJS.ErrnoException).code !== "EEXIST") throw error;
      }
    }
  }

  // Publish the complete file in one rename so readers never see a partial overwrite.
  const file = join(directory, `${name}.${extension}`);
  const stagingDirectory = await mkdtemp(join(directory, ".copy-paste-"));
  try {
    const stagedFile = join(stagingDirectory, "contents");
    await writeFile(stagedFile, text, { mode: 0o600 });
    await rename(stagedFile, file);
    return file;
  } finally {
    await rm(stagingDirectory, { recursive: true, force: true });
  }
}
