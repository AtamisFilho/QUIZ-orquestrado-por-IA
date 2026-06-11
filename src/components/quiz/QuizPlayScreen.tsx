'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import { useTranslation } from '@/lib/i18n'
import { useGameStore } from '@/lib/game-store'
import { motion, AnimatePresence } from 'framer-motion'
import { Clock, CheckCircle2, XCircle, Flame, Zap } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Progress } from '@/components/ui/progress'
import { Badge } from '@/components/ui/badge'

const OPTION_COLORS = [
  { bg: 'bg-emerald-500', hover: 'hover:bg-emerald-600', text: 'text-white', border: 'border-emerald-500', lightBg: 'bg-emerald-50 dark:bg-emerald-950/30', lightText: 'text-emerald-700 dark:text-emerald-400' },
  { bg: 'bg-amber-500', hover: 'hover:bg-amber-600', text: 'text-white', border: 'border-amber-500', lightBg: 'bg-amber-50 dark:bg-amber-950/30', lightText: 'text-amber-700 dark:text-amber-400' },
  { bg: 'bg-rose-500', hover: 'hover:bg-rose-600', text: 'text-white', border: 'border-rose-500', lightBg: 'bg-rose-50 dark:bg-rose-950/30', lightText: 'text-rose-700 dark:text-rose-400' },
  { bg: 'bg-violet-500', hover: 'hover:bg-violet-600', text: 'text-white', border: 'border-violet-500', lightBg: 'bg-violet-50 dark:bg-violet-950/30', lightText: 'text-violet-700 dark:text-violet-400' },
]

const OPTION_LETTERS = ['A', 'B', 'C', 'D']

export default function QuizPlayScreen() {
  const { t } = useTranslation()
  const {
    currentQuestion,
    currentQuestionIndex,
    totalQuestions,
    timeRemaining,
    selectedOption,
    hasSubmittedAnswer,
    answerResult,
    showResult,
    players,
    playerId,
    setHasSubmittedAnswer,
    setSelectedOption,
  } = useGameStore()

  const [questionStartTime, setQuestionStartTime] = useState<number>(Date.now())
  const optionRefs = useRef<(HTMLButtonElement | null)[]>([])
  const [nextCountdown, setNextCountdown] = useState<number | null>(null)

  // Track question start time
  useEffect(() => {
    if (currentQuestion && !showResult) {
      setQuestionStartTime(Date.now())
    }
  }, [currentQuestion, showResult])

  // Next question countdown when answer is revealed
  useEffect(() => {
    if (showResult) {
      setNextCountdown(3)
      const interval = setInterval(() => {
        setNextCountdown((prev) => {
          if (prev === null || prev <= 1) {
            clearInterval(interval)
            return null
          }
          return prev - 1
        })
      }, 1000)
      return () => clearInterval(interval)
    }
  }, [showResult])

  // Keyboard shortcuts for options (1-4, A-D)
  const handleKeyDown = useCallback((e: KeyboardEvent) => {
    if (hasSubmittedAnswer || showResult) return

    let optionIndex: number | null = null
    if (e.key >= '1' && e.key <= '4') {
      optionIndex = parseInt(e.key) - 1
    } else if (e.key.toLowerCase() >= 'a' && e.key.toLowerCase() <= 'd') {
      optionIndex = e.key.toLowerCase().charCodeAt(0) - 97
    }

    if (optionIndex !== null && optionIndex >= 0 && optionIndex < 4) {
      setSelectedOption(optionIndex)
    }

    // Enter to submit
    if (e.key === 'Enter' && selectedOption !== null && !hasSubmittedAnswer) {
      handleSubmitAnswer()
    }
  }, [hasSubmittedAnswer, showResult, selectedOption])

  useEffect(() => {
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [handleKeyDown])

  // Focus management when question changes
  useEffect(() => {
    if (currentQuestion && !showResult) {
      optionRefs.current[0]?.focus()
    }
  }, [currentQuestion, showResult])

  const handleSubmitAnswer = useCallback(() => {
    if (selectedOption === null || hasSubmittedAnswer || !currentQuestion) return

    setHasSubmittedAnswer(true)
    const responseTime = Date.now() - questionStartTime

    if (typeof window !== 'undefined') {
      window.dispatchEvent(
        new CustomEvent('quiz-submit-answer', {
          detail: {
            selectedIndex: selectedOption,
            responseTime,
          },
        })
      )
    }
  }, [selectedOption, hasSubmittedAnswer, currentQuestion, questionStartTime, setHasSubmittedAnswer])

  if (!currentQuestion) {
    return (
      <div className="min-h-[calc(100vh-3.5rem)] flex items-center justify-center">
        <div className="text-center space-y-4">
          <div className="w-12 h-12 border-4 border-purple-600 border-t-transparent rounded-full animate-spin mx-auto" />
          <p className="text-muted-foreground">{t('common.loading')}</p>
        </div>
      </div>
    )
  }

  const timePerQuestion = useGameStore.getState().gameSettings?.timePerQuestion || 20
  const timerPercent = (timeRemaining / timePerQuestion) * 100
  const isTimeLow = timeRemaining <= 5

  // Find current player's score for mini-leaderboard
  const sortedPlayers = [...players].sort((a, b) => b.score - a.score)
  const currentPlayer = players.find((p) => p.id === playerId)

  return (
    <div className="min-h-[calc(100vh-3.5rem)] flex flex-col px-4 py-4 sm:py-6 max-w-4xl mx-auto">
      {/* Top bar: Question counter + Timer + Mini-leaderboard */}
      <div className="flex items-center justify-between mb-4 gap-3">
        <Badge variant="outline" className="text-sm px-3 py-1">
          {t('quiz.question', { current: String(currentQuestionIndex + 1), total: String(totalQuestions) })}
        </Badge>

        {/* Timer */}
        <div className="flex items-center gap-2">
          <Clock className={`w-4 h-4 ${isTimeLow ? 'text-red-500 animate-pulse' : 'text-muted-foreground'}`} />
          <div className="w-24 sm:w-32">
            <Progress
              value={timerPercent}
              className={`h-2 ${isTimeLow ? '[&>div]:bg-red-500' : '[&>div]:bg-purple-500'}`}
            />
          </div>
          <span className={`text-sm font-mono font-bold min-w-[2ch] ${
            isTimeLow ? 'text-red-500 animate-pulse' : 'text-muted-foreground'
          }`}>
            {timeRemaining}
          </span>
        </div>

        {/* Current score */}
        {currentPlayer && (
          <Badge className="bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-400 border-0">
            <Zap className="w-3 h-3 mr-1" />
            {currentPlayer.score}
          </Badge>
        )}
      </div>

      {/* Category badge */}
      {currentQuestion.category && (
        <div className="flex justify-center mb-3">
          <Badge variant="secondary" className="text-xs capitalize">
            {currentQuestion.category}
          </Badge>
        </div>
      )}

      {/* Question Text */}
      <motion.div
        key={`question-${currentQuestionIndex}`}
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="flex-1 flex flex-col"
      >
        <div className="text-center mb-6 sm:mb-8">
          <h2 className="text-xl sm:text-2xl md:text-3xl font-bold leading-tight px-2">
            {currentQuestion.text}
          </h2>
        </div>

        {/* Options */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4 mb-6">
          <AnimatePresence mode="wait">
            {currentQuestion.options.map((option, index) => {
              const color = OPTION_COLORS[index]
              const isSelected = selectedOption === index
              const isCorrectOption = showResult && answerResult && index === answerResult.correctIndex
              const isWrongSelection = showResult && answerResult && isSelected && !answerResult.isCorrect

              let buttonClass = ''
              if (showResult) {
                if (isCorrectOption) {
                  buttonClass = `${color.bg} ${color.text} ring-2 ring-emerald-400 shadow-lg`
                } else if (isWrongSelection) {
                  buttonClass = 'bg-red-500 text-white ring-2 ring-red-400 shadow-lg opacity-80'
                } else {
                  buttonClass = 'bg-muted text-muted-foreground opacity-50'
                }
              } else if (isSelected) {
                buttonClass = `${color.bg} ${color.text} ring-2 ring-offset-2 ring-purple-500 shadow-md`
              } else {
                buttonClass = `${color.lightBg} ${color.lightText} border-2 border-transparent hover:border-purple-300 dark:hover:border-purple-700`
              }

              return (
                <motion.button
                  key={index}
                  ref={(el) => { optionRefs.current[index] = el }}
                  initial={{ opacity: 0, x: index % 2 === 0 ? -20 : 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.3, delay: index * 0.08 }}
                  onClick={() => !hasSubmittedAnswer && !showResult && setSelectedOption(index)}
                  disabled={hasSubmittedAnswer || showResult}
                  className={`relative flex items-center gap-3 p-4 sm:p-5 rounded-xl text-left font-medium transition-all duration-200 min-h-[56px] ${buttonClass}`}
                  aria-label={`Option ${OPTION_LETTERS[index]}: ${option}`}
                  aria-pressed={isSelected}
                >
                  <span className={`flex items-center justify-center w-8 h-8 rounded-lg text-sm font-bold shrink-0 ${
                    showResult && isCorrectOption
                      ? 'bg-white/20'
                      : isSelected && !showResult
                        ? 'bg-white/20'
                        : 'bg-black/10 dark:bg-white/10'
                  }`}>
                    {OPTION_LETTERS[index]}
                  </span>
                  <span className="text-sm sm:text-base">{option}</span>
                  {showResult && isCorrectOption && (
                    <CheckCircle2 className="w-5 h-5 ml-auto shrink-0" />
                  )}
                  {isWrongSelection && (
                    <XCircle className="w-5 h-5 ml-auto shrink-0" />
                  )}
                </motion.button>
              )
            })}
          </AnimatePresence>
        </div>

        {/* Submit Button */}
        {!showResult && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="flex justify-center"
          >
            <Button
              onClick={handleSubmitAnswer}
              disabled={selectedOption === null || hasSubmittedAnswer}
              size="lg"
              className="px-10 h-12 text-lg bg-gradient-to-r from-purple-600 to-purple-700 hover:from-purple-700 hover:to-purple-800 shadow-lg shadow-purple-500/25 disabled:opacity-50"
              aria-label={t('quiz.submitAnswer')}
            >
              {hasSubmittedAnswer ? t('quiz.waitingForOthers') : t('quiz.submitAnswer')}
            </Button>
          </motion.div>
        )}

        {/* Answer Result */}
        <AnimatePresence>
          {showResult && answerResult && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.4 }}
              className="text-center space-y-3"
            >
              {answerResult.isCorrect ? (
                <div className="space-y-2">
                  <div className="flex items-center justify-center gap-2">
                    <CheckCircle2 className="w-6 h-6 text-emerald-500" />
                    <span className="text-xl font-bold text-emerald-600 dark:text-emerald-400">
                      {t('quiz.correct', { points: String(answerResult.pointsEarned) })}
                    </span>
                  </div>
                  {currentPlayer && currentPlayer.streak >= 2 && (
                    <div className="flex items-center justify-center gap-1 text-amber-600 dark:text-amber-400">
                      <Flame className="w-5 h-5" />
                      <span className="font-semibold">
                        {t('quiz.streak', { count: String(currentPlayer.streak) })}
                      </span>
                    </div>
                  )}
                </div>
              ) : (
                <div className="flex items-center justify-center gap-2">
                  <XCircle className="w-6 h-6 text-red-500" />
                  <span className="text-lg font-semibold text-red-600 dark:text-red-400">
                    {t('quiz.incorrect', { answer: OPTION_LETTERS[answerResult.correctIndex] })}
                  </span>
                </div>
              )}

              {nextCountdown !== null && (
                <p className="text-sm text-muted-foreground">
                  {t('quiz.nextQuestion', { seconds: String(nextCountdown) })}
                </p>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>

      {/* Mini Leaderboard */}
      {players.length > 1 && (
        <div className="mt-4 pt-4 border-t border-border/40">
          <div className="flex flex-wrap gap-2 justify-center">
            {sortedPlayers.slice(0, 5).map((player, idx) => (
              <Badge
                key={player.id}
                variant={player.id === playerId ? 'default' : 'outline'}
                className={`text-xs ${
                  player.id === playerId
                    ? 'bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-400 border-0'
                    : ''
                }`}
              >
                {idx === 0 && '👑 '}
                {player.avatar} {player.name}: {player.score}
                {player.streak >= 2 && <Flame className="w-3 h-3 ml-1 text-amber-500" />}
              </Badge>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
