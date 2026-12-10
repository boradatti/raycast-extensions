import { tmpdir } from "node:os";
import { join } from "node:path";

export function getOutputDirectory(preferences: Preferences) {
  return preferences.outputDirectory || join(tmpdir(), "copy-paste-as-file");
}
