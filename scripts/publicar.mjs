#!/usr/bin/env node
/**
 * Publica los datos exportados desde el modo edición para que los vea todo el mundo.
 *
 * Uso:
 *   1. En la página: Personalizar → Exportar (descarga anuario-claret-92.json)
 *   2. En la terminal: npm run publicar -- anuario-claret-92.json
 *
 * El script escribe assets/js/datos.js con una versión nueva. Al cambiar la versión,
 * los navegadores que tenían datos viejos en localStorage cargan el contenido publicado.
 */
import { readFile, writeFile } from "node:fs/promises";
import { resolve } from "node:path";

const inputArg = process.argv[2];

if (!inputArg) {
  console.error("\nUso: npm run publicar -- anuario-claret-92.json\n");
  process.exit(1);
}

let raw;
try {
  raw = JSON.parse(await readFile(resolve(process.cwd(), inputArg), "utf8"));
} catch (error) {
  console.error(`\nNo se pudo leer «${inputArg}»: ${error.message}\n`);
  process.exit(1);
}

// Acepta tanto el JSON exportado directamente como el formato { version, data }.
const source =
  raw && typeof raw === "object" && raw.data && typeof raw.data === "object" && !Array.isArray(raw.profiles)
    ? raw.data
    : raw;

const required = ["profiles", "memories", "messages", "playlist"];
const missing = required.filter((key) => !Array.isArray(source && source[key]));

if (!source || typeof source !== "object" || missing.length) {
  console.error(`\nEl archivo no tiene el formato esperado. Faltan: ${missing.join(", ") || "datos"}\n`);
  process.exit(1);
}

const data = {
  version: `publicado-${new Date().toISOString()}`,
  profiles: source.profiles,
  memorial: Array.isArray(source.memorial) ? source.memorial : [],
  memories: source.memories,
  messages: source.messages,
  memorialMessages: Array.isArray(source.memorialMessages) ? source.memorialMessages : [],
  candles: Array.isArray(source.candles) ? source.candles : [],
  playlist: source.playlist
};

const serialized = JSON.stringify(data, null, 2)
  .replace(/\u2028/g, "\\u2028")
  .replace(/\u2029/g, "\\u2029");

const output = `/*
 * Contenido publicado del anuario Claret ’92.
 * Generado con «npm run publicar» el ${new Date().toISOString()}.
 * Puedes editarlo a mano o volver a exportar/importar desde la página.
 */
window.ANUARIO_DATA = ${serialized};
`;

await writeFile(resolve(process.cwd(), "assets/js/datos.js"), output, "utf8");

console.log("\n  Listo. assets/js/datos.js quedó actualizado con tu contenido.");
console.log("  Sube la carpeta completa a tu hosting (Netlify, Vercel, GitHub Pages, etc.).\n");
