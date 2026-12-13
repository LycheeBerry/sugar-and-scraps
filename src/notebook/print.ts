/** Print just the given HTML, using the browser's own print dialog. */
export function printHtml(html: string) {
  const holder = document.createElement('div')
  holder.id = 'print-sheet'
  holder.innerHTML = html
  document.body.appendChild(holder)
  document.body.classList.add('printing-sheet')
  const done = () => {
    document.body.classList.remove('printing-sheet')
    holder.remove()
    window.removeEventListener('afterprint', done)
  }
  window.addEventListener('afterprint', done)
  // give images a moment to decode before the dialog snapshots the page
  requestAnimationFrame(() => setTimeout(() => window.print(), 60))
}

/** Print index cards (each element) at 5 × 3 inches. */
export function printCards(cards: HTMLElement[]) {
  const html = cards
    .map((el) => {
      const clone = el.cloneNode(true) as HTMLElement
      clone.style.rotate = '0deg'
      clone.style.transform = 'none'
      clone.style.boxShadow = 'none'
      clone.style.position = 'relative'
      clone.style.inset = 'auto'
      clone.querySelectorAll('[data-no-print]').forEach((n) => n.remove())
      const w = el.offsetWidth || 294
      return `<div style="width:5in;height:3in;overflow:hidden;break-inside:avoid;margin:0 auto 0.3in;outline:1px dashed #ddd"><div style="zoom:${480 / w}">${clone.outerHTML}</div></div>`
    })
    .join('')
  printHtml(html)
}
