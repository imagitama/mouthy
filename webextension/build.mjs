import { build } from "esbuild";
import { createWriteStream } from 'node:fs'
import { cp, mkdir, readdir, readFile, writeFile, rm } from "node:fs/promises";
import path from 'path'
import wrapPlugin from "./wrapPlugin.mjs";
import dotenv from 'dotenv'
import { ZipArchive } from 'archiver';
import { pipeline } from 'stream/promises';

dotenv.config()

const isDev = process.argv.includes('--dev')
const isBeta = process.argv.includes('--beta')
const betaVersion = process.env.BETA_VERSION || null

if (isBeta && !betaVersion) throw new Error('In beta but no BETA_VERSION')

if (isDev) console.debug(`\n### DEVELOPMENT MODE ###\n`)
if (betaVersion) console.debug(`### BETA VERSION: ${betaVersion} ###\n`)

const PATH_INTEGRATIONS = 'src/integrations'

await rm('dist', { recursive: true, force: true });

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

export async function createZip(outputPath, dir) {
  const archive = new ZipArchive({ zlib: { level: 9 } });

  archive.directory(dir, false); // false = contents at zip root - no wrapper folder
  archive.finalize(); // don't await - pipeline consumes the stream

  await pipeline(archive, createWriteStream(outputPath));
  return archive.pointer(); // total bytes
}

const browserNames = ['chrome', 'firefox']

for (const browserName of browserNames) {
  await cp("manifest.json", path.join("dist", browserName, "manifest.json"));

  const browserManifest = JSON.parse(await readFile(`manifest.json.${browserName}`, 'utf8'))

  const manifest = JSON.parse(await readFile(path.join('dist', browserName, 'manifest.json'), 'utf8'))
  const version = betaVersion ? `${manifest.version}.${betaVersion}` : manifest.version
  const newManifest = {
    ...manifest,
    name: `${manifest.name}${isDev ? ` DEV` : ''}${betaVersion ? ` BETA` : ''}`,
    version,
    host_permissions: manifest.host_permissions.concat(extraHostPermissions).concat(isDev ? ['http://localhost/*'] : []),
    content_scripts: manifest.content_scripts.concat(extraContentScripts).map(scriptInfo => isDev && scriptInfo.matches.find(item => item.includes('mouthy.work')) ? ({
      ...scriptInfo,
      matches: scriptInfo.matches.concat(['http://localhost/*'])
    }) : scriptInfo),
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

  const zipPath = path.join("dist", `mouthy-${version}_${browserName}${isBeta ? '_beta' : ''}${isDev ? '_dev' : ''}.zip`)

  await createZip(zipPath, outDir)
}