import test from 'node:test'
import assert from 'node:assert/strict'
import { randomUUID } from 'node:crypto'
import { DatabaseSync } from 'node:sqlite'
import { mkdtempSync, rmSync } from 'node:fs'
import { join } from 'node:path'
import { tmpdir } from 'node:os'
import { closeRejection } from '../src/server/decline'

test('Manual release needs explicit validation rejection and the exact account check', () => {
  const folder = mkdtempSync(join(tmpdir(), 'aq-operator-'))
  const file = join(folder, 'operations.sqlite')
  const db = new DatabaseSync(file)
  const id = randomUUID()
  const verify = 'verified-absent-and-unpaid:HA-' + id
  try {
    db.exec(
      'CREATE TABLE operations (id,state,changed,revision,remote,accepted,notification,payment,refund);CREATE TABLE nights(operation)',
    )
    db.prepare("INSERT INTO operations VALUES(?,'rejected',1,1,NULL,1,'none','unknown','none')").run(id)
    const night = db.prepare('INSERT INTO nights VALUES(?)')
    night.run(id)
    night.run(id)
    night.run(randomUUID())
    assert.throws(() => closeRejection(file, id, undefined))
    assert.throws(() => closeRejection(file, id, verify + '1'))
    for (const state of ['pending', 'cancelled', 'review', 'confirmed', 'offered']) {
      db.prepare('UPDATE operations SET state=?').run(state)
      assert.throws(() => closeRejection(file, id, verify))
    }
    db.exec("UPDATE operations SET state='rejected',remote=567")
    assert.throws(() => closeRejection(file, id, verify))
    db.exec("UPDATE operations SET remote=NULL,payment='paid'")
    assert.throws(() => closeRejection(file, id, verify))
    db.exec("UPDATE operations SET payment='unknown'")
    assert.equal(closeRejection(file, id, verify).released, 2)
    assert.throws(() => closeRejection(file, id, verify))
    assert.equal(db.prepare('SELECT * FROM nights').all().length, 1)
    assert.equal(db.prepare('SELECT state FROM operations').get()!.state, 'declined')
  } finally {
    db.close()
    rmSync(folder, { recursive: true, force: true })
  }
})
