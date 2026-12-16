import { FlaskConical, Menu as MenuIcon, Moon, Sun } from 'lucide-react'
import type { ReactNode } from 'react'
import { Button, IconButton } from '../../components/Button'
import { Menu, MenuItem, MenuSection, MenuTrigger } from '../../components/Menu'
import { Tooltip, TooltipTrigger } from '../../components/Tooltip'
import { useStore, type DemoSettings } from '../store'

/**
 * Top bar: breadcrumbs, demo controls (to reach loading / error / empty
 * states on purpose) and the theme toggle.
 */
export function TopBar({ breadcrumbs, onOpenNav }: { breadcrumbs: ReactNode; onOpenNav: () => void }) {
  const { theme, setTheme, demo, setDemo } = useStore()
  return (
    <header className="sticky top-0 z-20 flex h-12 shrink-0 items-center gap-2 border-b border-line bg-canvas/85 px-4 backdrop-blur-md lg:px-6">
      <IconButton aria-label="Open navigation" icon={<MenuIcon />} onPress={onOpenNav} className="-ml-1.5 lg:hidden" />
      <div className="min-w-0 flex-1">{breadcrumbs}</div>
      <MenuTrigger>
        <Button size="sm" variant="ghost" iconStart={<FlaskConical />}>
          <span className="hidden sm:inline">Demo</span>
          {(demo.failRequests || demo.emptyWorkspace || demo.latency === 'slow') && (
            <span aria-label="(scenario active)" className="size-1.5 rounded-full bg-warning-solid" />
          )}
        </Button>
        <Menu aria-label="Demo scenarios" className="w-60">
          <MenuSection
            title="Network latency"
            selectionMode="single"
            selectedKeys={[demo.latency]}
            onSelectionChange={(keys) => {
              const [k] = keys as Set<string>
              if (k) setDemo({ latency: k as DemoSettings['latency'] })
            }}
          >
            <MenuItem id="none">Instant</MenuItem>
            <MenuItem id="normal">Realistic (~0.5s)</MenuItem>
            <MenuItem id="slow">Slow (~2s)</MenuItem>
          </MenuSection>
          <MenuSection
            title="Scenarios"
            selectionMode="multiple"
            selectedKeys={[demo.failRequests && 'fail', demo.emptyWorkspace && 'empty'].filter(Boolean) as string[]}
            onSelectionChange={(keys) => {
              const set = keys as Set<string>
              setDemo({ failRequests: set.has('fail'), emptyWorkspace: set.has('empty') })
            }}
          >
            <MenuItem id="fail">Fail all requests</MenuItem>
            <MenuItem id="empty">Empty workspace</MenuItem>
          </MenuSection>
        </Menu>
      </MenuTrigger>
      <TooltipTrigger>
        <IconButton
          aria-label={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
          icon={theme === 'dark' ? <Sun /> : <Moon />}
          onPress={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
        />
        <Tooltip placement="bottom">{theme === 'dark' ? 'Light theme' : 'Dark theme'}</Tooltip>
      </TooltipTrigger>
    </header>
  )
}
