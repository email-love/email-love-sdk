import test from 'node:test'
import assert from 'node:assert/strict'
import { hostedEditor, readTokenResponse } from '../dist/hosted.js'
import { createEditorSession } from '../src/sdk/session.js'
import { starterDesignSystem } from '../../core/src/starter.js'

test('closing flushes manual mode, discard skips pending work and a failed save is recoverable', async () => {
  for (const discard of [true, false]) {
    let count = 0
    const session = createEditorSession({designSystem: starterDesignSystem(), autosaveAfter: null,
      email: { save: async () => { if (++count === 1) throw Object.assign(Error('conflict'), {retry: false}) } }})
    await session.ready
    session.editor.insert('ueds_basic_button')
    assert.equal(count, 0)
    if (discard) await session.close({save:false})
    else {
      await assert.rejects(session.close(), /conflict/)
      assert.equal(session.status, 'save-failed')
      await session.close()
    }
    assert.equal(count, discard ? 0 : 2)
  }
})

test('token endpoint errors keep status, code and retry information', async () => {
  const response = new Response(JSON.stringify({code:'SDK_RATE_LIMITED', error:'Wait'}), {status:429, headers:{'Retry-After':'60'}})
  await assert.rejects(readTokenResponse(response), {status:429, code:'SDK_RATE_LIMITED', retryAfter:'60'})
  const hosted = hostedEditor({getToken: () => ({code:'SDK_PAUSED', error:'Paused'})})
  await assert.rejects(hosted.testSend({}), {code:'SDK_PAUSED'})
})

test('separate clients issue separate tokens, renew once on 401 and coalesce concurrent requests', async () => {
  for (const id of ['a','b']) {
    let calls = 0
    const opts = hostedEditor({getToken: () => ({ token: id + ++calls, expiresAt: new Date(Date.now()+600000).toISOString() }),
      request: async (_, init) => {
        assert.equal(init.headers.Authorization, 'Bearer ' + id + calls)
        return Response.json({}, {status: calls === 1 ? 401 : 200})
      }})
    await Promise.all([opts.hostedBadge(),opts.hostedBadge()])
    assert.equal(calls,1)
    await opts.testSend({})
    assert.equal(calls,2)
  }
})

test('revision restore validates a copy, adds one undo step and leaves storage untouched until save', async () => {
  const session = createEditorSession({designSystem:starterDesignSystem(), autosaveAfter:null})
  await session.ready
  const snapshot = {...session.getJSON(), subject:'Restored'}
  session.replaceDocument(snapshot)
  snapshot.subject = 'Changed outside'
  assert.equal(session.getJSON().subject, 'Restored')
  assert.equal(session.dirty,true)
  session.editor.undo()
  assert.equal(session.dirty,false)
  await session.close()
  assert.throws(() => session.replaceDocument(snapshot), {code:'SESSION_CLOSED'})
})
