const byId = id => document.getElementById(id)

function setupCopy(button, feedback, message) {
  const command = button.parentElement.querySelector('code')
  button.hidden = false
  button.addEventListener('click', async () => {
    const text = command.textContent
    try {
      await navigator.clipboard.writeText(text)
      if (command.textContent === text) feedback.textContent = message
    } catch {
      if (command.textContent !== text) return
      const range = document.createRange()
      range.selectNodeContents(command)
      const selection = window.getSelection()
      selection.removeAllRanges()
      selection.addRange(range)
      feedback.textContent = 'Press Ctrl+C or ⌘C to copy the selection.'
    }
  })
}

const agent = byId('agent')
const scope = byId('scope')
function showSkill() {
  const folders = agent.selectedOptions[0].dataset
  const folder = scope.value ? folders.global : folders.project
  byId('skill-command').textContent = ['dx skill install', agent.value, scope.value].filter(Boolean).join(' ')
  byId('skill-file').textContent = folder + '/skills/dx/SKILL.md'
  byId('skill-where').textContent = scope.value
    ? 'Run this command from any directory.'
    : 'Run this command from your project root.'
  byId('skill-feedback').textContent = ''
}

function openSkillLink() {
  byId('agents').open = true
}

byId('skill-options').addEventListener('change', showSkill)
byId('skill-options').hidden = false
setupCopy(byId('copy'), byId('feedback'), 'Copied the install command.')
setupCopy(byId('copy-skill'), byId('skill-feedback'), 'Copied the skill command.')
showSkill()
document.querySelector('a[href="#agents"]').addEventListener('click', openSkillLink)
if (location.hash === '#agents') openSkillLink()
window.addEventListener('hashchange', () => {
  if (location.hash === '#agents') openSkillLink()
})
