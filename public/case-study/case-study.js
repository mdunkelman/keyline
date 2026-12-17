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
    if (group.closest('.cs-live')) return // live demos have their own handler below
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

// Live demos: real Storybook stories and the Console, loaded lazily by the browser.
document.querySelectorAll('.cs-live').forEach((fig) => {
  const frame = fig.querySelector('iframe')
  if (!frame) return
  const src = (theme) => {
    if (fig.dataset.src) return fig.dataset.src
    const args = fig.dataset.args ? `&args=${fig.dataset.args}` : ''
    return `/keyline/storybook/iframe.html?id=${fig.dataset.story}&viewMode=story&globals=theme:${theme}${args}`
  }
  frame.src = src('light')
  fig.querySelectorAll('[data-live-theme]').forEach((btn) => {
    btn.addEventListener('click', () => {
      fig.querySelectorAll('[data-live-theme]').forEach((b) => b.setAttribute('aria-pressed', String(b === btn)))
      frame.src = src(btn.dataset.liveTheme)
    })
  })
})

// Keyboard recording: plays only while visible, never for reduced motion, and can be paused.
document.querySelectorAll('.cs-video').forEach((fig) => {
  const video = fig.querySelector('video')
  const toggle = fig.querySelector('.cs-video-toggle')
  if (!video || !toggle) return
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches
  let paused = reduce
  const sync = () => {
    toggle.textContent = paused ? 'Play' : 'Pause'
    toggle.setAttribute('aria-pressed', String(paused))
  }
  sync()
  toggle.addEventListener('click', () => {
    paused = !paused
    if (paused) video.pause()
    else video.play().catch(() => {})
    sync()
  })
  new IntersectionObserver(([entry]) => {
    if (entry.isIntersecting && !paused) video.play().catch(() => {})
    else video.pause()
  }, { threshold: 0.4 }).observe(video)
})
