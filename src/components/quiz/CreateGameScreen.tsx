'use client'

import { useState } from 'react'
import { useTranslation, type Locale } from '@/lib/i18n'
import { useGameStore, type GameSettings } from '@/lib/game-store'
import { CATEGORY_LABELS } from '@/lib/game-utils'
import { motion } from 'framer-motion'
import { Loader2, Brain } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Button } from '@/components/ui/button'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Slider } from '@/components/ui/slider'

const DIFFICULTY_OPTIONS: GameSettings['difficulty'][] = ['EASY', 'MEDIUM', 'HARD', 'MIXED']
const QUESTION_COUNTS = [5, 10, 15, 20]
const TIME_OPTIONS = [10, 15, 20, 30, 45, 60]
const LANGUAGES: { value: string; label: string }[] = [
  { value: 'pt-BR', label: 'Português (BR)' },
  { value: 'en-US', label: 'English (US)' },
  { value: 'es-ES', label: 'Español (ES)' },
]

export default function CreateGameScreen() {
  const { t } = useTranslation()
  const { setCurrentView, setPlayerInfo, setGameInfo, setGameSettings, setPlayers, setIsHost } = useGameStore()

  const [playerName, setPlayerName] = useState('')
  const [category, setCategory] = useState('general')
  const [difficulty, setDifficulty] = useState<GameSettings['difficulty']>('MEDIUM')
  const [language, setLanguage] = useState('pt-BR')
  const [maxPlayers, setMaxPlayers] = useState([8])
  const [questionCount, setQuestionCount] = useState('10')
  const [timePerQuestion, setTimePerQuestion] = useState('20')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!playerName.trim()) return

    setLoading(true)
    setError(null)

    try {
      const settings: GameSettings = {
        category,
        difficulty,
        language,
        maxPlayers: maxPlayers[0],
        questionCount: parseInt(questionCount),
        timePerQuestion: parseInt(timePerQuestion),
      }

      // Call API to create game
      const res = await fetch('/api/game/create', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          hostName: playerName.trim(),
          settings,
        }),
      })

      if (!res.ok) {
        const data = await res.json()
        throw new Error(data.error || 'Failed to create game')
      }

      const data = await res.json()

      // Set store data
      setPlayerInfo({
        id: data.playerId,
        name: playerName.trim(),
        avatar: data.avatar || '🎮',
        isHost: true,
      })
      setGameInfo({ code: data.gameCode, id: data.gameId })
      setGameSettings(settings)
      setPlayers(data.players || [])
      setIsHost(true)

      // Emit socket event - the socket connection is handled in page.tsx
      // We store the data so the socket handler can use it
      if (typeof window !== 'undefined') {
        window.dispatchEvent(
          new CustomEvent('quiz-create-room', {
            detail: { settings, playerName: playerName.trim(), playerId: data.playerId },
          })
        )
      }

      setCurrentView('lobby')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to create game')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-[calc(100vh-3.5rem)] flex items-center justify-center px-4 py-8">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="w-full max-w-lg"
      >
        <Card className="border-border/50 shadow-xl">
          <CardHeader className="text-center pb-2">
            <div className="flex items-center justify-center w-12 h-12 rounded-xl bg-gradient-to-br from-purple-500 to-purple-700 mx-auto mb-3">
              <Brain className="w-6 h-6 text-white" />
            </div>
            <CardTitle className="text-2xl">{t('gameSetup.title')}</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-5">
              {/* Player Name */}
              <div className="space-y-2">
                <Label htmlFor="playerName">{t('join.enterName')}</Label>
                <Input
                  id="playerName"
                  value={playerName}
                  onChange={(e) => setPlayerName(e.target.value)}
                  placeholder={t('join.enterName')}
                  maxLength={20}
                  required
                  className="h-11"
                />
              </div>

              {/* Category */}
              <div className="space-y-2">
                <Label>{t('gameSetup.category')}</Label>
                <Select value={category} onValueChange={setCategory}>
                  <SelectTrigger className="h-11">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {Object.entries(CATEGORY_LABELS).map(([key, label]) => (
                      <SelectItem key={key} value={key}>
                        {t(`category.${key}` as Parameters<typeof t>[0]) !== `category.${key}`
                          ? t(`category.${key}` as Parameters<typeof t>[0])
                          : label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* Difficulty */}
              <div className="space-y-2">
                <Label>{t('gameSetup.difficulty')}</Label>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {DIFFICULTY_OPTIONS.map((d) => (
                    <button
                      key={d}
                      type="button"
                      onClick={() => setDifficulty(d)}
                      className={`px-3 py-2 rounded-lg text-sm font-medium transition-all border ${
                        difficulty === d
                          ? 'bg-purple-600 text-white border-purple-600 shadow-md shadow-purple-500/25'
                          : 'bg-background border-border hover:border-purple-300 dark:hover:border-purple-700'
                      }`}
                      aria-pressed={difficulty === d}
                      aria-label={t(`difficulty.${d}` as Parameters<typeof t>[0])}
                    >
                      {t(`difficulty.${d}` as Parameters<typeof t>[0])}
                    </button>
                  ))}
                </div>
              </div>

              {/* Question Language */}
              <div className="space-y-2">
                <Label>{t('gameSetup.language')}</Label>
                <Select value={language} onValueChange={setLanguage}>
                  <SelectTrigger className="h-11">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {LANGUAGES.map((lang) => (
                      <SelectItem key={lang.value} value={lang.value}>
                        {lang.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* Max Players */}
              <div className="space-y-2">
                <Label className="flex justify-between">
                  <span>{t('gameSetup.maxPlayers')}</span>
                  <span className="text-purple-600 dark:text-purple-400 font-semibold">{maxPlayers[0]}</span>
                </Label>
                <Slider
                  value={maxPlayers}
                  onValueChange={setMaxPlayers}
                  min={2}
                  max={20}
                  step={1}
                  className="w-full"
                />
                <div className="flex justify-between text-xs text-muted-foreground">
                  <span>2</span>
                  <span>20</span>
                </div>
              </div>

              {/* Question Count */}
              <div className="space-y-2">
                <Label>{t('gameSetup.questionCount')}</Label>
                <div className="grid grid-cols-4 gap-2">
                  {QUESTION_COUNTS.map((count) => (
                    <button
                      key={count}
                      type="button"
                      onClick={() => setQuestionCount(String(count))}
                      className={`px-3 py-2 rounded-lg text-sm font-medium transition-all border ${
                        questionCount === String(count)
                          ? 'bg-purple-600 text-white border-purple-600 shadow-md shadow-purple-500/25'
                          : 'bg-background border-border hover:border-purple-300 dark:hover:border-purple-700'
                      }`}
                      aria-pressed={questionCount === String(count)}
                    >
                      {count}
                    </button>
                  ))}
                </div>
              </div>

              {/* Time per Question */}
              <div className="space-y-2">
                <Label>{t('gameSetup.timePerQuestion')}</Label>
                <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
                  {TIME_OPTIONS.map((time) => (
                    <button
                      key={time}
                      type="button"
                      onClick={() => setTimePerQuestion(String(time))}
                      className={`px-2 py-2 rounded-lg text-sm font-medium transition-all border ${
                        timePerQuestion === String(time)
                          ? 'bg-purple-600 text-white border-purple-600 shadow-md shadow-purple-500/25'
                          : 'bg-background border-border hover:border-purple-300 dark:hover:border-purple-700'
                      }`}
                      aria-pressed={timePerQuestion === String(time)}
                    >
                      {time}s
                    </button>
                  ))}
                </div>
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
                disabled={loading || !playerName.trim()}
                className="w-full h-12 text-lg bg-gradient-to-r from-purple-600 to-purple-700 hover:from-purple-700 hover:to-purple-800 shadow-lg shadow-purple-500/25"
              >
                {loading ? (
                  <>
                    <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                    {t('common.loading')}
                  </>
                ) : (
                  t('gameSetup.createRoom')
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
