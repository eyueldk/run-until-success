# `@eyueldk/run-until-success`

CLI that runs a command repeatedly until it exits with status **0** (or until a limit or interrupt).

Published as a **public** npm package under the `@eyueldk` scope.

**Repository:** [github.com/eyueldk/run-until-success](https://github.com/eyueldk/run-until-success)

## Install

```bash
npm install @eyueldk/run-until-success
```

Requires **Node.js ≥ 20.19**.

## Usage

```bash
run-until-success [options] -- <command> [args...]
```

Put a bare `--` before the child command when its arguments look like flags for this tool.

| Option | Description |
|--------|-------------|
| `--attempts <n>` | Maximum attempts (including the first). Omit for unlimited retries. |
| `--interval`, `-i <ms>` | Wait after a failed run before retrying (default: `1000`). |

### Examples

```bash
run-until-success --interval 2000 -- curl -f https://example.com
run-until-success --attempts 5 -- npm test
```

## Development

```bash
npm install
npm run build
npm run typecheck
node dist/cli.mjs --help
```

`npm publish` runs `prepublishOnly`, which builds `dist/` first.

## Publishing

This package is **public** (`publishConfig.access` is `public` in `package.json`).

1. Log in to npm and ensure you have publish rights to the `@eyueldk` scope.
2. Bump `version` in `package.json` as needed.
3. Run `npm publish` (no extra `--access` flag required).

## License

MIT — see [LICENSE](./LICENSE).
