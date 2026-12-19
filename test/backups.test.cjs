const assert = require('node:assert/strict')
const { lstatSync, readFileSync, readdirSync } = require('node:fs')
const fs = require('node:fs/promises')
const { dirname, join } = require('node:path')
const test = require('node:test')

// The SDK uses absolute paths. Refuse to load the hooks until those paths are
// inside the empty tmpfs that npm test creates in a private namespace.
const root = '/media/startos'
const sandboxRequired = 'Run npm test to create the disposable backup sandbox'
assert.equal(process.pid, 1, sandboxRequired)
const mounts = readFileSync('/proc/self/mountinfo', 'utf8')
  .trim()
  .split('\n')
  .map((line) => {
    const [mount, filesystem] = line.split(' - ')
    const [, , , , path, options] = mount.split(' ')
    return { path, options: options.split(','), type: filesystem.split(' ')[0] }
  })
assert(
  mounts.some(({ path, options }) => path === '/' && options.includes('ro')),
  sandboxRequired,
)
assert(
  mounts.some(({ path, type }) => path === '/media' && type === 'tmpfs'),
  sandboxRequired,
)
assert(!mounts.some(({ path }) => path.startsWith('/media/')), sandboxRequired)
assert(lstatSync(root).isDirectory(), sandboxRequired)
assert.deepEqual(readdirSync(root), [], sandboxRequired)

// Load the package's TypeScript directly with the SDK's existing compiler.
// The hooks and rsync run unchanged.
const ts = require('typescript')
require.extensions['.ts'] = (module, filename) => {
  const { outputText } = ts.transpileModule(readFileSync(filename, 'utf8'), {
    compilerOptions: {
      module: ts.ModuleKind.CommonJS,
      target: ts.ScriptTarget.ES2022,
    },
  })
  module._compile(outputText, filename)
}
const { createBackup, restoreInit } = require('../startos/backups.ts')

const volumes = join(root, 'volumes')
const backup = join(root, 'backup/volumes')
const otherTarget = join(root, 'other-target/volumes')
const client = 'userdir/.walletwasabi/client'
const stores = client + '/BitcoinStore'
const durableFiles = {
  'main/start9/config.yaml': 'title: Synthetic package configuration\n',
  'main/.cache/keep': 'same path on the other volume',
  'userdir/.config/openbox/settings': 'desktop preferences',
  'userdir/.config/.cache/keep': 'nested desktop cache control',
  [client + '/Wallets/Demo.json']: '{"Labels":["synthetic label"]}',
  [client + '/Config.json']: '{"Example":"application setting"}',
  [client + '/UiConfig.json']: '{"Example":"UI setting"}',
  [stores + '/Main/Mempool/Transactions.sqlite']:
    'unconfirmed transaction fixture',
  [stores + '/Main/ConfirmedTransactions/v1/Transactions.sqlite']:
    'confirmed transaction fixture',
  [stores + '/Main/IndexStore-neighbor/keep']: 'near-match control',
  [stores + '/TestNet/ConfirmedTransactions/v1/Transactions.sqlite']:
    'testnet transaction fixture',
}
const cacheFiles = {
  'userdir/.cache/desktop-resource': 'desktop cache',
  [stores + '/Main/Blocks/block']: 'mainnet downloaded block',
  [stores + '/Main/IndexStore/IndexStore.sqlite']: 'mainnet compact filters',
  [stores + '/TestNet/Blocks/block']: 'testnet downloaded block',
  [stores + '/TestNet/IndexStore/IndexStore.sqlite']: 'testnet compact filters',
}
const wallet = client + '/Wallets/Demo.json'
const destinationOnly = client + '/Wallets/DestinationOnly.json'

async function writeFiles(directory, files) {
  for (const [file, contents] of Object.entries(files)) {
    const path = join(directory, file)
    await fs.mkdir(dirname(path), { recursive: true })
    await fs.writeFile(path, contents)
  }
}

async function expectFiles(directory, present, absent = []) {
  for (const [file, contents] of Object.entries(present)) {
    assert.equal(
      await fs.readFile(join(directory, file), 'utf8'),
      contents,
      file,
    )
  }
  for (const file of absent) {
    await assert.rejects(
      fs.stat(join(directory, file)),
      { code: 'ENOENT' },
      file,
    )
  }
}

test('backs up and restores Wasabi data with only the intended cache exclusions', async () => {
  const source = { ...durableFiles, ...cacheFiles }
  const excluded = Object.keys(cacheFiles)
  const dataVersion = '1.0.0:0'
  let restoredVersion
  const effects = {
    getDataVersion: async () => dataVersion,
    setDataVersion: async ({ version }) => {
      restoredVersion = version
    },
    setBackupProgress: async () => {},
    setInitProgress: async () => {},
  }

  await writeFiles(volumes, source)
  await createBackup({ effects })
  await expectFiles(backup, durableFiles, excluded)

  await writeFiles(backup, {
    ...cacheFiles,
    [destinationOnly]: 'obsolete backup copy',
  })
  await writeFiles(otherTarget, source)
  await createBackup({ effects })
  await expectFiles(backup, durableFiles, [...excluded, destinationOnly])
  await expectFiles(volumes, source)
  await expectFiles(otherTarget, source)

  await fs.rm(volumes, { recursive: true })
  await restoreInit.init(effects, 'restore')
  assert.equal(restoredVersion, dataVersion)
  await expectFiles(volumes, durableFiles, excluded)

  await writeFiles(backup, cacheFiles)
  await writeFiles(volumes, {
    ...cacheFiles,
    [wallet]: 'stale version of the wallet in the backup',
    [destinationOnly]: 'wallet absent from the restore input',
  })
  restoredVersion = undefined
  await restoreInit.init(effects, 'restore')
  assert.equal(restoredVersion, dataVersion)
  await expectFiles(volumes, durableFiles, [...excluded, destinationOnly])
  await expectFiles(backup, source, [destinationOnly])
  await expectFiles(otherTarget, source)
})
