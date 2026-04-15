## Learned User Preferences

- Prefer **Node** (not Bun) for this project’s runtime and tooling.
- Prefer a **small source layout** (on the order of two files—entry plus command logic) over many single-purpose modules.
- When using **cmd-ts**, rely on the tokenizer’s bare `--` / forced-positional behavior and put **`restPositionals` last** instead of manually splitting `argv` on `--`.
- npm scope for this package: **`@scriptmachine`**.

## Learned Workspace Facts

- Published-style package name: **`@scriptmachine/run-until-success`**; CLI binary **`run-until-success`** points at **`dist/cli.mjs`**; build uses **tsdown** with **`tsdown.config.ts`**.
- **Node** `engines`: **`>=20.19.0`** (aligned with tsdown/tooling expectations).
- GitHub repository: **`eyueldk/run-until-success`** (`https://github.com/eyueldk/run-until-success`).
- Source layout: **`src/cli.ts`** (entry / `run`) and **`src/command.ts`** (cmd-ts command and retry loop).
