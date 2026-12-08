import { build } from "esbuild";
import { cp, mkdir, readdir, readFile, writeFile } from "node:fs/promises";
import path from 'path'
import wrapPlugin from "./wrapPlugin.mjs";

const PATH_INTEGRATIONS = 'src/integrations'

await mkdir("dist", { recursive: true });

const integrationDirNames = (await readdir(PATH_INTEGRATIONS, { withFileTypes: true }))
  .filter(entry => entry.isDirectory())
  .map(entry => entry.name);

const extraHostPermissions = []
const extraContentScripts = []

for (const dirName of integrationDirNames) {
  const config = JSON.parse(await readFile(path.join(PATH_INTEGRATIONS, dirName, 'config.json'), 'utf8'))

  console.debug(`integration`, dirName, config.patterns)

  extraHostPermissions.push(...config.patterns)

  extraContentScripts.push({
    matches: config.patterns,
    js: [`integrations/${dirName}/index.js`]
  })
}

const browserNames = ['chrome', 'firefox']

for (const browserName of browserNames) {
  await cp("manifest.json", path.join("dist", browserName, "manifest.json"));

  const browserManifest = JSON.parse(await readFile(`manifest.json.${browserName}`, 'utf8'))

  const manifest = JSON.parse(await readFile(path.join('dist', browserName, 'manifest.json'), 'utf8'))
  const newManifest = {
    ...manifest,
    host_permissions: manifest.host_permissions.concat(extraHostPermissions),
    content_scripts: manifest.content_scripts.concat(extraContentScripts),
    ...browserManifest
  }
  await writeFile(path.join('dist', browserName, 'manifest.json'), JSON.stringify(newManifest, null, '  '))

  const extraEntryPoints = integrationDirNames.reduce((obj, dirName) => ({
    ...obj,
    [path.join('integrations', dirName, 'index')]: `wrap:${path.join(PATH_INTEGRATIONS, dirName, 'index.ts')}`
  }), {})

  console.debug(`extraEntryPoints`, extraEntryPoints)

  const outDir = path.join("dist", browserName)

  await build({
    entryPoints: {
      background: "src/background.ts",
      'page-script': "src/page-script.ts",
      ...extraEntryPoints
    },
    bundle: true,
    outdir: outDir,
    target: "es2022",
    format: "iife", // content scripts can't be ES modules
    define: browserName === "chrome" ? { browser: "chrome" } : {},
    plugins: [wrapPlugin]
  });

  console.log(`Outputted to ${outDir}`)
}