/** Load a built DSH Client module and its embedded chunks in the test DOM. */
import { readFile } from 'node:fs/promises'
import { createRequire } from 'node:module'
import vm from 'node:vm'

export async function loadBrowserBundle(file, dependencies = {}) {
  const require = createRequire(file)
  const chunks = new Map()
  let main
  const loader = {
    load(entry) {
      if (entry.chunk) chunks.set('./' + entry.chunk, entry)
      else main = entry
    },
  }
  const source = await readFile(file, 'utf8')
  const previous = window.__ModuleLoader__
  window.__ModuleLoader__ = loader
  try {
    vm.runInNewContext(source, {
      window, document, navigator, Element: window.Element, HTMLElement: window.HTMLElement, URL: window.URL,
      console, setTimeout, clearTimeout, setInterval, clearInterval,
    }, { filename: file })
  } finally {
    if (previous === undefined) delete window.__ModuleLoader__
    else window.__ModuleLoader__ = previous
  }
  const exportsByChunk = new Map()
  const load = name => {
    if (!chunks.has(name)) return Object.hasOwn(dependencies, name) ? dependencies[name] : require(name)
    if (!exportsByChunk.has(name)) exportsByChunk.set(name, chunks.get(name).factory(load))
    return exportsByChunk.get(name)
  }
  return main.factory(load)
}
