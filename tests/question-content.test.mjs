import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { createRequire, registerHooks } from 'node:module'
import { resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
import vm from 'node:vm'
import test from 'node:test'

const sourceRoot = process.env.DSH_SOURCE_ROOT
for (const [url, localImages] of [['https://harness.test/', true], ['dsh-app://app/', true], ['dsh-app://shell/', false]]) {
test(`问题及选项图文保留选择、提交和失败回退 (${url})`, { skip: !sourceRoot }, async () => {
  const require = createRequire(resolve(sourceRoot, 'packages/client/ui-primitives/package.json'))
  const React = require('react')
  const { JSDOM } = require('jsdom')
  const dom = new JSDOM('<!doctype html><div id="app"></div>', { url, pretendToBeVisual: true })
  const globals = { window: dom.window, document: dom.window.document, navigator: dom.window.navigator, HTMLElement: dom.window.HTMLElement, Node: dom.window.Node, IS_REACT_ACT_ENVIRONMENT: true }
  const old = Object.fromEntries(Object.keys(globals).map(key => [key, Object.getOwnPropertyDescriptor(globalThis, key)]))
  for (const [key, value] of Object.entries(globals)) Object.defineProperty(globalThis, key, { value, configurable: true, writable: true })
  const hooks = registerHooks({
    resolve(specifier, context, next) { return specifier.endsWith('.css') ? { url: new URL(specifier, context.parentURL).href, shortCircuit: true } : next(specifier, context) },
    load(url, context, next) { return url.endsWith('.css') ? { format: 'module', source: 'export default new Proxy({}, {get: (_, key) => String(key)})', shortCircuit: true } : next(url, context) },
  })
  const root = require('react-dom/client').createRoot(document.getElementById('app'))
  const disposers = []
  try {
    const base = resolve(sourceRoot, 'packages/client/ui-primitives/lib/types')
    const primitives = await import(pathToFileURL(resolve(base, 'index.js')).href)
    const load = async file => {
      let result
      const win = Object.create(dom.window)
      win.__ModuleLoader__ = { load(entry) { result = entry.factory(name => name === 'react' ? React : name === 'react/jsx-runtime' ? require(name) : primitives) } }
      vm.runInNewContext(await readFile(file, 'utf8'), { window: win, document, navigator, console, setInterval, clearInterval, setTimeout, clearTimeout })
      return result
    }
    const chat = await load(new URL('../lib/client.js', import.meta.url))
    const questions = await load(new URL('../../dsh-proactive-questioning/lib/client.js', import.meta.url))
    const registrations = []
    const dictionaries = new Map()
    const factories = []
    const slots = { inject(_key, fn) { fn() }, register(options, component) { registrations.push({ options, component }); return () => {} }, registerFactory(options, factory) { const entry = { options, factory }; factories.push(entry); return () => { factories.splice(factories.indexOf(entry), 1) } } }
    const context = { slots, inject() {}, effect(fn) { disposers.push(fn()) }, locale: { register(name, values) { dictionaries.set(name, values); return () => { dictionaries.delete(name) } } }, remote: { async $mount() { return () => {} } }, get: () => ({}), configForms: { get: () => ({}) }, reflect: { provide: () => () => {}, get: () => ({ read() {} }) } }
    await chat.apply(context)
    questions.apply(context)
    assert.ok(dictionaries.has('proactive-answer'))
    assert.equal(factories.filter(entry => entry.options.name === 'proactive-answer.message').length, 1)
    const rich = registrations.find(x => x.options.name === 'proactive.question.content')
    const dock = registrations.find(x => x.options.id === 'proactive-questioning-dock')
    const tool = registrations.find(x => x.options.key === 'queue_user_question')
    assert.equal(dock.options.children['proactive.question.content'].scope, 'session')
    const t = key => dictionaries.get(rich.options.locale).zh[key]
    const renderSlot = (key, owner) => { assert.equal(key, 'proactive.question.content'); return React.createElement(rich.component, { ...owner, t }) }
    const sent = []
    const question = { id: 'layout', question: '说明前 ![总览](https://images.test/overview.png) 说明后', detail: '细节前\n\n![细节](<C:/mock folder/detail.png>)\n\n细节后', options: [{ label: '方案 A (推荐)', description: '选项前\n\n![方案图](https://images.test/a.png)\n\n选项后 [参考](https://example.test/)' }, { label: '方案 B', description: '普通说明' }] }
    const mount = (sessionId = 'one', enabled = true) => root.render(React.createElement(React.Fragment, null,
      React.createElement(tool.component, { sessionId: 'one', callId: question.id, block: { argsRaw: JSON.stringify({ questions: [question] }) } }),
      React.createElement(dock.component, { sessionId, t: key => dictionaries.get(dock.options.locale).zh[key], send: async text => sent.push(text), ...(enabled ? { renderSlot } : {}) })))
    await React.act(async () => mount())
    const projection = { images: [...document.querySelectorAll('img')].map(x => ({ alt: x.alt, src: x.src })), choices: [...document.querySelectorAll('[role="radio"]')].map(x => x.getAttribute('aria-label')) }
    const localImage = document.querySelector('img[alt="细节"]')
    const localLoad = localImage === null ? null : new URL(localImage.src).searchParams.get('load')
    if (localImages) assert.match(localLoad, /^[1-9]\d*$/u, '本地图片使用当前宿主的逐次加载标识')
    const expected = JSON.parse(await readFile(new URL('./fixtures/question-images.expected.json', import.meta.url), 'utf8'))
    expected.images = expected.images.filter(image => localImages || image.alt !== '细节').map(image => ({
      ...image, src: image.src.replace('https://harness.test/', url) + (image.alt === '细节' ? `&load=${localLoad}` : ''),
    }))
    assert.deepEqual(projection, expected)
    assert.equal(document.querySelectorAll('img').length, localImages ? 3 : 2)
    assert.equal(localImage?.src, localImages ? `${url}api/file?path=C%3A%2Fmock%20folder%2Fdetail.png&load=${localLoad}` : undefined)
    assert.match(document.body.textContent, /选项前.*选项后/su)
    assert.equal(document.querySelector('button button, button a, button img'), null, '富文本不嵌入选择按钮')
    await React.act(async () => mount('one', false))
    assert.equal(document.querySelector('img'), null)
    assert.match(document.body.textContent, /!\[方案图\]/u, '未安装增强时保留可读原文')
    await React.act(async () => mount())
    await React.act(async () => document.querySelector('img[alt="方案图"]').click())
    assert.equal(document.querySelector('[role="radio"]').getAttribute('aria-checked'), 'false')
    await React.act(async () => document.querySelector('img[alt="方案图"]').dispatchEvent(new dom.window.Event('error')))
    assert.equal(document.querySelector('img[alt="方案图"]'), null)
    assert.match(document.body.textContent, /方案图/u)
    await React.act(async () => mount('two'))
    assert.equal(document.querySelector('[role="radio"]'), null)
    await React.act(async () => mount('one'))
    assert.equal(document.querySelector('[role="radio"]').getAttribute('aria-checked'), 'false')
    await React.act(async () => document.querySelector('[role="radio"]').click())
    assert.equal(sent.length, 1)
    assert.match(sent[0], /"selected":\["方案 A \(推荐\)"\]/u)
    assert.equal(document.querySelector('[role="radio"]'), null)
    question.id = 'multi-layout'
    question.multi_select = true
    await React.act(async () => mount())
    const collapsedDock = document.querySelector('button[aria-expanded="false"]')
    if (collapsedDock) await React.act(async () => collapsedDock.click())
    await React.act(async () => document.querySelector('[role="checkbox"]').click())
    assert.equal(document.querySelector('[role="checkbox"]').getAttribute('aria-checked'), 'true')
    assert.equal(sent.length, 1)
    await React.act(async () => [...document.querySelectorAll('button')].find(button => button.textContent === dictionaries.get(dock.options.locale).zh.send).click())
    assert.equal(sent.length, 2)
    assert.match(sent[1], /"selected":\["方案 A \(推荐\)"\]/u)
    await React.act(async () => root.render(React.createElement(rich.component, { text: '![危险](javascript:alert) ![数据](data:image/png;base64,AAAA) ![相对](../secret.png)', t })))
    assert.equal(document.querySelector('img'), null)
    assert.match(document.body.textContent, /危险.*数据.*相对/u)
  } finally {
    await React.act(async () => root.unmount())
    for (const dispose of disposers.reverse()) if (typeof dispose === 'function') dispose()
    hooks.deregister(); dom.window.close()
    for (const [key, descriptor] of Object.entries(old)) if (descriptor) Object.defineProperty(globalThis, key, descriptor); else delete globalThis[key]
  }
})
}
