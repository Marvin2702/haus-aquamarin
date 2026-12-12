import { Smoobu, apiKeys } from '../src/server/smoobu.ts'
import { inventoryConfig } from '../src/server/inventory.ts'
import { closeRejection } from '../src/server/decline.ts'
import { liveService, settings } from '../src/server/direct.ts'
const [action, id] = process.argv.slice(2)
try {
  if (action === 'audit') {
    const { account, apartments, fees } = await new Smoobu(apiKeys()).audit()
    console.log({ account, apartments, addonCount: fees.length })
  } else if (action === 'close-rejection') {
    const config = settings()
    console.log(closeRejection(config.filename, id, process.argv[4]))
  } else if (action === 'list' || action === 'check' || action === 'resume-confirmation') {
    const db = liveService(inventoryConfig(), action === 'resume-confirmation')
    try {
      if (action === 'list') console.table(db.list())
      else if (/^[a-f0-9-]{36}$/.test(id || ''))
        console.log(
          await db
            .reconcile(id, action === 'resume-confirmation')
            .then(({ id, status, payment, notification }) => ({ id, status, payment, notification })),
        )
      else throw Error()
    } finally {
      db.close()
    }
  } else throw Error()
} catch {
  console.error(
    'Kein bestätigter Abgleich. Serverzugang, Freigaben und Referenz prüfen. Keine Wiederholung einer Reservierung.',
  )
  process.exitCode = 1
}
