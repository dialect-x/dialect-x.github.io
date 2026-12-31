const toc = document.querySelector('.toc nav')
const panel = document.querySelector('.toc details')
const links = toc ? Array.from(toc.querySelectorAll('a')) : []
const sections = links
  .map(link => document.getElementById(link.hash.slice(1)))
  .filter(Boolean)
const narrow = matchMedia('(max-width: 900px)')

function mark(id) {
  for (const link of links) {
    const current = link.hash === '#' + id
    if (current) link.setAttribute('aria-current', 'location')
    else link.removeAttribute('aria-current')
  }
}

function syncPanel() {
  if (panel) panel.open = !narrow.matches
}

syncPanel()
narrow.addEventListener('change', syncPanel)

if (sections.length) {
  const visible = new Map()
  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) visible.set(entry.target.id, entry.isIntersecting)
    const current = sections.find(section => visible.get(section.id))
    if (current) mark(current.id)
  }, {rootMargin: '-20% 0px -70% 0px', threshold: 0})
  for (const section of sections) observer.observe(section)
  if (location.hash) mark(location.hash.slice(1))
}

if (panel) {
  panel.addEventListener('click', event => {
    if (event.target.closest('a') && narrow.matches) panel.open = false
  })
}
