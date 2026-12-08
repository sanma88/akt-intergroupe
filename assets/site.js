// Trois gestes, tous locaux : copier un bloc, ouvrir le volet qui contient
// l'ancre visée, ouvrir les volets à l'impression. Rien d'autre.
const COPIED_LABEL = 'Copié'
const COPY_LABEL = 'Copier'
const COPIED_LABEL_DURATION_MS = 2500

function revealTarget() {
  if (!location.hash) return
  let id
  try { id = decodeURIComponent(location.hash.slice(1)) } catch { return }
  const target = document.getElementById(id)
  if (!target) return
  for (let parent = target.parentElement; parent; parent = parent.parentElement) {
    if (parent.tagName === 'DETAILS') parent.open = true
  }
  const toc = document.querySelector('.page-toc details')
  if (toc && !toc.contains(target)) toc.open = false
  requestAnimationFrame(() => {
    target.scrollIntoView({ block: 'start' })
    if (!target.hasAttribute('tabindex')) target.setAttribute('tabindex', '-1')
    target.focus({ preventScroll: true })
  })
}
window.addEventListener('hashchange', revealTarget)
document.addEventListener('click', event => {
  const link = event.target.closest('a[href^="#"]')
  if (link && link.hash === location.hash) revealTarget()
})
revealTarget()

async function copyText(text, button) {
  try {
    await navigator.clipboard.writeText(text)
    return
  } catch {
    // Repli pour une ouverture en file:// ou un navigateur sans accès au presse-papier.
  }
  const input = document.createElement('textarea')
  input.className = 'clipboard-fallback'
  input.value = text
  input.setAttribute('aria-label', 'Texte à copier')
  document.body.append(input)
  input.select()
  const copied = document.execCommand('copy')
  input.remove()
  button.focus({ preventScroll: true })
  if (!copied) throw new Error('Presse-papier indisponible')
}

for (const button of document.querySelectorAll('.copy-button')) {
  button.addEventListener('click', async () => {
    const text = document.getElementById(button.dataset.copy).textContent
    const status = document.getElementById(button.getAttribute('aria-describedby'))
    try {
      await copyText(text, button)
      button.textContent = COPIED_LABEL
      status.textContent = 'Texte copié.'
      setTimeout(() => { button.textContent = COPY_LABEL }, COPIED_LABEL_DURATION_MS)
    } catch {
      status.textContent = 'Copie impossible. Sélectionnez le texte du bloc pour le copier.'
    }
  })
}

let closedBeforePrint = []
window.addEventListener('beforeprint', () => {
  closedBeforePrint = [...document.querySelectorAll('article details:not([open])')].filter(details => !details.closest('.page-toc'))
  closedBeforePrint.forEach(details => { details.open = true })
})
window.addEventListener('afterprint', () => {
  closedBeforePrint.forEach(details => { details.open = false })
  closedBeforePrint = []
})
