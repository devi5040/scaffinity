import assert from "node:assert/strict";
import { mkdir, mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import test, { type TestContext } from "node:test";
import { exportCommand } from "../src/commands/export";

async function exportTree(t: TestContext, files: string[], rules?: string) {
  const temp = await mkdtemp(path.join(tmpdir(), "scaffinity-ignore-"));
  t.after(() => rm(temp, { recursive: true, force: true }));
  const root = path.join(temp, "project");
  const output = path.join(temp, "blueprint.json");
  for (const name of files) {
    const file = path.join(root, name);
    await mkdir(path.dirname(file), { recursive: true });
    await writeFile(file, "");
  }
  if (rules !== undefined) {
    await writeFile(path.join(root, ".scaffinityignore"), rules);
  }
  await exportCommand(root, { output, ignore: ["*.bak"] });
  return JSON.parse(await readFile(output, "utf8"));
}

test("uses gitignore rules relative to the exported project", async (t) => {
  const tree = await exportTree(
    t,
    ["draft", "sub/draft", "local/x", "sub/local", "src/a.tmp", "src/keep.tmp", "readme.md"],
    "# local files\r\n/draft\r\nlocal/\r\nsrc/*.tmp\r\n!src/keep.tmp\r\n",
  );
  assert.deepEqual(tree, {
    sub: { draft: null, local: null },
    src: { "keep.tmp": null },
    "readme.md": null,
  });
});

test("combines project rules with defaults and CLI exclusions", async (t) => {
  const tree = await exportTree(
    t,
    [".env", "dist/a", "src/a.bak", "src/a.txt", "src/a.ts"],
    "*.txt\n",
  );
  assert.deepEqual(tree, { src: { "a.ts": null } });
});

test("exports without an ignore file as before", async (t) => {
  const tree = await exportTree(t, ["notes.bak", "debug.log", "src/a.ts"]);
  assert.deepEqual(tree, { src: { "a.ts": null } });
});
