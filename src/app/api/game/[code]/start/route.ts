import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { isValidGameCode } from '@/lib/game-utils'

interface RouteParams {
  params: Promise<{ code: string }>
}

export async function POST(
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
      include: { players: true },
    })

    if (!game) {
      return NextResponse.json({ error: 'Game not found' }, { status: 404 })
    }

    if (game.status !== 'WAITING') {
      return NextResponse.json(
        { error: 'Game is not in WAITING status' },
        { status: 409 }
      )
    }

    if (game.players.length < 1) {
      return NextResponse.json(
        { error: 'Need at least 1 player to start' },
        { status: 400 }
      )
    }

    await db.game.update({
      where: { id: game.id },
      data: { status: 'PLAYING' },
    })

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('[Game Start] Error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
