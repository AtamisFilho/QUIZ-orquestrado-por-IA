import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { isValidGameCode } from '@/lib/game-utils'

interface PlayerResult {
  id: string
  name: string
  score: number
  streak: number
}

interface FinishGameBody {
  players: PlayerResult[]
}

interface RouteParams {
  params: Promise<{ code: string }>
}

export async function POST(
  request: NextRequest,
  { params }: RouteParams
) {
  try {
    const { code } = await params
    const body: FinishGameBody = await request.json()
    const { players } = body

    if (!code || !isValidGameCode(code)) {
      return NextResponse.json({ error: 'Invalid game code format' }, { status: 400 })
    }

    if (!players || !Array.isArray(players) || players.length === 0) {
      return NextResponse.json({ error: 'players array is required' }, { status: 400 })
    }

    const game = await db.game.findUnique({
      where: { code: code.toUpperCase() },
      include: { players: true, questions: true },
    })

    if (!game) {
      return NextResponse.json({ error: 'Game not found' }, { status: 404 })
    }

    if (game.status !== 'PLAYING') {
      return NextResponse.json(
        { error: 'Game is not in PLAYING status' },
        { status: 409 }
      )
    }

    // Update each player's score and streak
    const updatePromises = players.map(async (playerResult) => {
      const existingPlayer = game.players.find((p) => p.id === playerResult.id)
      if (existingPlayer) {
        return db.player.update({
          where: { id: playerResult.id },
          data: {
            score: playerResult.score,
            streak: playerResult.streak,
          },
        })
      }
      return null
    })

    await Promise.all(updatePromises)

    // Calculate stats
    const totalQuestions = game.questions.length
    const perfectScores = players.filter((p) => p.score > 0).length
    const averageScore = players.reduce((sum, p) => sum + p.score, 0) / players.length

    // Update game status
    await db.game.update({
      where: { id: game.id },
      data: { status: 'FINISHED' },
    })

    // Create game stats record
    await db.gameStats.create({
      data: {
        gameId: game.id,
        totalQuestions,
        averageResponseTimeMs: Math.round(averageScore),
        perfectScores,
      },
    })

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('[Game Finish] Error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
