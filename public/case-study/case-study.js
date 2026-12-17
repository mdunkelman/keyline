// Keyline case study: chapter navigation, theme toggles for screenshots, and lazy live demos.
(() => {
  // Chapter navigation (same behavior as the portfolio's other case studies).
  const nav = document.querySelector('.chapter-nav')
  if (nav) {
    const toggle = nav.querySelector('button')
    const links = nav.querySelector('.chapter-nav-links')
    const anchors = [...links.querySelectorAll('a')]
    const sections = anchors.map((a) => document.getElementById(a.dataset.target))
    const close = () => {
      toggle.setAttribute('aria-expanded', 'false')
      links.classList.remove('is-open')
    }
    toggle.addEventListener('click', () => {
      const open = toggle.getAttribute('aria-expanded') !== 'true'
      toggle.setAttribute('aria-expanded', String(open))
      links.classList.toggle('is-open', open)
    })
    links.addEventListener('click', close)
    const update = () => {
      let active = 0
      sections.forEach((s, i) => {
        if (s && s.getBoundingClientRect().top <= innerHeight * 0.35) active = i
      })
      const first = sections[0]
      const last = sections.at(-1)
      nav.classList.toggle(
        'is-visible',
        Boolean(first && last && first.getBoundingClientRect().top < 220 && last.getBoundingClientRect().bottom > Math.max(180, nav.getBoundingClientRect().bottom)),
      )
      anchors.forEach((a, i) => {
        a.classList.toggle('is-active', i === active)
        if (i === active) a.setAttribute('aria-current', 'location')
        else a.removeAttribute('aria-current')
      })
    }
    addEventListener('scroll', update, { passive: true })
    addEventListener('resize', update)
    addEventListener('load', update)
    update()
  }

  // Light / dark toggles swap the screenshots that have a dark capture.
  document.querySelectorAll('.cs-toggle').forEach((group) => {
    const scope = group.closest('.cs-decision, .cs-shot, section')
    group.querySelectorAll('button').forEach((btn) => {
      btn.addEventListener('click', () => {
        const theme = btn.dataset.themeSet
        group.querySelectorAll('button').forEach((b) => b.setAttribute('aria-pressed', String(b === btn)))
        scope.querySelectorAll('img[data-themed]').forEach((img) => {
          img.src = `img/${img.dataset.themed}-${theme}.webp`
        })
        if (scope.id === 'console' || scope.closest('#console')) {
          document.querySelectorAll('#console img[data-themed]').forEach((img) => {
            img.src = `img/${img.dataset.themed}-${theme}.webp`
          })
        }
      })
    })
  })

  // Live demos load only when their panel is opened.
  document.querySelectorAll('details.cs-extra').forEach((d) => {
    d.addEventListener('toggle', () => {
      const frame = d.querySelector('iframe[data-src]')
      if (d.open && frame && !frame.getAttribute('src')) frame.src = frame.dataset.src
    })
  })

  // Button playground. Storybook's URL args need `!true` / `!false` for booleans;
  // a bare "false" is a non-empty string and would disable the button.
  const variant = document.getElementById('cs-variant')
  const size = document.getElementById('cs-size')
  const disabled = document.getElementById('cs-disabled')
  const frame = document.getElementById('cs-play')
  const code = document.getElementById('cs-code')
  if (variant && size && disabled && frame && code) {
    const base = '/keyline/storybook/iframe.html?id=components-button--playground&viewMode=story'
    const sync = () => {
      const args = `variant:${variant.value};size:${size.value};isDisabled:!${disabled.checked}`
      frame.dataset.src = `${base}&args=${args}`
      if (frame.getAttribute('src')) frame.src = frame.dataset.src
      code.textContent = `<Button variant="${variant.value}" size="${size.value}"${disabled.checked ? ' isDisabled' : ''}>Save changes</Button>`
    }
    ;[variant, size, disabled].forEach((c) => c.addEventListener('change', sync))
    sync()
  }
})()

// Open any screenshot at full size (useful on phones, where wide UI shots are small).
// The href is read at click time so it follows the Light/Dark toggles.
document.querySelectorAll('.cs-shot img, .cs-hero-figure img').forEach((img) => {
  const a = document.createElement('a')
  a.className = 'cs-zoom'
  a.target = '_blank'
  a.rel = 'noopener'
  a.href = img.getAttribute('src')
  a.setAttribute('aria-label', `Open full-size image: ${img.alt}`)
  a.addEventListener('click', () => { a.href = img.currentSrc || img.src })
  img.replaceWith(a)
  a.append(img)
})
