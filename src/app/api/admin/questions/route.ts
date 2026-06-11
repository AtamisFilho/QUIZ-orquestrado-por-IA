import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { VALID_CATEGORIES } from '@/lib/game-utils'

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const category = searchParams.get('category') || undefined
    const limit = Math.min(Math.max(Number(searchParams.get('limit')) || 20, 1), 100)
    const offset = Math.max(Number(searchParams.get('offset')) || 0, 0)

    const whereClause: Record<string, unknown> = {}
    if (category && VALID_CATEGORIES.includes(category)) {
      whereClause.game = { category }
    }

    const questions = await db.question.findMany({
      where: whereClause,
      select: {
        id: true,
        text: true,
        optionA: true,
        optionB: true,
        optionC: true,
        optionD: true,
        correctAnswer: true,
        explanation: true,
        order: true,
        timeLimit: true,
        createdAt: true,
        game: {
          select: {
            code: true,
            category: true,
            difficulty: true,
          },
        },
      },
      orderBy: { createdAt: 'desc' },
      skip: offset,
      take: limit,
    })

    const total = await db.question.count({ where: whereClause })

    return NextResponse.json({
      questions: questions.map((q) => ({
        id: q.id,
        text: q.text,
        optionA: q.optionA,
        optionB: q.optionB,
        optionC: q.optionC,
        optionD: q.optionD,
        correctAnswer: q.correctAnswer,
        explanation: q.explanation,
        order: q.order,
        timeLimit: q.timeLimit,
        gameCode: q.game.code,
        category: q.game.category,
        difficulty: q.game.difficulty,
        createdAt: q.createdAt,
      })),
      total,
      limit,
      offset,
    })
  } catch (error) {
    console.error('[Admin Questions] Error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
