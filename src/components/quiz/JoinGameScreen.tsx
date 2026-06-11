'use client'

import { useState, useRef, useCallback, useEffect } from 'react'
import { useTranslation } from '@/lib/i18n'
import { useGameStore } from '@/lib/game-store'
import { motion } from 'framer-motion'
import { Loader2, LogIn } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'

export default function JoinGameScreen() {
  const { t } = useTranslation()
  const { setCurrentView, setPlayerInfo, setGameInfo, setGameSettings, setPlayers } = useGameStore()

  const [codeDigits, setCodeDigits] = useState<string[]>(['', '', '', '', '', ''])
  const [playerName, setPlayerName] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const inputRefs = useRef<(HTMLInputElement | null)[]>([])

  const code = codeDigits.join('').toUpperCase()

  const focusInput = useCallback((index: number) => {
    inputRefs.current[index]?.focus()
  }, [])

  const handleDigitChange = useCallback((index: number, value: string) => {
    const digit = value.slice(-1).toUpperCase()
    if (digit && !/^[A-HJ-NP-Z2-9]$/.test(digit)) return

    const newDigits = [...codeDigits]
    newDigits[index] = digit
    setCodeDigits(newDigits)

    // Auto-advance to next input
    if (digit && index < 5) {
      focusInput(index + 1)
    }
  }, [codeDigits, focusInput])

  const handleKeyDown = useCallback((index: number, e: React.KeyboardEvent) => {
    if (e.key === 'Backspace' && !codeDigits[index] && index > 0) {
      focusInput(index - 1)
    }
  }, [codeDigits, focusInput])

  const handlePaste = useCallback((e: React.ClipboardEvent) => {
    e.preventDefault()
    const pasted = e.clipboardData.getData('text').toUpperCase().replace(/[^A-HJ-NP-Z2-9]/g, '')
    const digits = pasted.slice(0, 6).split('')
    const newDigits = [...codeDigits]
    digits.forEach((d, i) => {
      if (i < 6) newDigits[i] = d
    })
    setCodeDigits(newDigits)
    const nextEmpty = newDigits.findIndex((d) => !d)
    focusInput(nextEmpty === -1 ? 5 : nextEmpty)
  }, [codeDigits, focusInput])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (code.length !== 6 || !playerName.trim()) return

    setLoading(true)
    setError(null)

    try {
      const res = await fetch(`/api/game/${code}/join`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ playerName: playerName.trim() }),
      })

      if (!res.ok) {
        const data = await res.json()
        if (data.error?.includes('full')) {
          throw new Error(t('join.roomFull'))
        }
        if (data.error?.includes('name') || data.error?.includes('taken')) {
          throw new Error(t('join.nameTaken'))
        }
        throw new Error(t('join.invalidCode'))
      }

      const data = await res.json()

      setPlayerInfo({
        id: data.playerId,
        name: playerName.trim(),
        avatar: data.avatar || '🎮',
        isHost: false,
      })
      setGameInfo({ code, id: data.gameId })

      // Emit socket event
      if (typeof window !== 'undefined') {
        window.dispatchEvent(
          new CustomEvent('quiz-join-room', {
            detail: { code, playerName: playerName.trim(), playerId: data.playerId },
          })
        )
      }

      setCurrentView('lobby')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to join game')
    } finally {
      setLoading(false)
    }
  }

  // Keyboard shortcut: Enter to submit when form is valid
  useEffect(() => {
    const handleGlobalKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Enter' && code.length === 6 && playerName.trim() && !loading) {
        handleSubmit(e as unknown as React.FormEvent)
      }
    }
    window.addEventListener('keydown', handleGlobalKeyDown)
    return () => window.removeEventListener('keydown', handleGlobalKeyDown)
  }, [code, playerName, loading, handleSubmit])

  return (
    <div className="min-h-[calc(100vh-3.5rem)] flex items-center justify-center px-4 py-8">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="w-full max-w-md"
      >
        <Card className="border-border/50 shadow-xl">
          <CardHeader className="text-center pb-2">
            <div className="flex items-center justify-center w-12 h-12 rounded-xl bg-gradient-to-br from-purple-500 to-purple-700 mx-auto mb-3">
              <LogIn className="w-6 h-6 text-white" />
            </div>
            <CardTitle className="text-2xl">{t('join.title')}</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-6">
              {/* Room Code - OTP style */}
              <div className="space-y-2">
                <Label className="text-center block">{t('join.enterCode')}</Label>
                <div
                  className="flex gap-2 justify-center"
                  onPaste={handlePaste}
                  role="group"
                  aria-label={t('join.enterCode')}
                >
                  {codeDigits.map((digit, index) => (
                    <Input
                      key={index}
                      ref={(el) => { inputRefs.current[index] = el }}
                      type="text"
                      inputMode="text"
                      maxLength={1}
                      value={digit}
                      onChange={(e) => handleDigitChange(index, e.target.value)}
                      onKeyDown={(e) => handleKeyDown(index, e)}
                      onFocus={() => inputRefs.current[index]?.select()}
                      className={`w-11 h-14 text-center text-xl font-bold uppercase rounded-lg border-2 transition-all ${
                        digit
                          ? 'border-purple-500 bg-purple-50 dark:bg-purple-950/30 text-purple-700 dark:text-purple-300'
                          : 'border-border'
                      }`}
                      aria-label={`Code digit ${index + 1}`}
                    />
                  ))}
                </div>
              </div>

              {/* Player Name */}
              <div className="space-y-2">
                <Label htmlFor="joinPlayerName">{t('join.enterName')}</Label>
                <Input
                  id="joinPlayerName"
                  value={playerName}
                  onChange={(e) => setPlayerName(e.target.value)}
                  placeholder={t('join.enterName')}
                  maxLength={20}
                  required
                  className="h-11"
                />
              </div>

              {/* Error */}
              {error && (
                <div className="text-sm text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-950/30 p-3 rounded-lg">
                  {error}
                </div>
              )}

              {/* Submit */}
              <Button
                type="submit"
                disabled={loading || code.length !== 6 || !playerName.trim()}
                className="w-full h-12 text-lg bg-gradient-to-r from-purple-600 to-purple-700 hover:from-purple-700 hover:to-purple-800 shadow-lg shadow-purple-500/25"
              >
                {loading ? (
                  <>
                    <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                    {t('common.loading')}
                  </>
                ) : (
                  t('join.join')
                )}
              </Button>

              <Button
                type="button"
                variant="ghost"
                className="w-full"
                onClick={() => setCurrentView('landing')}
              >
                {t('common.cancel')}
              </Button>
            </form>
          </CardContent>
        </Card>
      </motion.div>
    </div>
  )
}
