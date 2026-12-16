import { useEffect, useRef, useState } from 'react'
import { Dialog as RACDialog, Modal, ModalOverlay } from 'react-aria-components'
import { Breadcrumb, Breadcrumbs } from '../components/Breadcrumbs'
import { Button } from '../components/Button'
import { EmptyState } from '../components/EmptyState'
import { ToastRegion } from '../components/Toast'
import { AuditLogPage } from './audit/AuditLogPage'
import { IdentitiesPage } from './identities/IdentitiesPage'
import { IdentityDetailPage } from './identities/IdentityDetailPage'
import { Sidebar } from './layout/Sidebar'
import { TopBar } from './layout/TopBar'
import { navigate, paths, useRoute, type Route } from './router'
import { SettingsPage } from './settings/SettingsPage'
import { StoreProvider, useStore } from './store'

export default function App() {
  return (
    <StoreProvider>
      <Shell />
      <ToastRegion />
    </StoreProvider>
  )
}

function Shell() {
  const route = useRoute()
  const [navOpen, setNavOpen] = useState(false)
  const mainRef = useRef<HTMLElement>(null)
  const titles = usePageTitle(route)

  // On route change: reset scroll and move focus to the page so screen readers start at the top.
  useEffect(() => {
    document.title = `${titles.at(-1)} · Keyline Console`
    window.scrollTo(0, 0)
    mainRef.current?.focus({ preventScroll: true })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [route.name, route.name === 'identity' ? route.id : null])

  return (
    <div className="min-h-dvh bg-canvas text-fg">
      <a
        href="#main"
        onClick={(e) => {
          e.preventDefault()
          mainRef.current?.focus()
        }}
        className="sr-only z-50 rounded-md bg-accent px-3 py-2 font-medium text-on-accent focus:not-sr-only focus:fixed focus:top-2 focus:left-2"
      >
        Skip to content
      </a>
      <aside className="fixed inset-y-0 left-0 hidden w-60 border-r border-line lg:block">
        <Sidebar route={route} />
      </aside>

      {/* Mobile navigation drawer */}
      <ModalOverlay isOpen={navOpen} onOpenChange={setNavOpen} isDismissable className="fixed inset-0 z-50 bg-overlay data-[entering]:animate-fade-in lg:hidden">
        <Modal className="fixed inset-y-0 left-0 w-72 border-r border-line shadow-lg data-[entering]:animate-[kl-drawer-in-left_240ms_var(--ease-out-quint)]">
          <RACDialog aria-label="Navigation" className="h-full outline-none">
            <Sidebar route={route} onNavigate={() => setNavOpen(false)} />
          </RACDialog>
        </Modal>
      </ModalOverlay>

      <div className="flex min-h-dvh flex-col lg:pl-60">
        <TopBar onOpenNav={() => setNavOpen(true)} breadcrumbs={<PageBreadcrumbs route={route} />} />
        <main id="main" ref={mainRef} tabIndex={-1} aria-label={titles.at(-1)} className="mx-auto w-full max-w-[1280px] flex-1 px-4 py-6 outline-none lg:px-8 lg:py-8">
          <Page route={route} />
        </main>
      </div>
    </div>
  )
}

function usePageTitle(route: Route): string[] {
  const { identities } = useStore()
  switch (route.name) {
    case 'identities':
      return ['Identities']
    case 'identity':
      return ['Identities', identities.find((i) => i.id === route.id)?.name ?? route.id]
    case 'audit':
      return ['Audit log']
    case 'settings':
      return ['Settings']
    default:
      return ['Not found']
  }
}

function PageBreadcrumbs({ route }: { route: Route }) {
  const titles = usePageTitle(route)
  const hrefs = route.name === 'identity' ? [paths.identities] : []
  return (
    <Breadcrumbs>
      <Breadcrumb href={paths.identities}>Northwind</Breadcrumb>
      {titles.map((t, i) => (
        <Breadcrumb key={t} href={i < titles.length - 1 ? hrefs[i] : undefined}>
          {t}
        </Breadcrumb>
      ))}
    </Breadcrumbs>
  )
}

function Page({ route }: { route: Route }) {
  switch (route.name) {
    case 'identities':
      return <IdentitiesPage />
    case 'identity':
      return <IdentityDetailPage key={route.id} id={route.id} tab={route.tab} />
    case 'audit':
      return <AuditLogPage />
    case 'settings':
      return <SettingsPage />
    default:
      return (
        <EmptyState
          title="Page not found"
          description="This address doesn't match any page in the console."
          action={<Button onPress={() => navigate(paths.identities)}>Go to identities</Button>}
        />
      )
  }
}
