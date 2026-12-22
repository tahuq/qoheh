// Schema ref checks for XML documents (typescript, single file, no dependencies)
import { readFileSync } from "node:fs";

export interface Finding {
  unit: number;
  line: number;
  message: string;
}

const XSI_NS = "http://www.w3.org/2001/XMLSchema-instance";
const ROOT = /<([A-Za-z_][\w:.-]*)((?:[^>"']|"[^"]*"|'[^']*')*)>/;

function mask(text: string): string {
  return text.replace(/<!--[\s\S]*?-->|<\?[\s\S]*?\?>|<!DOCTYPE[^>]*>/gi, (m) => m.replace(/[^\n]/g, " "));
}

function attributes(src: string): Map<string, string> {
  const map = new Map<string, string>();
  for (const m of src.matchAll(/([\w:.-]+)\s*=\s*(?:"([^"]*)"|'([^']*)')/g)) {
    map.set(m[1] ?? "", m[2] ?? m[3] ?? "");
  }
  return map;
}

function scan(text: string): Finding[] {
  const masked = mask(text);
  const root = ROOT.exec(masked);
  if (root === null) {
    return [{ unit: 1, line: 1, message: "no root element found" }];
  }
  const line = masked.slice(0, root.index).split("\n").length;
  const attrs = attributes(root[2] ?? "");
  const loc = attrs.get("xsi:schemaLocation");
  const noNs = attrs.get("xsi:noNamespaceSchemaLocation");
  const out: Finding[] = [];
  if (loc === undefined && noNs === undefined) {
    out.push({ unit: 1, line, message: `<${root[1]}> has no schema reference` });
    return out;
  }
  const declared = attrs.get("xmlns:xsi");
  if (declared === undefined) {
    out.push({ unit: 1, line, message: "xsi attributes are used but xmlns:xsi is not declared" });
  } else if (declared !== XSI_NS) {
    out.push({ unit: 1, line, message: `xmlns:xsi is bound to ${declared}, expected ${XSI_NS}` });
  }
  if (noNs !== undefined && noNs.trim() === "") {
    out.push({ unit: 1, line, message: "xsi:noNamespaceSchemaLocation is empty" });
  }
  if (loc !== undefined) {
    const tokens = loc.trim().split(/\s+/).filter((t) => t !== "");
    if (tokens.length === 0 || tokens.length % 2 !== 0) {
      out.push({ unit: 1, line, message: `xsi:schemaLocation needs namespace and location pairs, found ${tokens.length} tokens` });
    } else {
      const namespaces = new Set<string>();
      for (const [k, v] of attrs) {
        if (k === "xmlns" || k.startsWith("xmlns:")) {
          namespaces.add(v);
        }
      }
      for (let i = 0; i < tokens.length; i += 2) {
        const ns = tokens[i] ?? "";
        if (!namespaces.has(ns)) {
          out.push({ unit: 1, line, message: `schema location given for undeclared namespace ${ns}` });
        }
      }
    }
  }
  return out;
}

export function check(text: string): Finding[] {
  return scan(text).sort((a, b) => {
    if (a.line !== b.line) {
      return a.line - b.line;
    }
    return a.message < b.message ? -1 : a.message > b.message ? 1 : 0;
  });
}

const NAME = "qoheh";

function render(f: Finding, file: string): string {
  return `${file}:${f.line}: ${f.message}`;
}

export function run(args: string[]): number {
  const file = args[0];
  if (args.length !== 1 || file === undefined || file.startsWith("--")) {
    console.error("usage: qoheh FILE");
    return 2;
  }
  let text: string;
  try {
    text = readFileSync(file, "utf8");
  } catch {
    console.error(`${NAME}: cannot read ${file}`);
    return 2;
  }
  const findings = check(text);
  if (findings.length === 0) {
    console.log(`${NAME}: ok`);
    return 0;
  }
  for (const f of findings) {
    console.log(render(f, file));
  }
  return 1;
}
