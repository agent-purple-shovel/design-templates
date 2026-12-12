import { test } from "node:test";
import assert from "node:assert/strict";
import {
  mkdtempSync,
  rmSync,
  mkdirSync,
  writeFileSync,
  symlinkSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { collect, validateImports } from "./catalogue.mjs";
test("reject dependencies outside the template", () => {
  for (const code of [
    "import 'axios'",
    "import '../../other/src/App'",
    "import(foo)",
    "export * from '/outside'",
  ]) {
    assert.throws(() => validateImports("src/App.tsx", code, []));
  }
});
test("only portable Studio files are packaged", (t) => {
  const root = mkdtempSync(join(tmpdir(), "catalogue-"));
  t.after(() => rmSync(root, { recursive: true, force: true }));
  const dir = join(root, "sample");
  mkdirSync(dir + "/src", { recursive: true });
  writeFileSync(
    dir + "/template.json",
    JSON.stringify({
      name: "Sample",
      description: "Example",
      category: "Demo",
    }),
  );
  assert.throws(() => collect(root), /Missing src/);
  const entry = dir + "/src/App.tsx";
  writeFileSync(entry, "export default ()=>null");
  assert.deepEqual(Object.keys(JSON.parse(collect(root)[0].source).files), [
    "src/App.tsx",
  ]);
  writeFileSync(entry, " ".repeat(262145));
  assert.throws(() => collect(root), /size limit/);
  writeFileSync(entry, "export default ()=>null");
  symlinkSync("../template.json", dir + "/src/link.ts");
  assert.throws(() => collect(root), /Invalid source/);
});
