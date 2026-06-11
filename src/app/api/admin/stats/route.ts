import { NextResponse } from 'next/server'
import { db } from '@/lib/db'

export async function GET() {
  try {
    // Total games
    const totalGames = await db.game.count()

    // Active games (WAITING or PLAYING)
    const activeGames = await db.game.count({
      where: {
        status: { in: ['WAITING', 'PLAYING'] },
      },
    })

    // Total unique players (by name across all games)
    const allPlayers = await db.player.findMany({
      select: { name: true },
    })
    const uniquePlayerNames = new Set(allPlayers.map((p) => p.name.toLowerCase()))
    const totalPlayers = uniquePlayerNames.size

    // Total questions
    const totalQuestions = await db.question.count()

    // Average game duration (approximated from game stats)
    const gameStats = await db.gameStats.findMany({
      select: { averageResponseTimeMs: true, totalQuestions: true },
    })

    let averageGameDuration = 0
    if (gameStats.length > 0) {
      // Rough estimate: average response time * total questions
      const totalDuration = gameStats.reduce(
        (sum, stat) => sum + stat.averageResponseTimeMs * stat.totalQuestions,
        0
      )
      averageGameDuration = Math.round(totalDuration / gameStats.length)
    }

    return NextResponse.json({
      totalGames,
      activeGames,
      totalPlayers,
      totalQuestions,
      averageGameDuration,
    })
  } catch (error) {
    console.error('[Admin Stats] Error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
