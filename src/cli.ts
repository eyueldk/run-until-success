#!/usr/bin/env node
import { run } from "cmd-ts";
import { cli } from "./command.ts";

await run(cli, process.argv.slice(2));
