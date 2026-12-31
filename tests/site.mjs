// Exercise the exact compiler and HTML example sources that the browser will download.
import {readFileSync, readdirSync, writeFileSync} from 'node:fs'
import {join} from 'node:path'
import {pathToFileURL} from 'node:url'
import assert from 'node:assert/strict'

const [site, version, sourceLinks] = process.argv.slice(2)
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

// Keep the no-script example and the six choices in sync with the installed dX command.
assert.ok(home.includes('<code aria-live="polite" id="skill-command">dx skill install</code>'))
assert.ok(home.includes('<code id="skill-file">.agents/skills/dx/SKILL.md</code>'))
const agents = /<option value="([^"]*)" data-project="([^"]+)" data-global="([^"]+)">([^<]+)<\/option>/g
assert.deepEqual(Array.from(home.matchAll(agents), entry => entry.slice(1)), [
  ['', '.agents', '~/.agents', 'Codex'],
  ['--copilot', '.github', '~/.copilot', 'GitHub Copilot'],
  ['--claude', '.claude', '~/.claude', 'Claude Code']
])
assert.ok(home.includes('<option value="--global">All my projects</option>'))

// Check the images that browsers use outside the page layout.
const sizes = file => {
  const data = readFileSync(join(site, file))
  assert.equal(data.subarray(0, 8).toString('hex'), '89504e470d0a1a0a', file)
  return data.readUInt32BE(16) + 'x' + data.readUInt32BE(20)
}
const icons = JSON.parse(read('site.webmanifest')).icons
assert.ok(icons.length)
for (const icon of icons) assert.equal(sizes(icon.src), icon.sizes)
assert.equal(sizes('brand/social.png'), '1280x640')
const favicon = readFileSync(join(site, 'favicon.ico'))
assert.equal(favicon.readUInt32LE(0), 65536)
assert.ok(favicon.readUInt16LE(4) > 0)
assert.equal(favicon.readUInt16LE(6), 0x1010)

// Check every page and fragment, including links from the search results.
const files = readdirSync(site, {recursive: true})
const pages = new Map()
for (const name of files.filter(f => f.endsWith('.html'))) {
  const html = read(name)
  assert.doesNotMatch(html, /@(version|modules|packages|commit|short-commit|vsix)@/, name)
  for (const tag of ['rel="icon"', 'rel="manifest"', 'property="og:title"', 'property="og:image" content="https://dialect-x.com/brand/social.png"']) {
    assert.ok(html.includes(tag), name + ' needs ' + tag)
  }
  const ids = Array.from(html.matchAll(/ id="([^"]+)"/g), match => match[1])
  assert.equal(new Set(ids).size, ids.length, 'duplicate identifier on ' + name)
  pages.set('/' + name, {html, ids: new Set(ids)})
}
const origin = 'https://dialect-x.com'
const blob = 'https://github.com/dialect-x/dx/blob/'
const release = blob + version + '/'
const sources = new Set()
const targets = new Set()
const packages = new Set()
let links = 0
for (const [page, {html}] of pages) {
  for (const [, path] of html.matchAll(/ (?:src|srcset|href|data-leap)="([^"]+)"/g)) {
    const url = new URL(path, origin + page)
    // The installer link follows the live script in the copyable command.
    if (url.href.startsWith(blob) && url.href !== blob + 'main/install.sh') {
      assert(url.href.startsWith(release), page + ' → expected ' + version + ' in ' + path)
      sources.add(url.href.slice(release.length))
    }
    if (url.origin !== origin) continue
    const file = url.pathname + (url.pathname.endsWith('/') ? 'index.html' : '')
    assert(files.includes(file.slice(1)), page + ' → ' + file)
    if (url.hash) assert(pages.get(file)?.ids.has(url.hash.slice(1)), page + ' → ' + path)
    if (page === '/library/index.html') targets.add(file)
    if (page === '/pkg/index.html') packages.add(file)
    links++
  }
}
for (const path of pages.keys()) {
  if (path.startsWith('/library/')) assert(targets.has(path), 'Missing index link to ' + path)
  if (path.startsWith('/pkg/')) assert(packages.has(path), 'Missing package index link to ' + path)
}
assert(targets.has('/library/array.html'))
assert(sources.has('std/array.dx'))
writeFileSync(sourceLinks, [...sources].sort().map(path => '[Source](' + path + ')\n').join(''), {flag: 'wx'})
assert(packages.has('/pkg/stable/format/svg/index.html'))
const highlighted = read('library/comment.html')
assert.match(highlighted, /<span class="keyword">fn<\/span>/)
assert.match(highlighted, /<span class="type">text\/T<\/span>/)
assert.match(read('pkg/stable/format/svg/svg.html'), /<span class="keyword">/)
console.log('Checked three browser examples and %d links across %d pages.', links, pages.size)
