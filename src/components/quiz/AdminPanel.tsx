'use client'

import { useEffect, useState } from 'react'
import { useTranslation } from '@/lib/i18n'
import { useGameStore } from '@/lib/game-store'
import { motion } from 'framer-motion'
import { BarChart3, Users, Gamepad2, HelpCircle, ArrowLeft } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'

interface AdminStats {
  totalGames: number
  activeGames: number
  totalPlayers: number
  totalQuestions: number
  avgDuration?: number
}

interface AdminGame {
  id: string
  code: string
  status: string
  playerCount: number
  category: string
  createdAt: string
}

interface AdminQuestion {
  id: string
  text: string
  category: string
  difficulty: string
  generatedBy: string
  createdAt: string
}

export default function AdminPanel() {
  const { t } = useTranslation()
  const { setCurrentView } = useGameStore()

  const [stats, setStats] = useState<AdminStats | null>(null)
  const [games, setGames] = useState<AdminGame[]>([])
  const [questions, setQuestions] = useState<AdminQuestion[]>([])
  const [questionCategory, setQuestionCategory] = useState('all')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true)
      try {
        const [statsRes, gamesRes, questionsRes] = await Promise.all([
          fetch('/api/admin/stats'),
          fetch('/api/admin/games'),
          fetch(`/api/admin/questions${questionCategory !== 'all' ? `?category=${questionCategory}` : ''}`),
        ])

        if (statsRes.ok) {
          const data = await statsRes.json()
          setStats(data)
        }
        if (gamesRes.ok) {
          const data = await gamesRes.json()
          setGames(Array.isArray(data) ? data : data.games || [])
        }
        if (questionsRes.ok) {
          const data = await questionsRes.json()
          setQuestions(Array.isArray(data) ? data : data.questions || [])
        }
      } catch (err) {
        console.error('Failed to fetch admin data:', err)
      } finally {
        setLoading(false)
      }
    }

    fetchData()
  }, [questionCategory])

  const statCards = [
    {
      title: t('admin.totalGames'),
      value: stats?.totalGames ?? 0,
      icon: Gamepad2,
      color: 'from-purple-500 to-purple-600',
    },
    {
      title: t('admin.activeGames'),
      value: stats?.activeGames ?? 0,
      icon: BarChart3,
      color: 'from-emerald-500 to-emerald-600',
    },
    {
      title: t('admin.totalPlayers'),
      value: stats?.totalPlayers ?? 0,
      icon: Users,
      color: 'from-amber-500 to-amber-600',
    },
    {
      title: t('admin.totalQuestions'),
      value: stats?.totalQuestions ?? 0,
      icon: HelpCircle,
      color: 'from-rose-500 to-rose-600',
    },
  ]

  return (
    <div className="min-h-[calc(100vh-3.5rem)] px-4 py-6 sm:py-10 max-w-5xl mx-auto">
      {/* Header */}
      <div className="flex items-center gap-3 mb-8">
        <Button
          variant="ghost"
          size="sm"
          onClick={() => setCurrentView('landing')}
          aria-label={t('common.close')}
        >
          <ArrowLeft className="w-4 h-4" />
        </Button>
        <h1 className="text-2xl sm:text-3xl font-bold">{t('admin.title')}</h1>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {statCards.map((stat, index) => (
          <motion.div
            key={stat.title}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: index * 0.1 }}
          >
            <Card className="border-border/50 overflow-hidden">
              <CardContent className="p-4 sm:p-6">
                <div className="flex items-center justify-between mb-3">
                  <div className={`w-10 h-10 rounded-lg bg-gradient-to-br ${stat.color} flex items-center justify-center`}>
                    <stat.icon className="w-5 h-5 text-white" />
                  </div>
                </div>
                <p className="text-2xl sm:text-3xl font-bold">{stat.value}</p>
                <p className="text-xs sm:text-sm text-muted-foreground mt-1">{stat.title}</p>
              </CardContent>
            </Card>
          </motion.div>
        ))}
      </div>

      {/* Recent Games */}
      <Card className="border-border/50 mb-8">
        <CardHeader>
          <CardTitle className="text-lg">{t('admin.recentGames')}</CardTitle>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="flex items-center justify-center py-8">
              <div className="w-8 h-8 border-4 border-purple-600 border-t-transparent rounded-full animate-spin" />
            </div>
          ) : games.length === 0 ? (
            <p className="text-center text-muted-foreground py-8">No games found</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-border/40">
                    <th className="text-left py-3 px-2 font-medium text-muted-foreground">Code</th>
                    <th className="text-left py-3 px-2 font-medium text-muted-foreground">Status</th>
                    <th className="text-left py-3 px-2 font-medium text-muted-foreground">Players</th>
                    <th className="text-left py-3 px-2 font-medium text-muted-foreground hidden sm:table-cell">Category</th>
                    <th className="text-left py-3 px-2 font-medium text-muted-foreground hidden sm:table-cell">Date</th>
                  </tr>
                </thead>
                <tbody>
                  {games.slice(0, 10).map((game) => (
                    <tr key={game.id} className="border-b border-border/20 hover:bg-muted/30 transition-colors">
                      <td className="py-2.5 px-2 font-mono font-semibold">{game.code}</td>
                      <td className="py-2.5 px-2">
                        <Badge
                          variant="outline"
                          className={`text-xs ${
                            game.status === 'FINISHED'
                              ? 'border-emerald-500 text-emerald-600'
                              : game.status === 'PLAYING'
                                ? 'border-amber-500 text-amber-600'
                                : 'border-gray-400 text-gray-600'
                          }`}
                        >
                          {game.status}
                        </Badge>
                      </td>
                      <td className="py-2.5 px-2">{game.playerCount}</td>
                      <td className="py-2.5 px-2 hidden sm:table-cell capitalize">{game.category}</td>
                      <td className="py-2.5 px-2 hidden sm:table-cell text-muted-foreground">
                        {new Date(game.createdAt).toLocaleDateString()}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Question Bank */}
      <Card className="border-border/50">
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="text-lg">{t('admin.questionBank')}</CardTitle>
            <Select value={questionCategory} onValueChange={setQuestionCategory}>
              <SelectTrigger className="w-40">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Categories</SelectItem>
                <SelectItem value="general">General</SelectItem>
                <SelectItem value="science">Science</SelectItem>
                <SelectItem value="history">History</SelectItem>
                <SelectItem value="geography">Geography</SelectItem>
                <SelectItem value="sports">Sports</SelectItem>
                <SelectItem value="entertainment">Entertainment</SelectItem>
                <SelectItem value="technology">Technology</SelectItem>
                <SelectItem value="literature">Literature</SelectItem>
                <SelectItem value="art">Art</SelectItem>
                <SelectItem value="music">Music</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="flex items-center justify-center py-8">
              <div className="w-8 h-8 border-4 border-purple-600 border-t-transparent rounded-full animate-spin" />
            </div>
          ) : questions.length === 0 ? (
            <p className="text-center text-muted-foreground py-8">No questions found</p>
          ) : (
            <div className="space-y-2 max-h-80 overflow-y-auto">
              {questions.slice(0, 20).map((question) => (
                <div
                  key={question.id}
                  className="flex items-start gap-3 p-3 rounded-lg bg-muted/50 hover:bg-muted/80 transition-colors"
                >
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium truncate">{question.text}</p>
                    <div className="flex items-center gap-2 mt-1">
                      <Badge variant="outline" className="text-xs capitalize">
                        {question.category}
                      </Badge>
                      <Badge variant="outline" className="text-xs">
                        {question.difficulty}
                      </Badge>
                      <Badge
                        variant="outline"
                        className={`text-xs ${
                          question.generatedBy === 'ai'
                            ? 'border-purple-500 text-purple-600'
                            : 'border-gray-400'
                        }`}
                      >
                        {question.generatedBy === 'ai' ? 'AI' : 'Manual'}
                      </Badge>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
