# Task 2 - WebSocket Engineer: Quiz Socket.io Service

## Task Summary
Created a Socket.io mini-service for real-time multiplayer quiz game orchestration at `/home/z/my-project/mini-services/quiz-service/`.

## Files Created

### 1. `/home/z/my-project/mini-services/quiz-service/package.json`
- Dependencies: `socket.io@^4.7.0`
- Scripts: `"dev": "bun --hot index.ts"`

### 2. `/home/z/my-project/mini-services/quiz-service/index.ts`
Complete Socket.io server implementing all required game events:

#### Room Management Events:
- `create-room` - Host creates room with settings, generates 6-char alphanumeric code (uppercase, no confusing chars)
- `join-room` - Player joins with room code + name, validates room exists, not full, not in progress
- `leave-room` - Player leaves room, handles host transfer if needed
- `room-state` - Full state sync for reconnection

#### Game Flow Events:
- `start-game` - Host starts game, generates questions, resets scores, sends first question
- `next-question` - Server broadcasts next question (without correct answer)
- `submit-answer` - Player submits answer with selectedIndex + responseTime
- `question-result` - Server broadcasts correct answer + per-player results + leaderboard after all answer or timeout
- `game-ended` - Final leaderboard with sorted scores

#### Real-time Update Events:
- `player-joined` - Broadcast new player info
- `player-left` - Broadcast player left
- `score-update` - Broadcast score changes after each question
- `timer-sync` - Countdown timer sync every second
- `answer-received` - Acknowledgment to individual player

#### Error Events:
- `error` - With message and code (ROOM_NOT_FOUND, GAME_IN_PROGRESS, ROOM_FULL, NAME_TAKEN, NOT_HOST, etc.)

## Key Behaviors Implemented:
1. Room codes: 6-char uppercase alphanumeric (no O/0/I/1)
2. Question timer: emits `timer-sync` every second, auto-reveals on timeout
3. Auto-reveal when all connected players answer OR time runs out
4. 3-second delay between question-result and next question
5. Game ends after last question with final leaderboard
6. 60-second disconnect grace period before removing player
7. Automatic host transfer on disconnect
8. 50 random emoji avatars from curated list
9. Scoring: base 100 + speed bonus (up to 50) + streak bonus (10 * streak, capped at 10)
10. 20 sample questions across multiple categories and difficulties

## In-Memory State:
- `rooms` Map: roomCode -> GameRoom
- `socketToRoom` Map: socketId -> roomCode
- `socketToPlayerId` Map: socketId -> playerId

## Configuration:
- **Port**: 3003
- **Path**: `/` (for Caddy compatibility)
- **CORS**: `*`
- **Frontend connection URL**: `io('/?XTransformPort=3003')`

## Service Status:
- ✅ Installed: `bun install` completed
- ✅ Running: Process started on port 3003
- ✅ Verified: Socket.io handshake working via HTTP polling transport

## Notes:
- Service must be started with `cd /home/z/my-project/mini-services/quiz-service && bun index.ts &`
- Background processes may need re-starting; use `ps aux | rg quiz-service` to verify
- The `bun --hot` flag is configured but for stability, direct `bun index.ts` is preferred for production
