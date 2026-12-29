// Add a verified companion to a separate, clean staging tree before psidk build.
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { copyFile, mkdir, readFile, rm, writeFile } from "node:fs/promises";
const [, , zip, directory] = process.argv;
if (!zip || !directory) throw Error("Use node stage-release.mjs signed.zip new-source-directory");
const source = fileURLToPath(new URL("../",import.meta.url));
const out = resolve(directory);
if ((await readFile(join(source, "app.toml"))).length === 0) throw Error("Missing app manifest");
await mkdir(out);
try {
  const project = execFileSync("git",["archive","HEAD"],{cwd:source});
  execFileSync("tar", ["-xf","-","-C",out],{input:project});
  const target = join(out, "site", "Psibase-AI-macOS.zip");
  await copyFile(zip,target);
  execFileSync("/bin/bash",[join(source,"apple","verify-release.sh"),target],{stdio:"inherit"});
  const bytes = await readFile(target);
  const metadata = {size:(bytes.length/1e6).toFixed(1),sha256:createHash("sha256").update(bytes).digest("hex")};
  await writeFile(join(out,"ui","apple-release.ts"),"export const appleRelease = "+JSON.stringify(metadata)+";\n");
} catch (error) {
  await rm(out,{recursive:true,force:true});
  throw error;
}
