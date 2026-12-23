(() => {
  const preference = window.matchMedia('(prefers-color-scheme: dark)')
  let selected = null
  try {
    selected = localStorage.getItem('petitMotTheme')
  } catch {}
  function applyTheme() {
    const dark = selected ? selected === 'dark' : preference.matches
    document.documentElement.dataset.theme = dark ? 'dark' : 'light'
    document.getElementById('theme-toggle')?.setAttribute('aria-pressed', String(dark))
  }
  applyTheme()
  preference.addEventListener('change', applyTheme)
  document.addEventListener('DOMContentLoaded', () => {
    applyTheme()
    document.getElementById('theme-toggle').addEventListener('click', () => {
      selected = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark'
      try {
        localStorage.setItem('petitMotTheme', selected)
      } catch {}
      applyTheme()
    })
  })
})()
