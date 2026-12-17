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

// Screenshots open in the same image dialog as the other portfolio case studies
// (markup and behavior mirror the portfolio's case-study.js; styles come from its v5/v6 CSS).
;(() => {
  document.body.insertAdjacentHTML('beforeend', `<dialog class="image-dialog" aria-labelledby="dialog-title"><div class="dialog-inner"><div class="dialog-toolbar"><strong id="dialog-title">Project image</strong><div class="viewer-actions"><button class="zoom-control zoom-out" type="button" aria-label="Zoom out" title="Zoom out">−</button><output class="zoom-level" aria-live="polite">100%</output><button class="zoom-control zoom-in" type="button" aria-label="Zoom in" title="Zoom in">+</button><button class="size-toggle" type="button">View full size</button><button class="dialog-close" type="button" aria-label="Close expanded image">Close ×</button></div></div><div class="dialog-image-wrap"><img class="dialog-image" alt=""></div><p class="dialog-caption"></p></div></dialog>`)
  const dialog = document.querySelector('.image-dialog')
  const wrap = dialog.querySelector('.dialog-image-wrap')
  const modalImage = dialog.querySelector('.dialog-image')
  const caption = dialog.querySelector('.dialog-caption')
  const toggleButton = dialog.querySelector('.size-toggle')
  const closeButton = dialog.querySelector('.dialog-close')
  const zoomIn = dialog.querySelector('.zoom-in')
  const zoomOut = dialog.querySelector('.zoom-out')
  const zoomLevel = dialog.querySelector('.zoom-level')
  let returnFocus
  let fitScale = 1
  let currentScale = 1
  const maxScale = () => Math.min(3, Math.max(1, fitScale * 3))
  const renderSize = () => {
    if (!modalImage.naturalWidth) return
    modalImage.style.width = `${Math.round(modalImage.naturalWidth * currentScale)}px`
    modalImage.style.height = 'auto'
    const atFit = currentScale <= fitScale + 0.001
    toggleButton.textContent = atFit ? 'View full size' : 'Fit to screen'
    wrap.classList.toggle('is-full-size', !atFit)
    zoomLevel.value = `${Math.round((currentScale / fitScale) * 100)}%`
    zoomLevel.textContent = zoomLevel.value
    zoomOut.disabled = atFit
    zoomIn.disabled = currentScale >= maxScale() - 0.001
  }
  const fitImage = () => {
    const w = Math.max(240, wrap.clientWidth - 48)
    const h = Math.max(180, wrap.clientHeight - 48)
    fitScale = Math.min(1, w / modalImage.naturalWidth, h / modalImage.naturalHeight)
    currentScale = fitScale
    renderSize()
    wrap.scrollTop = 0
    wrap.scrollLeft = 0
  }
  const setScale = (next) => {
    const oldW = modalImage.clientWidth
    const oldH = modalImage.clientHeight
    const rx = oldW ? (wrap.scrollLeft + wrap.clientWidth / 2) / oldW : 0.5
    const ry = oldH ? (wrap.scrollTop + wrap.clientHeight / 2) / oldH : 0.5
    currentScale = Math.max(fitScale, Math.min(maxScale(), next))
    renderSize()
    requestAnimationFrame(() => {
      wrap.scrollLeft = Math.max(0, modalImage.clientWidth * rx - wrap.clientWidth / 2)
      wrap.scrollTop = Math.max(0, modalImage.clientHeight * ry - wrap.clientHeight / 2)
    })
  }
  const openImage = (img) => {
    returnFocus = img
    const cap = img.closest('figure')?.querySelector('figcaption')
    const title = cap?.querySelector('b')?.textContent.replace(/[:.,]\s*$/, '') || img.closest('figure')?.querySelector('.cs-chip')?.textContent || 'Keyline'
    const text = cap ? cap.textContent.replace(cap.querySelector('b')?.textContent ?? '', '').trim() : ''
    dialog.querySelector('#dialog-title').textContent = title
    caption.textContent = text.charAt(0).toUpperCase() + text.slice(1)
    modalImage.alt = img.alt
    document.body.classList.add('dialog-open')
    dialog.showModal()
    modalImage.onload = fitImage
    modalImage.src = img.currentSrc || img.src
    closeButton.focus()
  }
  zoomIn.addEventListener('click', () => setScale(currentScale + fitScale * 0.25))
  zoomOut.addEventListener('click', () => setScale(currentScale - fitScale * 0.25))
  toggleButton.addEventListener('click', () => {
    if (currentScale <= fitScale + 0.001) setScale(Math.max(fitScale, 1))
    else fitImage()
  })
  closeButton.addEventListener('click', () => dialog.close())
  dialog.addEventListener('click', (e) => {
    if (e.target === dialog) dialog.close()
  })
  dialog.addEventListener('close', () => {
    document.body.classList.remove('dialog-open')
    modalImage.removeAttribute('src')
    returnFocus?.focus()
  })
  document.querySelectorAll('.cs-shot img, .cs-hero-figure img').forEach((img) => {
    img.tabIndex = 0
    img.setAttribute('role', 'button')
    img.setAttribute('aria-label', `Expand image: ${img.alt}`)
    img.classList.add('cs-zoomable')
    img.addEventListener('click', () => openImage(img))
    img.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault()
        openImage(img)
      }
    })
  })
})()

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
