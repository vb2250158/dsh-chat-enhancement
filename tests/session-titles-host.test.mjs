import assert from 'node:assert/strict'
import { createRequire } from 'node:module'
import { resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
import test from 'node:test'
import { emptySessionTitle, installSessionTitles } from '../src/session-titles.js'

const sourceRoot = process.env.DSH_SOURCE_ROOT

test('正式 Host 注册标题服务，首消息替换空会话名称，卸载移除服务', { skip: !process.env.DSH_HOME || !sourceRoot }, async t => {
  const require = createRequire(process.env.DSH_HOME + '/profiles/web/package.json')
  const { Context } = require('@deepseek-ai/cordis'), protocol = require('@deepseek-ai/dsh-typert-protocol')
  const { SessionId } = require('@deepseek-ai/dsh-session')
  const { Session } = await import(pathToFileURL(resolve(sourceRoot, 'packages/core/session-store/lib/index.js')).href)
  const { MemorySessionDataService } = await import(pathToFileURL(resolve(sourceRoot, 'packages/test-support/agent-loop-testkit/lib/index.js')).href)
  const ctx = new Context()
  t.after(() => ctx.fiber.dispose())
  await ctx.plugin(MemorySessionDataService)
  const data = await ctx.sessionData.create(SessionId('fixture-host-title'))
  t.after(() => data.close())
  const session = Session.fromData(data, { mode: 'create' })
  const events = []
  let state = { title: emptySessionTitle(session.header), source: { kind: 'user' } }
  for (const name of ['sessions', 'sessionTitle', 'sessionController', 'sessionProjections', 'agents']) ctx.provide(name)
  ctx.set('agents', { get: () => undefined })
  ctx.set('sessions', { get: () => session })
  ctx.set('sessionController', { async list() { return { items: [] } } })
  ctx.set('sessionProjections', { stateOf: () => ({ count: events.length }) })
  ctx.set('sessionTitle', { get: () => state, async refresh() { return state = { title: '修复登录', source: { kind: 'provider' } } } })
  const fork = ctx.plugin({ apply(scope) { installSessionTitles(scope, protocol) } })
  try {
    await fork
    assert.ok(ctx.get('chatTitles'))
    assert.equal('events' in session, false)
    events.push({ type: 'user/message', data: { source: { kind: 'user' }, content: [{ type: 'text', text: '修复登录' }] } })
    ctx.emit('session/event', session, { type: 'request/header' })
    await new Promise(resolve => setImmediate(resolve))
    assert.equal(state.title, '修复登录')
    const { TYPERT } = await import('../src/typert.host.js')
    const descriptor = TYPERT.invocations.find(item => item.service === 'chatTitles')
    assert.throws(() => descriptor.parameters[0].codec.schema.parse({ action: 'rename', sessionId: '' }))
    assert.deepEqual(descriptor.result.schema.parse(await ctx.get('chatTitles').read({ action: 'list' })), { items: [] })
    await fork.dispose()
    assert.equal(ctx.get('chatTitles'), undefined)
  } finally { await fork.dispose(); await ctx.fiber.dispose() }
})
