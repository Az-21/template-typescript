# Writing Guide

## Line Wrapping

Never hard-wrap a running sentence to honor a line length limit. Use cohesive paragraphs for prose, including Markdown, documentation files, commit descriptions, and harness output, and keep each paragraph on one line. For code comments, prefer one complete sentence per line and group related sentences in the same comment block.

## Code Comments

- Use active voice and be concise.
- Never leave a code comment that refers to a previous buggy state.
- Remove comments that merely restate nearby code; retain comments that explain contracts, invariants, decisions, or non-obvious behavior.

## Documentation Rules

- All Markdown heading levels MUST use Title Case in Chicago/AP style. Headings MUST NOT contain ordering numbers.
- Authored documentation and comments SHOULD use ASCII characters for portable rendering and MUST NOT use the Unicode em dash. Sentences needing emphasis or interruption MUST use commas, colons, semicolons, parentheses, or be rewritten. Literal non-ASCII data MAY be retained when necessary to document or test its handling.
- The `check:text` script rejects em dashes and numbered headings; Title Case and ASCII preference are not machine-checked and remain the author's responsibility.
