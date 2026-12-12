import {
  readdirSync,
  readFileSync,
  statSync,
  writeFileSync,
  mkdirSync,
  lstatSync,
} from "node:fs";
import { posix } from "node:path";
const { join } = posix;
import { createHash } from "node:crypto";
import ts from "typescript";

export function validateImports(path, source, paths) {
  const tree = ts.createSourceFile(path, source, ts.ScriptTarget.Latest, true);
  function visit(node) {
    if (
      ts.isCallExpression(node) &&
      ["import", "require"].includes(node.expression.getText(tree))
    )
      throw Error("Use static imports in " + path);
    if (ts.isImportDeclaration(node) || ts.isExportDeclaration(node)) {
      const id = node.moduleSpecifier?.text;
      if (id && !["react", "lucide-react"].includes(id)) {
        const file = join(path, "..", id);
        if (
          !id.startsWith(".") ||
          !["", ".tsx", ".ts"].some((ext) => paths.includes(file + ext))
        )
          throw Error("Unsupported import " + id + " in " + path);
      }
    }
    ts.forEachChild(node, visit);
  }
  visit(tree);
}

export function collect(root = "templates") {
  return readdirSync(root)
    .sort()
    .map((slug) => {
      const dir = join(root, slug);
      if (
        !/^[a-z0-9][a-z0-9-]{0,63}$/.test(slug) ||
        !lstatSync(dir).isDirectory()
      )
        throw Error("Invalid template " + slug);
      const meta = join(dir, "template.json");
      if (!lstatSync(meta).isFile()) throw Error("Invalid metadata");
      const { name, description, category } = JSON.parse(
        readFileSync(meta, "utf8"),
      );
      if (
        ![name, description, category].every(
          (v) => typeof v === "string" && v.trim(),
        )
      )
        throw Error("Missing metadata in " + slug);
      const files = {};
      let total = 0;
      function walk(folder) {
        const base = join(dir, folder);
        if (!lstatSync(base).isDirectory())
          throw Error("Invalid directory " + base);
        for (const item of readdirSync(base, { withFileTypes: true }).sort(
          (a, b) => a.name.localeCompare(b.name, "en"),
        )) {
          const path = folder + "/" + item.name;
          if (!/^[\w-]+(\.(tsx?|css))?$/.test(item.name))
            throw Error("Invalid path " + path);
          if (item.isDirectory()) {
            walk(path);
            continue;
          }
          if (
            !item.isFile() ||
            !/\.(tsx?|css)$/.test(path) ||
            path === "src/main.tsx"
          )
            throw Error("Invalid source " + path);
          const size = statSync(join(dir, path)).size;
          total += size;
          if (
            size > 262144 ||
            total > 1048576 ||
            Object.keys(files).length >= 60
          )
            throw Error("Studio size limit exceeded in " + slug);
          files[path] = readFileSync(join(dir, path), "utf8");
        }
      }
      walk("src");
      if (!files["src/App.tsx"]) throw Error("Missing src/App.tsx in " + slug);
      for (const [path, source] of Object.entries(files)) {
        if (path.endsWith(".css")) {
          if (/@import|url\s*\(/i.test(source))
            throw Error("Use local styles only");
        } else validateImports(path, source, Object.keys(files));
      }
      const source = JSON.stringify({ entry: "src/App.tsx", files });
      const sha256 = createHash("sha256").update(source).digest("hex");
      return {
        record: {
          slug,
          name,
          description,
          category,
          sha256,
          source: slug + "/source.json",
          preview: slug + "/",
        },
        source,
      };
    });
}
if (import.meta.main) {
  const entries = collect();
  for (const { record, source } of entries) {
    mkdirSync("dist/" + record.slug, { recursive: true });
    writeFileSync("dist/" + record.source, source);
  }
  writeFileSync(
    "dist/catalogue.json",
    JSON.stringify(
      { version: 1, templates: entries.map((e) => e.record) },
      null,
      2,
    ),
  );
}
