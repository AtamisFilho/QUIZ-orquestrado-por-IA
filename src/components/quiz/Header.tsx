'use client'

import { useTranslation, availableLocales, localeLabels, type Locale } from '@/lib/i18n'
import { useGameStore } from '@/lib/game-store'
import { Brain, Home, Settings, Wifi, WifiOff, Globe } from 'lucide-react'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { Badge } from '@/components/ui/badge'

export default function Header() {
  const { t, locale, setLocale } = useTranslation()
  const { currentView, isConnected, setCurrentView, reset } = useGameStore()

  const handleHome = () => {
    reset()
    setCurrentView('landing')
  }

  return (
    <header className="sticky top-0 z-50 w-full border-b border-border/40 bg-background/80 backdrop-blur-lg supports-[backdrop-filter]:bg-background/60">
      <div className="flex h-14 items-center justify-between px-4 sm:px-6 max-w-7xl mx-auto">
        {/* Logo */}
        <button
          onClick={handleHome}
          className="flex items-center gap-2 hover:opacity-80 transition-opacity"
          aria-label={t('app.title')}
        >
          <div className="flex items-center justify-center w-8 h-8 rounded-lg bg-gradient-to-br from-purple-500 to-purple-700">
            <Brain className="w-5 h-5 text-white" />
          </div>
          <span className="font-bold text-lg tracking-tight hidden sm:inline bg-gradient-to-r from-purple-600 to-purple-800 bg-clip-text text-transparent">
            QUIZ AI
          </span>
        </button>

        {/* Right section */}
        <div className="flex items-center gap-2">
          {/* Connection status */}
          <Badge
            variant={isConnected ? 'default' : 'destructive'}
            className={`hidden sm:flex items-center gap-1 text-xs ${
              isConnected
                ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400'
                : 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400'
            } border-0`}
          >
            {isConnected ? (
              <Wifi className="w-3 h-3" />
            ) : (
              <WifiOff className="w-3 h-3" />
            )}
            {isConnected ? t('common.connected') : t('common.disconnected')}
          </Badge>

          {/* Mobile connection dot */}
          <div
            className={`sm:hidden w-2.5 h-2.5 rounded-full ${
              isConnected ? 'bg-emerald-500' : 'bg-red-500'
            }`}
            aria-label={isConnected ? t('common.connected') : t('common.disconnected')}
          />

          {/* Language selector */}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="sm" className="gap-1.5" aria-label={t('common.language')}>
                <Globe className="w-4 h-4" />
                <span className="hidden sm:inline text-xs">{localeLabels[locale]}</span>
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              {availableLocales.map((loc) => (
                <DropdownMenuItem
                  key={loc}
                  onClick={() => setLocale(loc as Locale)}
                  className={locale === loc ? 'bg-accent' : ''}
                >
                  {localeLabels[loc]}
                </DropdownMenuItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>

          {/* Admin button */}
          {currentView !== 'playing' && currentView !== 'results' && (
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setCurrentView('admin')}
              aria-label={t('admin.title')}
            >
              <Settings className="w-4 h-4" />
            </Button>
          )}

          {/* Home button */}
          {currentView !== 'landing' && (
            <Button
              variant="ghost"
              size="sm"
              onClick={handleHome}
              aria-label="Home"
            >
              <Home className="w-4 h-4" />
            </Button>
          )}
        </div>
      </div>
    </header>
  )
}
