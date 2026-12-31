const search = document.getElementById('search')
const summary = document.getElementById('summary')
const modules = Array.from(document.querySelectorAll('#modules li'), row => {
  const name = row.firstElementChild.textContent.toLowerCase()
  const members = Array.from(row.querySelectorAll('.members a'), link => ({
    link, path: name + '/' + link.textContent.toLowerCase()
  }))
  return {row, name, members, count: row.querySelector('.count')}
})

function filter() {
  const query = search.value.trim().toLowerCase()
  let total = 0
  for (const {row, name, members, count} of modules) {
    const whole = name.includes(query)
    let hits = 0
    for (const {link, path} of members) {
      const matched = whole || path.includes(query)
      link.hidden = !matched
      if (matched) hits++
    }
    row.classList.toggle('filtered', !whole)
    row.hidden = !whole && !hits
    count.textContent = hits
    if (!row.hidden) total++
  }
  summary.textContent = total ? total + (total === 1 ? ' module' : ' modules') : 'No matches. Try a shorter name.'
}

const incoming = new URLSearchParams(location.search).get('q')
if (incoming) search.value = incoming
search.addEventListener('input', filter)
window.addEventListener('pageshow', filter)
if (incoming) filter()
