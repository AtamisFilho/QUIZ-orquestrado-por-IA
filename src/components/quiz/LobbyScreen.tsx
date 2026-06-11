'use client'

import { useTranslation } from '@/lib/i18n'
import { useGameStore } from '@/lib/game-store'
import { motion, AnimatePresence } from 'framer-motion'
import { Copy, Check, Crown, Play, Loader2, Wifi, WifiOff } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { Separator } from '@/components/ui/separator'
import { useState } from 'react'

export default function LobbyScreen() {
  const { t } = useTranslation()
  const {
    gameCode,
    players,
    isHost,
    gameSettings,
    isConnected,
    setCurrentView,
  } = useGameStore()

  const [copied, setCopied] = useState(false)
  const [starting, setStarting] = useState(false)

  const handleCopyCode = async () => {
    if (!gameCode) return
    try {
      await navigator.clipboard.writeText(gameCode)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch {
      // Fallback
      const textArea = document.createElement('textarea')
      textArea.value = gameCode
      document.body.appendChild(textArea)
      textArea.select()
      document.execCommand('copy')
      document.body.removeChild(textArea)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    }
  }

  const handleStartGame = () => {
    setStarting(true)
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent('quiz-start-game'))
    }
  }

  return (
    <div className="min-h-[calc(100vh-3.5rem)] flex items-center justify-center px-4 py-8">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="w-full max-w-2xl space-y-6"
      >
        {/* Room Code Card */}
        <Card className="border-purple-200 dark:border-purple-800/50 shadow-xl overflow-hidden">
          <div className="bg-gradient-to-r from-purple-600 to-purple-700 p-6 text-center">
            <p className="text-purple-200 text-sm mb-2">{t('lobby.shareCode')}</p>
            <div className="flex items-center justify-center gap-3">
              <span className="text-4xl sm:text-5xl font-mono font-bold tracking-[0.3em] text-white">
                {gameCode}
              </span>
              <Button
                variant="ghost"
                size="sm"
                onClick={handleCopyCode}
                className="text-white hover:bg-white/20 h-10 w-10 p-0"
                aria-label="Copy room code"
              >
                {copied ? <Check className="w-5 h-5" /> : <Copy className="w-5 h-5" />}
              </Button>
            </div>
            {copied && (
              <motion.p
                initial={{ opacity: 0, y: 5 }}
                animate={{ opacity: 1, y: 0 }}
                className="text-emerald-300 text-xs mt-1"
              >
                ✓ Copied!
              </motion.p>
            )}
          </div>
        </Card>

        {/* Players List */}
        <Card className="border-border/50 shadow-lg">
          <CardHeader className="pb-3">
            <CardTitle className="flex items-center justify-between">
              <span>{t('lobby.players')} ({players.length})</span>
              <Badge
                variant={isConnected ? 'default' : 'destructive'}
                className={`text-xs ${
                  isConnected
                    ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400'
                    : ''
                } border-0`}
              >
                {isConnected ? (
                  <Wifi className="w-3 h-3 mr-1" />
                ) : (
                  <WifiOff className="w-3 h-3 mr-1" />
                )}
                {isConnected ? t('common.connected') : t('common.disconnected')}
              </Badge>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2 max-h-80 overflow-y-auto pr-1">
              <AnimatePresence>
                {players.map((player, index) => (
                  <motion.div
                    key={player.id}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: 20 }}
                    transition={{ duration: 0.3, delay: index * 0.05 }}
                    className="flex items-center gap-3 p-3 rounded-lg bg-muted/50 hover:bg-muted/80 transition-colors"
                  >
                    <Avatar className="h-10 w-10 border-2 border-background">
                      <AvatarFallback className="bg-purple-100 dark:bg-purple-900/30 text-lg">
                        {player.avatar}
                      </AvatarFallback>
                    </Avatar>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="font-medium truncate">{player.name}</span>
                        {player.isHost && (
                          <Badge className="bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400 border-0 text-xs">
                            <Crown className="w-3 h-3 mr-1" />
                            {t('lobby.youAreHost')}
                          </Badge>
                        )}
                      </div>
                    </div>
                    <div
                      className={`w-2.5 h-2.5 rounded-full ${
                        player.isConnected ? 'bg-emerald-500' : 'bg-gray-300 dark:bg-gray-600'
                      }`}
                      aria-label={player.isConnected ? t('common.connected') : t('common.disconnected')}
                    />
                  </motion.div>
                ))}
              </AnimatePresence>

              {players.length === 0 && (
                <p className="text-center text-muted-foreground py-4">
                  {t('common.loading')}
                </p>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Settings Summary */}
        {gameSettings && (
          <Card className="border-border/50">
            <CardContent className="pt-4 pb-4">
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-sm">
                <div className="text-center">
                  <p className="text-muted-foreground text-xs">{t('gameSetup.category')}</p>
                  <p className="font-medium capitalize">
                    {t(`category.${gameSettings.category}` as Parameters<typeof t>[0]) !== `category.${gameSettings.category}`
                      ? t(`category.${gameSettings.category}` as Parameters<typeof t>[0])
                      : gameSettings.category}
                  </p>
                </div>
                <div className="text-center">
                  <p className="text-muted-foreground text-xs">{t('gameSetup.difficulty')}</p>
                  <p className="font-medium">{t(`difficulty.${gameSettings.difficulty}` as Parameters<typeof t>[0])}</p>
                </div>
                <div className="text-center">
                  <p className="text-muted-foreground text-xs">{t('gameSetup.questionCount')}</p>
                  <p className="font-medium">{gameSettings.questionCount}</p>
                </div>
                <div className="text-center">
                  <p className="text-muted-foreground text-xs">{t('gameSetup.timePerQuestion')}</p>
                  <p className="font-medium">{gameSettings.timePerQuestion}s</p>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        <Separator />

        {/* Action Area */}
        <div className="text-center space-y-4">
          {isHost ? (
            <Button
              onClick={handleStartGame}
              disabled={starting || players.length < 1}
              size="lg"
              className="px-12 h-14 text-lg bg-gradient-to-r from-purple-600 to-purple-700 hover:from-purple-700 hover:to-purple-800 shadow-lg shadow-purple-500/25"
              aria-label={t('lobby.startGame')}
            >
              {starting ? (
                <>
                  <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                  {t('common.loading')}
                </>
              ) : (
                <>
                  <Play className="w-5 h-5 mr-2" />
                  {t('lobby.startGame')}
                </>
              )}
            </Button>
          ) : (
            <div className="flex flex-col items-center gap-2 py-4">
              <Loader2 className="w-6 h-6 animate-spin text-purple-600" />
              <p className="text-muted-foreground">{t('lobby.waitingForHost')}</p>
            </div>
          )}
        </div>
      </motion.div>
    </div>
  )
}
