const byId = id => document.getElementById(id)
const source = byId('source')
const paint = byId('paint')
const run = byId('run')
const result = byId('result')
const tabs = document.querySelectorAll('[data-id]')
const edits = new Map()
let selected, worker, timer

function highlight() {
  // The editor displays tokens as text nodes even when a user pastes HTML.
  const fragment = document.createDocumentFragment()
  const tokens = source.value.match(/;[^\n]*|"(?:[^"\\]|\\.)*"|[()[\]]|\s+|[^()[\]\s;"]+|"/g) ?? []
  for (const token of tokens) {
    const style = token.startsWith(';') ? 'comment'
      : /^(export\/fn|fn|match|if|let|do|true|false)$/.test(token) ? 'keyword'
      : /^(-?\d|")/.test(token) ? 'literal'
      : token.endsWith('/T') ? 'type'
      : /^[()[\]]$/.test(token) ? 'delimiter' : ''
    if (style) {
      const span = document.createElement('span')
      span.className = style
      span.textContent = token
      fragment.append(span)
    } else fragment.append(token)
  }
  fragment.append('\n')
  paint.replaceChildren(fragment)
  syncScroll()
}

function syncScroll() {
  paint.scrollTop = source.scrollTop
  paint.scrollLeft = source.scrollLeft
}

function stop() {
  clearTimeout(timer)
  worker?.terminate()
  worker = undefined
}

function display(message, error = false) {
  result.textContent = message
  result.classList.toggle('error', error)
  run.disabled = false
}

function execute() {
  if (run.disabled) return
  run.disabled = true
  result.classList.remove('error')
  result.textContent = 'Running…'
  try {
    if (!worker) {
      worker = new Worker('./worker.js', {type: 'module'})
      worker.onmessage = ({data}) => {
        clearTimeout(timer)
        display(data.error ?? data.value, data.error !== undefined)
      }
      worker.onerror = () => {
        stop()
        display('Could not start the compiler. Try reloading this page.', true)
      }
    }
    timer = setTimeout(() => {
      stop()
      display('Time limit reached. Check the program and try again.', true)
    }, 8000)
    worker.postMessage({path: selected + '.dx', body: source.value})
  } catch (error) {
    stop()
    display(error.message, true)
  }
}

function show(id) {
  if (run.disabled) {
    stop()
    run.disabled = false
  }
  selected = id
  for (const tab of tabs) tab.setAttribute('aria-pressed', String(tab.dataset.id === id))
  source.value = edits.get(id) ?? byId(id).content.textContent.trimEnd()
  source.scrollTop = source.scrollLeft = 0
  highlight()
  execute()
}

for (const tab of tabs) tab.addEventListener('click', () => show(tab.dataset.id))
byId('reset').addEventListener('click', () => {
  edits.delete(selected)
  show(selected)
})
source.addEventListener('input', () => {
  edits.set(selected, source.value)
  if (run.disabled) stop()
  display('Ready')
  highlight()
})
source.addEventListener('scroll', syncScroll)
source.addEventListener('keydown', event => {
  if ((event.ctrlKey || event.metaKey) && event.key === 'Enter') {
    event.preventDefault()
    execute()
  }
})
if (/Mac|iPhone|iPad/.test(navigator.platform)) document.querySelector('kbd').textContent = '⌘'
run.addEventListener('click', execute)
byId('copy').addEventListener('click', async () => {
  const command = document.querySelector('.command code')
  const feedback = byId('feedback')
  try {
    await navigator.clipboard.writeText(command.textContent)
    feedback.textContent = 'Copied the install command.'
  } catch {
    const range = document.createRange()
    range.selectNodeContents(command)
    const selection = window.getSelection()
    selection.removeAllRanges()
    selection.addRange(range)
    feedback.textContent = 'Press Ctrl+C or ⌘C to copy the selection.'
  }
})
show('math')

function inView(mascot) {
  return new Promise(resolve => {
    const threshold = 0.55
    const view = new IntersectionObserver(entries => {
      if (entries.at(-1).intersectionRatio < threshold) return
      view.disconnect()
      resolve()
    }, {threshold})
    view.observe(mascot)
  })
}

async function leap(mascot, motion) {
  try {
    await inView(mascot)
    if (!motion.matches) return
    const response = await fetch(mascot.dataset.leap)
    if (!response.ok) return
    const drawing = await response.blob()
    // A slow download can finish after the reader scrolls away.
    await inView(mascot)
    if (!motion.matches) return
    // A cached SVG can share a finished timeline with a previous visit.
    const image = new Image()
    image.src = URL.createObjectURL(drawing)
    await image.decode()
    if (!motion.matches) return
    const still = mascot.getAttribute('src')
    mascot.src = image.src
    motion.addEventListener('change', () => { mascot.src = still }, {once: true})
  } catch {
    // Keep the original artwork if the file is unavailable or cannot be decoded.
  }
}

const mascot = document.querySelector('[data-leap]')
const motion = matchMedia('(prefers-reduced-motion: no-preference)')
if (mascot && 'IntersectionObserver' in window && motion.matches) leap(mascot, motion)
