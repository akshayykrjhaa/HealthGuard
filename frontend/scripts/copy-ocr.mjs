// Puts the text-recognition files in public/ so screenshots are read without contacting another site.
import { copyFile, mkdir, readdir } from "node:fs/promises";
import path from "node:path";

const root = path.resolve(import.meta.dirname, "..");
const modules = path.join(root, "node_modules");
const target = path.join(root, "public", "ocr");

await mkdir(target, { recursive: true });
const coreDir = path.join(modules, "tesseract.js-core");
const coreFiles = (await readdir(coreDir)).filter((name) => /-lstm\.wasm(\.js)?$/.test(name));
await Promise.all([
  copyFile(path.join(modules, "tesseract.js", "dist", "worker.min.js"), path.join(target, "worker.min.js")),
  copyFile(path.join(modules, "@tesseract.js-data", "eng", "4.0.0_best_int", "eng.traineddata.gz"), path.join(target, "eng.traineddata.gz")),
  copyFile(path.join(modules, "@tesseract.js-data", "hin", "4.0.0_best_int", "hin.traineddata.gz"), path.join(target, "hin.traineddata.gz")),
  ...coreFiles.map((name) => copyFile(path.join(coreDir, name), path.join(target, name))),
]);
