import { getPreferenceValues, open } from "@raycast/api";
import { join, sep } from "node:path";
import { getOutputDirectory } from "./utils/output-directory";

export default async function command() {
  const folder = getOutputDirectory(getPreferenceValues<Preferences>());
  await open(
    `raycast://extensions/raycast/file-search/search-files?fallbackText=${encodeURIComponent(join(folder, sep))}`,
  );
}
