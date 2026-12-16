/**
 * Reads the JSON list that LM Studio's command line tool prints.
 *
 * Why it is its own file: on 2026-12-16 `local.mjs doctor` told Kevin his four
 * models were not downloaded, with all four on disk. When LM Studio is asleep
 * the tool prints "Waking up LM Studio service..." on stderr. The runner joined
 * stderr to the end of stdout, the JSON no longer parsed, and the failure was
 * swallowed as an empty list. Pass stdout only, and treat null as "unknown".
 *
 * Usage: parseList(stdout) gives an array, or null when there is no list in it.
 */
export function parseList(stdout) {
  try {
    const list = JSON.parse(String(stdout).trim());
    return Array.isArray(list) ? list : null;
  } catch {
    return null;
  }
}
