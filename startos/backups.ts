import { sdk } from './sdk'

export const { createBackup, restoreInit } = sdk.setupBackups(async () =>
  sdk.Backups.ofVolumes('main').addVolume('userdir', {
    options: {
      delete: true,
      exclude: [
        '/.walletwasabi/client/BitcoinStore/*/Blocks/',
        '/.walletwasabi/client/BitcoinStore/*/IndexStore/',
        '/.cache/',
      ],
    },
  }),
)
