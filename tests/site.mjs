// Exercise the exact compiler and HTML example sources that the browser will download.
import {readFileSync, readdirSync} from 'node:fs'
import {join} from 'node:path'
import {pathToFileURL} from 'node:url'
import assert from 'node:assert/strict'

const site = process.argv[2]
const read = name => readFileSync(join(site, name), 'utf8')
const {createCompiler} = await import(pathToFileURL(join(site, 'in-memory.mjs')))
const compiler = createCompiler(new WebAssembly.Module(readFileSync(join(site, 'compiler.wasm'))))
const home = read('index.html')
for (const [id, expected] of Object.entries({math: 100, match: 20, recursion: 720})) {
  const demo = home.split('<template id="' + id + '">')[1].split('</template>')[0]
  const source = demo.replaceAll('&lt;', '<').replaceAll('&gt;', '>').replaceAll('&amp;', '&')
  const path = id + '.dx'
  assert.equal(source, readFileSync(new URL('../examples/' + path, import.meta.url), 'utf8'))
  const {bytes, error} = compiler.compile({[path]: source}, path, 'main')
  assert.ifError(error || null)
  const {instance} = await WebAssembly.instantiate(bytes)
  assert.equal(instance.exports.main(), expected)
}

// Check every page and fragment, including links from the search results.
const files = readdirSync(site, {recursive: true})
const pages = new Map()
for (const name of files.filter(f => f.endsWith('.html'))) {
  const html = read(name)
  assert.doesNotMatch(html, /@(version|modules)@/, name)
  const ids = Array.from(html.matchAll(/ id="([^"]+)"/g), match => match[1])
  assert.equal(new Set(ids).size, ids.length, 'duplicate identifier on ' + name)
  pages.set('/' + name, {html, ids: new Set(ids)})
}
const origin = 'https://dialect-x.com'
const targets = new Set()
let links = 0
for (const [page, {html}] of pages) {
  for (const [, path] of html.matchAll(/ (?:src|href)="([^"]+)"/g)) {
    const url = new URL(path, origin + page)
    if (url.origin !== origin) continue
    const file = url.pathname + (url.pathname.endsWith('/') ? 'index.html' : '')
    assert(files.includes(file.slice(1)), page + ' → ' + file)
    if (url.hash) assert(pages.get(file)?.ids.has(url.hash.slice(1)), page + ' → ' + path)
    if (page === '/library/index.html') targets.add(file)
    links++
  }
}
for (const path of pages.keys()) {
  if (path.startsWith('/library/')) assert(targets.has(path), 'Missing index link to ' + path)
}
assert(targets.has('/library/array.html'))
console.log('Checked three browser examples and %d links across %d pages.', links, pages.size)
