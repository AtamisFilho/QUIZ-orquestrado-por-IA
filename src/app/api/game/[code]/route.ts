import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { isValidGameCode } from '@/lib/game-utils'

interface RouteParams {
  params: Promise<{ code: string }>
}

export async function GET(
  _request: NextRequest,
  { params }: RouteParams
) {
  try {
    const { code } = await params

    if (!code || !isValidGameCode(code)) {
      return NextResponse.json({ error: 'Invalid game code format' }, { status: 400 })
    }

    const game = await db.game.findUnique({
      where: { code: code.toUpperCase() },
      include: {
        players: {
          orderBy: { createdAt: 'asc' },
        },
        questions: {
          orderBy: { order: 'asc' },
        },
        stats: true,
      },
    })

    if (!game) {
      return NextResponse.json({ error: 'Game not found' }, { status: 404 })
    }

    // Build current question if game is playing
    const currentQuestion = game.status !== 'WAITING' && game.questions.length > 0
      ? game.questions[Math.min(game.currentQuestionIndex, game.questions.length - 1)]
      : null

    return NextResponse.json({
      game: {
        id: game.id,
        code: game.code,
        status: game.status,
        category: game.category,
        difficulty: game.difficulty,
        language: game.language,
        maxPlayers: game.maxPlayers,
        questionCount: game.questionCount,
        timePerQuestion: game.timePerQuestion,
        currentQuestionIndex: game.currentQuestionIndex,
        createdAt: game.createdAt,
        updatedAt: game.updatedAt,
      },
      players: game.players.map((p) => ({
        id: p.id,
        name: p.name,
        avatar: p.avatar,
        score: p.score,
        streak: p.streak,
        isHost: p.isHost,
        isConnected: p.isConnected,
      })),
      currentQuestion: currentQuestion
        ? {
            id: currentQuestion.id,
            text: currentQuestion.text,
            optionA: currentQuestion.optionA,
            optionB: currentQuestion.optionB,
            optionC: currentQuestion.optionC,
            optionD: currentQuestion.optionD,
            correctAnswer: currentQuestion.correctAnswer,
            explanation: currentQuestion.explanation,
            order: currentQuestion.order,
            timeLimit: currentQuestion.timeLimit,
          }
        : null,
      totalQuestions: game.questions.length,
    })
  } catch (error) {
    console.error('[Game Get] Error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
