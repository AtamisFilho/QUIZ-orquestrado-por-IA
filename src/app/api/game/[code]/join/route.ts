import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { isValidGameCode } from '@/lib/game-utils'

const AVATARS = ['🎮','🎲','🎯','🏆','⚡','🔥','🌟','💎','🚀','🎪','🦊','🐱','🐶','🦁','🐻','🐼','🦄','🐲','🦅','🐬','🎭','🎨','🎵','🎸','🌸','🍀','🌈','⭐','🧠','💪','🤖','👾','🧙','🧛','🦸','🥷','👽','🤠','😈','💀']

function randomAvatar(): string {
  return AVATARS[Math.floor(Math.random() * AVATARS.length)]
}

interface JoinGameBody {
  playerName: string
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
    const body: JoinGameBody = await request.json()
    const { playerName } = body

    if (!code || !isValidGameCode(code)) {
      return NextResponse.json({ error: 'Invalid game code format' }, { status: 400 })
    }

    if (!playerName || typeof playerName !== 'string' || playerName.trim().length === 0) {
      return NextResponse.json({ error: 'playerName is required' }, { status: 400 })
    }

    if (playerName.trim().length > 20) {
      return NextResponse.json({ error: 'playerName must be 20 characters or less' }, { status: 400 })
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
        { error: 'Game has already started or finished' },
        { status: 409 }
      )
    }

    if (game.players.length >= game.maxPlayers) {
      return NextResponse.json(
        { error: 'Game is full' },
        { status: 409 }
      )
    }

    // Check for duplicate names in the same game
    const duplicateName = game.players.find(
      (p) => p.name.toLowerCase() === playerName.trim().toLowerCase()
    )
    if (duplicateName) {
      return NextResponse.json(
        { error: 'A player with that name already exists in this game' },
        { status: 409 }
      )
    }

    const playerAvatar = randomAvatar()

    const player = await db.player.create({
      data: {
        name: playerName.trim(),
        avatar: playerAvatar,
        gameId: game.id,
        isHost: false,
        isConnected: false,
      },
    })

    return NextResponse.json({
      playerId: player.id,
      gameCode: game.code,
      gameId: game.id,
      avatar: player.avatar,
    }, { status: 201 })
  } catch (error) {
    console.error('[Game Join] Error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
