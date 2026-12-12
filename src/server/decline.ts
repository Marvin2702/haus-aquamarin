import { DatabaseSync } from 'node:sqlite'
import { Problem } from './pricing'

// Operator-only. A timeout, missing search result or unclear confirmation never qualifies.
// The caller attests to a separate account and payment check for precisely this reference.
export function closeRejection(filename: string, id: string, confirmation: string | undefined) {
  const denied = () => new Problem(409, 'rejection_not_verified')
  if (
    !/^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/.test(id) ||
    confirmation !== 'verified-absent-and-unpaid:HA-' + id
  )
    throw denied()
  const db = new DatabaseSync(filename)
  try {
    db.exec('PRAGMA busy_timeout=5000; BEGIN IMMEDIATE')
    try {
      const change = db
        .prepare(
          "UPDATE operations SET state='declined',changed=?,revision=revision+1 WHERE id=? AND state='rejected' AND remote IS NULL AND accepted IS NOT NULL AND notification='none' AND payment='unknown' AND refund='none'",
        )
        .run(Date.now(), id)
      if (change.changes !== 1) throw denied()
      const released = db.prepare('DELETE FROM nights WHERE operation=?').run(id).changes
      if (!released) throw denied()
      db.exec('COMMIT')
      return { id, status: 'declined', released }
    } catch (error) {
      db.exec('ROLLBACK')
      throw error
    }
  } finally {
    db.close()
  }
}
