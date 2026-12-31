// Enforces the prose rules from docs/agents/writing.md that no linter covers: no em dashes and no numbered Markdown headings.
import { execFileSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";

const EM_DASH = "\u2014";
const TEXT_FILE_PATTERN = /\.(?:md|ts|js|mjs|svelte|json|ya?ml|toml)$/u;
const NUMBERED_HEADING_PATTERN = /^#{1,6}\s+\d+[.):]\s/u;
const CODE_FENCE_PATTERN = /^\s*(?:```|~~~)/u;
const THIS_FILE = "scripts/check-text.ts";

type Violation = { readonly file: string; readonly line: number; readonly message: string };

function listTrackedTextFiles(): readonly string[] {
  const output = execFileSync("git", ["ls-files", "-z", "--cached", "--others", "--exclude-standard"], {
    encoding: "utf8",
  });
  return output.split("\0").filter((file) => TEXT_FILE_PATTERN.test(file) && file !== THIS_FILE && existsSync(file));
}

function findViolations(file: string): readonly Violation[] {
  const violations: Violation[] = [];
  const isMarkdown = file.endsWith(".md");
  let insideFence = false;

  const lines = readFileSync(file, "utf8").split(/\r?\n/u);
  for (const [index, text] of lines.entries()) {
    const line = index + 1;
    if (text.includes(EM_DASH)) {
      violations.push({ file, line, message: "Unicode em dash; use commas, colons, semicolons, or parentheses." });
    }
    if (!isMarkdown) continue;
    if (CODE_FENCE_PATTERN.test(text)) insideFence = !insideFence;
    else if (!insideFence && NUMBERED_HEADING_PATTERN.test(text)) {
      violations.push({ file, line, message: "Markdown heading contains an ordering number." });
    }
  }
  return violations;
}

function main(): void {
  const violations = listTrackedTextFiles().flatMap((file) => findViolations(file));
  for (const { file, line, message } of violations) {
    process.stderr.write(`${file}:${line}: ${message}\n`);
  }
  if (violations.length > 0) process.exitCode = 1;
}

main();
