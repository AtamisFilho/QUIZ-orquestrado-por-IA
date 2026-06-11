import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const status = searchParams.get('status') || undefined
    const limit = Math.min(Math.max(Number(searchParams.get('limit')) || 20, 1), 100)
    const offset = Math.max(Number(searchParams.get('offset')) || 0, 0)

    const validStatuses = ['WAITING', 'PLAYING', 'FINISHED']

    const whereClause: Record<string, unknown> = {}
    if (status && validStatuses.includes(status)) {
      whereClause.status = status
    }

    const games = await db.game.findMany({
      where: whereClause,
      select: {
        id: true,
        code: true,
        status: true,
        category: true,
        difficulty: true,
        language: true,
        maxPlayers: true,
        questionCount: true,
        timePerQuestion: true,
        currentQuestionIndex: true,
        createdAt: true,
        updatedAt: true,
        _count: {
          select: { players: true },
        },
      },
      orderBy: { createdAt: 'desc' },
      skip: offset,
      take: limit,
    })

    const total = await db.game.count({ where: whereClause })

    return NextResponse.json({
      games: games.map((g) => ({
        id: g.id,
        code: g.code,
        status: g.status,
        category: g.category,
        difficulty: g.difficulty,
        language: g.language,
        maxPlayers: g.maxPlayers,
        questionCount: g.questionCount,
        timePerQuestion: g.timePerQuestion,
        currentQuestionIndex: g.currentQuestionIndex,
        playerCount: g._count.players,
        createdAt: g.createdAt,
        updatedAt: g.updatedAt,
      })),
      total,
      limit,
      offset,
    })
  } catch (error) {
    console.error('[Admin Games] Error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
