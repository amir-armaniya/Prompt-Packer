# Prompt-Packer

A CLI utility that packs your entire codebase into a single, LLM-friendly Markdown file — optimized for AI-driven development and context window management.

## Why?

When working with LLMs to refactor or understand code, pasting individual files is tedious. Sending the entire project bloats the context window with irrelevant data like lockfiles, binaries, and `node_modules`.

`prompt-packer` solves this by scanning your project, filtering out noise, and compiling your source code into a structured Markdown bundle ready to paste into ChatGPT, Claude, or any LLM.

## Features

- **Ghost Files** — Use a `.packignore` file to hide file contents while keeping them visible in the project tree. The LLM sees the architecture without burning tokens on irrelevant content.
- **Auto-Filtering** — Automatically excludes `node_modules`, `.git`, `dist`, `build`, lockfiles, binaries, and other system junk.
- **ASCII Project Tree** — Generates a visual directory tree so the AI understands your project structure at a glance.
- **Token Estimation** — Reports approximate token count so you know what you're sending before you paste it.
- **Custom Ignore Patterns** — `.packignore` works just like `.gitignore` for granular control over what gets packed.

## Installation

```bash
npm install -g prompt-packer
```

Or run directly with `npx`:

```bash
npx prompt-packer
```

## Usage

```bash
# Pack the current directory
pack

# Pack a specific directory
pack ./my-project

# Specify output filename
pack ./my-project -o context.md
```

### CLI Options

| Option | Description | Default |
|---|---|---|
| `[path]` | Directory to scan | `.` (current directory) |
| `-o, --output <filename>` | Output filename | `prompt_bundle.md` |

## Ghost Files

Ghost files give the LLM architectural awareness without consuming your token budget.

Create a `.packignore` file in your project root (uses `.gitignore` syntax):

```
*.test.js
__snapshots__
fixtures/
large-dataset.json
```

Files matching these patterns appear in the project tree but their content is replaced with a placeholder:

```xml
<file path="large-dataset.json">
// [SECURED ASSET]
// Content hidden via .packignore
// File Size: 15.2 MB
</file>
```

## Output Structure

The generated bundle includes:

1. **Stats summary** — active file count, ghost file count
2. **Project tree** — full directory visualization
3. **File contents** — all active files wrapped in `<file>` tags with syntax-highlighted code blocks

## Example Output

```
# Context Bundle

> **Stats:** 24 Active Files | 5 Ghost Files
> **Note:** Ghost files are listed but content is hidden for security.

## Project Structure
```text
├── src/
│   ├── index.js
│   └── utils.js
├── package.json
└── README.md
```

## File Contents
<file path="src/index.js">
```js
// your code here
```
</file>
```

## License

MIT
