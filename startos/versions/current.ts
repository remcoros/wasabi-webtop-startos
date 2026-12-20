import { IMPOSSIBLE, VersionInfo } from '@start9labs/start-sdk'

export const WASABI_VERSION = '2.8.5'

export const current = VersionInfo.of({
  version: '2.8.5:3',
  releaseNotes: {
    en_US:
      'Backups keep your wallets, settings, and transaction history and skip downloaded blocks, compact block filters, and the desktop cache. After restoring a backup made with this version, Wasabi resyncs its filters and downloads blocks as needed. Older backups can still contain these caches.',
    es_ES:
      'Las copias de seguridad conservan tus carteras, ajustes e historial de transacciones y omiten los bloques descargados, los filtros compactos de bloques y la caché del escritorio. Al restaurar una copia hecha con esta versión, Wasabi vuelve a sincronizar los filtros y descarga los bloques que necesita. Las copias anteriores aún pueden contener estos datos de caché.',
    de_DE:
      'Sicherungen enthalten deine Wallets, Einstellungen und den Transaktionsverlauf und lassen heruntergeladene Blöcke, kompakte Blockfilter und den Desktop-Cache aus. Nach dem Wiederherstellen einer mit dieser Version erstellten Sicherung synchronisiert Wasabi die Filter erneut und lädt Blöcke bei Bedarf herunter. Ältere Sicherungen können diese Cache-Daten weiterhin enthalten.',
    pl_PL:
      'Kopie zapasowe zachowują portfele, ustawienia i historię transakcji oraz pomijają pobrane bloki, kompaktowe filtry bloków i pamięć podręczną pulpitu. Po przywróceniu kopii utworzonej w tej wersji Wasabi ponownie synchronizuje filtry i w razie potrzeby pobiera bloki. Starsze kopie mogą nadal zawierać te dane z pamięci podręcznej.',
    fr_FR:
      'Les sauvegardes conservent vos portefeuilles, vos réglages et votre historique de transactions et omettent les blocs téléchargés, les filtres de blocs compacts et le cache du bureau. Après la restauration d’une sauvegarde créée avec cette version, Wasabi resynchronise les filtres et télécharge les blocs au besoin. Les anciennes sauvegardes peuvent encore contenir ces données en cache.',
  },
  migrations: {
    up: async ({ effects }) => {},
    down: IMPOSSIBLE,
  },
})
