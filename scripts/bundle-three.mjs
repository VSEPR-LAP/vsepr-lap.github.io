import { build } from "esbuild";
import { mkdirSync, statSync } from "node:fs";
import { dirname, resolve } from "node:path";

const outFile = resolve("assets/vendor/three-bundle.min.js");
mkdirSync(dirname(outFile), { recursive: true });

const entrySource = `
export {
  AmbientLight,
  BufferGeometry,
  CanvasTexture,
  Color,
  CylinderGeometry,
  DirectionalLight,
  DoubleSide,
  Group,
  HemisphereLight,
  LatheGeometry,
  Line,
  LineBasicMaterial,
  Mesh,
  MeshBasicMaterial,
  MeshPhongMaterial,
  MeshStandardMaterial,
  PerspectiveCamera,
  Quaternion,
  Scene,
  SphereGeometry,
  Sprite,
  SpriteMaterial,
  Vector2,
  Vector3,
  WebGLRenderer
} from "three";
`;

await build({
  stdin: {
    contents: entrySource,
    resolveDir: process.cwd(),
    loader: "js"
  },
  bundle: true,
  minify: true,
  format: "esm",
  target: ["es2020"],
  outfile: outFile
});

const sizeKb = (statSync(outFile).size / 1024).toFixed(1);
console.log(`Bundled Three.js ESM subset to ${outFile} (${sizeKb} KB)`);
