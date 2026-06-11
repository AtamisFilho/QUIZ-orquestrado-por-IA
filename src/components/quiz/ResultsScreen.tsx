'use client'

import { useTranslation } from '@/lib/i18n'
import { useGameStore } from '@/lib/game-store'
import { motion } from 'framer-motion'
import { Trophy, Medal, Home, RotateCcw, Flame, Crown } from 'lucide-react'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'

function PodiumPlace({
  player,
  place,
  delay,
}: {
  player: { name: string; avatar: string; score: number; streak: number } | null
  place: 1 | 2 | 3
  delay: number
}) {
  const { t } = useTranslation()

  const sizeClasses = {
    1: 'w-20 h-20 text-3xl',
    2: 'w-16 h-16 text-2xl',
    3: 'w-14 h-14 text-xl',
  }

  const bgClasses = {
    1: 'bg-gradient-to-br from-amber-400 to-amber-600 shadow-xl shadow-amber-500/30',
    2: 'bg-gradient-to-br from-gray-300 to-gray-500 shadow-xl shadow-gray-400/30',
    3: 'bg-gradient-to-br from-orange-400 to-orange-600 shadow-xl shadow-orange-500/30',
  }

  const podiumHeight = {
    1: 'h-28',
    2: 'h-20',
    3: 'h-14',
  }

  const podiumBg = {
    1: 'bg-amber-500',
    2: 'bg-gray-400',
    3: 'bg-orange-500',
  }

  if (!player) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 0.3, y: 0 }}
        transition={{ duration: 0.5, delay }}
        className="flex flex-col items-center"
      >
        <div className={`${sizeClasses[place]} rounded-full ${bgClasses[place]} flex items-center justify-center mb-2 opacity-30`}>
          ?
        </div>
        <div className={`${podiumHeight[place]} w-20 sm:w-24 ${podiumBg[place]} rounded-t-lg opacity-30 flex items-center justify-center`}>
          <span className="text-white font-bold text-xl">{place}</span>
        </div>
      </motion.div>
    )
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay }}
      className="flex flex-col items-center"
    >
      {place === 1 && (
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ duration: 0.5, delay: delay + 0.3, type: 'spring' }}
        >
          <Crown className="w-8 h-8 text-amber-500 mb-1" />
        </motion.div>
      )}
      <motion.div
        whileHover={{ scale: 1.05 }}
        className={`${sizeClasses[place]} rounded-full ${bgClasses[place]} flex items-center justify-center mb-2 cursor-default`}
      >
        <span>{player.avatar}</span>
      </motion.div>
      <p className="font-semibold text-sm text-center max-w-[80px] truncate mb-1">{player.name}</p>
      <p className="text-xs text-muted-foreground mb-2">{player.score} pts</p>
      {player.streak >= 2 && (
        <Badge className="bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400 border-0 text-xs mb-1">
          <Flame className="w-3 h-3 mr-1" />
          {t('quiz.streak', { count: String(player.streak) })}
        </Badge>
      )}
      <div className={`${podiumHeight[place]} w-20 sm:w-24 ${podiumBg[place]} rounded-t-lg flex items-center justify-center`}>
        <span className="text-white font-bold text-xl">{place}</span>
      </div>
    </motion.div>
  )
}

export default function ResultsScreen() {
  const { t } = useTranslation()
  const { finalResults, playerId, setCurrentView, reset } = useGameStore()

  const handlePlayAgain = () => {
    reset()
    setCurrentView('create')
  }

  const handleHome = () => {
    reset()
    setCurrentView('landing')
  }

  const topThree = finalResults.slice(0, 3)
  const rest = finalResults.slice(3)
  const currentPlayer = finalResults.find((p) => p.id === playerId)
  const playerRank = finalResults.findIndex((p) => p.id === playerId) + 1

  return (
    <div className="min-h-[calc(100vh-3.5rem)] flex flex-col px-4 py-6 sm:py-10 max-w-3xl mx-auto">
      {/* Title & Trophy */}
      <motion.div
        initial={{ opacity: 0, scale: 0.8 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.6, type: 'spring' }}
        className="text-center mb-8"
      >
        <motion.div
          animate={{ rotate: [0, -10, 10, -10, 0] }}
          transition={{ duration: 0.6, delay: 0.5 }}
        >
          <Trophy className="w-16 h-16 text-amber-500 mx-auto mb-4" />
        </motion.div>
        <h1 className="text-3xl sm:text-4xl font-bold mb-2">{t('results.title')}</h1>
        {finalResults.length > 0 && (
          <p className="text-lg text-amber-600 dark:text-amber-400 font-semibold">
            {t('results.winner', { name: finalResults[0].name })}
          </p>
        )}
        {currentPlayer && (
          <p className="text-muted-foreground mt-1">
            {t('results.yourScore', { score: String(currentPlayer.score) })} #{playerRank}
          </p>
        )}
      </motion.div>

      {/* Podium */}
      <div className="flex items-end justify-center gap-3 sm:gap-6 mb-10">
        {/* 2nd place */}
        <PodiumPlace player={topThree[1] || null} place={2} delay={0.3} />
        {/* 1st place */}
        <PodiumPlace player={topThree[0] || null} place={1} delay={0.1} />
        {/* 3rd place */}
        <PodiumPlace player={topThree[2] || null} place={3} delay={0.5} />
      </div>

      {/* Full Leaderboard */}
      {rest.length > 0 && (
        <Card className="border-border/50 shadow-lg mb-8">
          <CardContent className="pt-4 pb-2">
            <div className="space-y-2 max-h-64 overflow-y-auto">
              {rest.map((player, index) => (
                <motion.div
                  key={player.id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.3, delay: 0.6 + index * 0.05 }}
                  className={`flex items-center gap-3 p-3 rounded-lg ${
                    player.id === playerId
                      ? 'bg-purple-50 dark:bg-purple-950/30 border border-purple-200 dark:border-purple-800'
                      : 'bg-muted/50'
                  }`}
                >
                  <span className="w-8 text-center font-bold text-muted-foreground">
                    {index + 4}
                  </span>
                  <span className="text-lg">{player.avatar}</span>
                  <span className="flex-1 font-medium truncate">{player.name}</span>
                  {player.streak >= 2 && (
                    <Flame className="w-4 h-4 text-amber-500" />
                  )}
                  <span className="font-semibold text-sm">{player.score} pts</span>
                </motion.div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Action Buttons */}
      <div className="mt-auto flex flex-col sm:flex-row gap-3 justify-center">
        <Button
          onClick={handlePlayAgain}
          size="lg"
          className="bg-gradient-to-r from-purple-600 to-purple-700 hover:from-purple-700 hover:to-purple-800 shadow-lg shadow-purple-500/25"
        >
          <RotateCcw className="w-4 h-4 mr-2" />
          {t('results.playAgain')}
        </Button>
        <Button
          onClick={handleHome}
          variant="outline"
          size="lg"
          className="border-2"
        >
          <Home className="w-4 h-4 mr-2" />
          {t('results.backToHome')}
        </Button>
      </div>
    </div>
  )
}
