import { createServer } from 'http'
import { Server, Socket } from 'socket.io'

const httpServer = createServer()
const io = new Server(httpServer, {
  path: '/',
  cors: {
    origin: '*',
    methods: ['GET', 'POST'],
  },
  pingTimeout: 60000,
  pingInterval: 25000,
})

// ============================================================
// Types
// ============================================================

interface GameSettings {
  category: string
  difficulty: 'EASY' | 'MEDIUM' | 'HARD' | 'MIXED'
  language: string
  maxPlayers: number
  questionCount: number
  timePerQuestion: number // seconds
}

interface PlayerState {
  id: string
  socketId: string
  name: string
  avatar: string
  score: number
  streak: number
  isHost: boolean
  isConnected: boolean
}

interface Question {
  index: number
  text: string
  options: string[]
  correctIndex: number
  category: string
  difficulty: 'EASY' | 'MEDIUM' | 'HARD'
}

interface PlayerAnswer {
  playerId: string
  selectedIndex: number
  responseTime: number // ms
  isCorrect: boolean
  pointsEarned: number
}

interface GameRoom {
  code: string
  hostSocketId: string
  players: Map<string, PlayerState>
  status: 'WAITING' | 'PLAYING' | 'QUESTION' | 'ANSWER_REVEAL' | 'FINISHED'
  settings: GameSettings
  currentQuestionIndex: number
  questions: Question[]
  answers: Map<string, PlayerAnswer[]> // questionIndex string -> answers
  timer: ReturnType<typeof setTimeout> | null
  timeRemaining: number
  disconnectTimers: Map<string, ReturnType<typeof setTimeout>>
}

// ============================================================
// In-Memory Store
// ============================================================

const rooms = new Map<string, GameRoom>()
const socketToRoom = new Map<string, string>() // socketId -> roomCode
const socketToPlayerId = new Map<string, string>() // socketId -> playerId

// ============================================================
// Helpers
// ============================================================

const AVATARS = [
  '🐶', '🐱', '🐭', '🐹', '🐰', '🦊', '🐻', '🐼', '🐨', '🐯',
  '🦁', '🐮', '🐷', '🐸', '🐵', '🐔', '🐧', '🐦', '🐤', '🦆',
  '🦅', '🦉', '🦇', '🐺', '🐗', '🐴', '🦄', '🐝', '🪱', '🐛',
  '🦋', '🐌', '🐞', '🐜', '🪰', '🪲', '🪳', '🦟', '🦗', '🕷️',
  '🦂', '🐢', '🐍', '🦎', '🦖', '🦕', '🐙', '🦑', '🦐', '🦞',
]

function generateRoomCode(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789' // no confusing chars like O/0/I/1
  let code = ''
  for (let i = 0; i < 6; i++) {
    code += chars.charAt(Math.floor(Math.random() * chars.length))
  }
  return code
}

function generatePlayerId(): string {
  return 'p_' + Math.random().toString(36).substring(2, 10)
}

function getRandomAvatar(): string {
  return AVATARS[Math.floor(Math.random() * AVATARS.length)]
}

function getUniqueRoomCode(): string {
  let code = generateRoomCode()
  let attempts = 0
  while (rooms.has(code) && attempts < 100) {
    code = generateRoomCode()
    attempts++
  }
  return code
}

// ============================================================
// Sample Question Generation
// ============================================================

const SAMPLE_QUESTIONS: Omit<Question, 'index'>[] = [
  { text: 'What is the capital of France?', options: ['London', 'Berlin', 'Paris', 'Madrid'], correctIndex: 2, category: 'Geography', difficulty: 'EASY' },
  { text: 'Which planet is known as the Red Planet?', options: ['Venus', 'Mars', 'Jupiter', 'Saturn'], correctIndex: 1, category: 'Science', difficulty: 'EASY' },
  { text: 'What is the largest ocean on Earth?', options: ['Atlantic', 'Indian', 'Arctic', 'Pacific'], correctIndex: 3, category: 'Geography', difficulty: 'EASY' },
  { text: 'Who painted the Mona Lisa?', options: ['Van Gogh', 'Picasso', 'Da Vinci', 'Michelangelo'], correctIndex: 2, category: 'Art', difficulty: 'MEDIUM' },
  { text: 'What is the chemical symbol for gold?', options: ['Go', 'Gd', 'Au', 'Ag'], correctIndex: 2, category: 'Science', difficulty: 'MEDIUM' },
  { text: 'In which year did World War II end?', options: ['1943', '1944', '1945', '1946'], correctIndex: 2, category: 'History', difficulty: 'MEDIUM' },
  { text: 'What is the smallest country in the world?', options: ['Monaco', 'Vatican City', 'San Marino', 'Liechtenstein'], correctIndex: 1, category: 'Geography', difficulty: 'MEDIUM' },
  { text: 'Which element has the atomic number 1?', options: ['Helium', 'Hydrogen', 'Lithium', 'Carbon'], correctIndex: 1, category: 'Science', difficulty: 'EASY' },
  { text: 'What is the longest river in the world?', options: ['Amazon', 'Nile', 'Mississippi', 'Yangtze'], correctIndex: 1, category: 'Geography', difficulty: 'HARD' },
  { text: 'Who wrote "Romeo and Juliet"?', options: ['Charles Dickens', 'William Shakespeare', 'Jane Austen', 'Mark Twain'], correctIndex: 1, category: 'Literature', difficulty: 'EASY' },
  { text: 'What is the speed of light approximately?', options: ['300,000 km/s', '150,000 km/s', '500,000 km/s', '1,000,000 km/s'], correctIndex: 0, category: 'Science', difficulty: 'MEDIUM' },
  { text: 'Which country has the most population?', options: ['USA', 'India', 'China', 'Indonesia'], correctIndex: 1, category: 'Geography', difficulty: 'MEDIUM' },
  { text: 'What is the hardest natural substance?', options: ['Gold', 'Iron', 'Diamond', 'Platinum'], correctIndex: 2, category: 'Science', difficulty: 'EASY' },
  { text: 'Who discovered penicillin?', options: ['Marie Curie', 'Alexander Fleming', 'Louis Pasteur', 'Joseph Lister'], correctIndex: 1, category: 'Science', difficulty: 'HARD' },
  { text: 'What is the largest mammal?', options: ['Elephant', 'Blue Whale', 'Giraffe', 'Hippopotamus'], correctIndex: 1, category: 'Nature', difficulty: 'EASY' },
  { text: 'In which continent is Brazil located?', options: ['North America', 'Europe', 'South America', 'Africa'], correctIndex: 2, category: 'Geography', difficulty: 'EASY' },
  { text: 'What is the boiling point of water at sea level?', options: ['90°C', '100°C', '110°C', '120°C'], correctIndex: 1, category: 'Science', difficulty: 'EASY' },
  { text: 'Which organ in the human body is the largest?', options: ['Heart', 'Liver', 'Brain', 'Skin'], correctIndex: 3, category: 'Science', difficulty: 'HARD' },
  { text: 'What year was the first iPhone released?', options: ['2005', '2006', '2007', '2008'], correctIndex: 2, category: 'Technology', difficulty: 'MEDIUM' },
  { text: 'Which gas do plants absorb from the atmosphere?', options: ['Oxygen', 'Nitrogen', 'Carbon Dioxide', 'Hydrogen'], correctIndex: 2, category: 'Science', difficulty: 'EASY' },
]

function generateQuestions(count: number, difficulty: string): Question[] {
  let pool = [...SAMPLE_QUESTIONS]

  // Filter by difficulty if not MIXED
  if (difficulty !== 'MIXED') {
    const filtered = pool.filter((q) => q.difficulty === difficulty)
    if (filtered.length >= count) {
      pool = filtered
    }
    // If not enough questions of that difficulty, fall back to all
  }

  // Shuffle and pick
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [pool[i], pool[j]] = [pool[j], pool[i]]
  }

  const selected = pool.slice(0, Math.min(count, pool.length))

  // If we need more questions than available, repeat with variations
  while (selected.length < count) {
    const extra = { ...pool[selected.length % pool.length] }
    selected.push(extra)
  }

  return selected.map((q, i) => ({ ...q, index: i }))
}

// ============================================================
// Scoring
// ============================================================

function calculateScore(isCorrect: boolean, responseTime: number, timePerQuestion: number, streak: number): number {
  if (!isCorrect) return 0

  const base = 100
  // Speed bonus: faster = more points, up to 50
  const timeRatio = 1 - Math.min(responseTime / (timePerQuestion * 1000), 1)
  const speedBonus = Math.round(timeRatio * 50)
  // Streak bonus: 10 * streak, capped at streak of 10
  const streakBonus = Math.min(streak, 10) * 10

  return base + speedBonus + streakBonus
}

// ============================================================
// Room State Serialization (for client)
// ============================================================

interface SerializedPlayer {
  id: string
  name: string
  avatar: string
  score: number
  streak: number
  isHost: boolean
  isConnected: boolean
}

interface SerializedRoomState {
  code: string
  status: GameRoom['status']
  settings: GameSettings
  currentQuestionIndex: number
  totalQuestions: number
  players: SerializedPlayer[]
  timeRemaining: number
}

function serializeRoomState(room: GameRoom): SerializedRoomState {
  const players: SerializedPlayer[] = []
  room.players.forEach((p) => {
    players.push({
      id: p.id,
      name: p.name,
      avatar: p.avatar,
      score: p.score,
      streak: p.streak,
      isHost: p.isHost,
      isConnected: p.isConnected,
    })
  })

  return {
    code: room.code,
    status: room.status,
    settings: room.settings,
    currentQuestionIndex: room.currentQuestionIndex,
    totalQuestions: room.questions.length,
    players,
    timeRemaining: room.timeRemaining,
  }
}

// ============================================================
// Timer Management
// ============================================================

function startQuestionTimer(room: GameRoom) {
  clearQuestionTimer(room)

  room.timeRemaining = room.settings.timePerQuestion
  io.to(room.code).emit('timer-sync', { timeRemaining: room.timeRemaining })

  room.timer = setInterval(() => {
    room.timeRemaining -= 1

    if (room.timeRemaining <= 0) {
      room.timeRemaining = 0
      clearQuestionTimer(room)
      handleQuestionTimeout(room)
    }

    io.to(room.code).emit('timer-sync', { timeRemaining: room.timeRemaining })
  }, 1000)
}

function clearQuestionTimer(room: GameRoom) {
  if (room.timer) {
    clearInterval(room.timer)
    room.timer = null
  }
}

// ============================================================
// Question Flow
// ============================================================

function handleQuestionTimeout(room: GameRoom) {
  // Auto-submit for players who haven't answered
  const currentAnswers = room.answers.get(String(room.currentQuestionIndex)) || []

  room.players.forEach((player) => {
    if (!player.isConnected) return
    const hasAnswered = currentAnswers.some((a) => a.playerId === player.id)
    if (!hasAnswered) {
      currentAnswers.push({
        playerId: player.id,
        selectedIndex: -1, // no answer
        responseTime: room.settings.timePerQuestion * 1000,
        isCorrect: false,
        pointsEarned: 0,
      })
    }
  })

  room.answers.set(String(room.currentQuestionIndex), currentAnswers)
  revealAnswer(room)
}

function revealAnswer(room: GameRoom) {
  room.status = 'ANSWER_REVEAL'

  const question = room.questions[room.currentQuestionIndex]
  const currentAnswers = room.answers.get(String(room.currentQuestionIndex)) || []

  // Update player scores and streaks
  currentAnswers.forEach((answer) => {
    const player = room.players.get(answer.playerId)
    if (!player) return

    if (answer.isCorrect) {
      player.streak += 1
      player.score += answer.pointsEarned
    } else {
      player.streak = 0
    }
  })

  // Build result for broadcast
  const resultAnswers = currentAnswers.map((a) => {
    const player = room.players.get(a.playerId)
    return {
      playerId: a.playerId,
      playerName: player?.name || 'Unknown',
      playerAvatar: player?.avatar || '❓',
      selectedIndex: a.selectedIndex,
      isCorrect: a.isCorrect,
      pointsEarned: a.pointsEarned,
      responseTime: a.responseTime,
    }
  })

  // Get updated leaderboard
  const leaderboard = getLeaderboard(room)

  io.to(room.code).emit('question-result', {
    questionIndex: room.currentQuestionIndex,
    correctIndex: question.correctIndex,
    correctOption: question.options[question.correctIndex],
    answers: resultAnswers,
    leaderboard,
  })

  io.to(room.code).emit('score-update', {
    players: leaderboard,
  })

  // After 3 seconds, move to next question or end game
  setTimeout(() => {
    if (room.status === 'FINISHED') return

    if (room.currentQuestionIndex >= room.questions.length - 1) {
      endGame(room)
    } else {
      sendNextQuestion(room)
    }
  }, 3000)
}

function sendNextQuestion(room: GameRoom) {
  room.currentQuestionIndex += 1
  room.status = 'QUESTION'

  const question = room.questions[room.currentQuestionIndex]

  // Send question without revealing correct answer
  io.to(room.code).emit('next-question', {
    index: question.index,
    text: question.text,
    options: question.options,
    category: question.category,
    difficulty: question.difficulty,
    timePerQuestion: room.settings.timePerQuestion,
  })

  // Start the countdown timer
  startQuestionTimer(room)
}

function endGame(room: GameRoom) {
  room.status = 'FINISHED'
  clearQuestionTimer(room)

  const leaderboard = getLeaderboard(room)

  io.to(room.code).emit('game-ended', {
    leaderboard,
    roomCode: room.code,
  })
}

function getLeaderboard(room: GameRoom) {
  const players: Array<{
    id: string
    name: string
    avatar: string
    score: number
    streak: number
    isHost: boolean
    isConnected: boolean
  }> = []

  room.players.forEach((p) => {
    players.push({
      id: p.id,
      name: p.name,
      avatar: p.avatar,
      score: p.score,
      streak: p.streak,
      isHost: p.isHost,
      isConnected: p.isConnected,
    })
  })

  // Sort by score descending
  players.sort((a, b) => b.score - a.score)

  return players
}

function allConnectedPlayersAnswered(room: GameRoom): boolean {
  const currentAnswers = room.answers.get(String(room.currentQuestionIndex)) || []
  const answeredIds = new Set(currentAnswers.map((a) => a.playerId))

  let allAnswered = true
  room.players.forEach((p) => {
    if (p.isConnected && !answeredIds.has(p.id)) {
      allAnswered = false
    }
  })

  return allAnswered
}

// ============================================================
// Host Transfer
// ============================================================

function transferHost(room: GameRoom) {
  // Find first connected non-host player
  let newHost: PlayerState | null = null
  room.players.forEach((p) => {
    if (!p.isHost && p.isConnected && !newHost) {
      newHost = p
    }
  })

  if (newHost) {
    // Remove old host flag from all players
    room.players.forEach((p) => {
      p.isHost = false
    })

    newHost.isHost = true
    room.hostSocketId = newHost.socketId

    io.to(room.code).emit('player-joined', {
      player: {
        id: newHost.id,
        name: newHost.name,
        avatar: newHost.avatar,
        score: newHost.score,
        streak: newHost.streak,
        isHost: true,
        isConnected: true,
      },
      message: `${newHost.name} is now the host`,
    })

    // Send room state to new host
    io.to(newHost.socketId).emit('room-state', serializeRoomState(room))

    console.log(`[Room ${room.code}] Host transferred to ${newHost.name}`)
  }
}

// ============================================================
// Socket.IO Connection Handler
// ============================================================

io.on('connection', (socket: Socket) => {
  console.log(`[Connect] ${socket.id}`)

  // ----------------------------------------------------------
  // create-room
  // ----------------------------------------------------------
  socket.on('create-room', (data: { settings: GameSettings; playerName: string; playerId?: string }) => {
    const { settings, playerName, playerId: providedPlayerId } = data

    const code = getUniqueRoomCode()
    const playerId = providedPlayerId || generatePlayerId()
    const avatar = getRandomAvatar()

    const player: PlayerState = {
      id: playerId,
      socketId: socket.id,
      name: playerName,
      avatar,
      score: 0,
      streak: 0,
      isHost: true,
      isConnected: true,
    }

    const room: GameRoom = {
      code,
      hostSocketId: socket.id,
      players: new Map(),
      status: 'WAITING',
      settings,
      currentQuestionIndex: -1,
      questions: [],
      answers: new Map(),
      timer: null,
      timeRemaining: 0,
      disconnectTimers: new Map(),
    }

    room.players.set(playerId, player)
    rooms.set(code, room)
    socketToRoom.set(socket.id, code)
    socketToPlayerId.set(socket.id, playerId)
    socket.join(code)

    // Generate questions upfront
    room.questions = generateQuestions(settings.questionCount, settings.difficulty)

    socket.emit('create-room', {
      code,
      playerId,
      avatar,
      state: serializeRoomState(room),
    })

    console.log(`[Room ${code}] Created by ${playerName}, settings: ${JSON.stringify(settings)}`)
  })

  // ----------------------------------------------------------
  // join-room
  // ----------------------------------------------------------
  socket.on('join-room', (data: { code: string; playerName: string; playerId?: string }) => {
    const { code, playerName, playerId: providedPlayerId } = data
    const room = rooms.get(code.toUpperCase())

    if (!room) {
      socket.emit('error', { message: 'Room not found', code: 'ROOM_NOT_FOUND' })
      return
    }

    if (room.status !== 'WAITING') {
      socket.emit('error', { message: 'Game already in progress', code: 'GAME_IN_PROGRESS' })
      return
    }

    const connectedCount = Array.from(room.players.values()).filter((p) => p.isConnected).length
    if (connectedCount >= room.settings.maxPlayers) {
      socket.emit('error', { message: 'Room is full', code: 'ROOM_FULL' })
      return
    }

    // Check for duplicate name
    const nameExists = Array.from(room.players.values()).some(
      (p) => p.name.toLowerCase() === playerName.toLowerCase() && p.isConnected
    )
    if (nameExists) {
      socket.emit('error', { message: 'Name already taken in this room', code: 'NAME_TAKEN' })
      return
    }

    const playerId = providedPlayerId || generatePlayerId()
    const avatar = getRandomAvatar()

    const player: PlayerState = {
      id: playerId,
      socketId: socket.id,
      name: playerName,
      avatar,
      score: 0,
      streak: 0,
      isHost: false,
      isConnected: true,
    }

    room.players.set(playerId, player)
    socketToRoom.set(socket.id, code.toUpperCase())
    socketToPlayerId.set(socket.id, playerId)
    socket.join(code.toUpperCase())

    // Clear disconnect timer if rejoining
    const disconnectTimer = room.disconnectTimers.get(playerId)
    if (disconnectTimer) {
      clearTimeout(disconnectTimer)
      room.disconnectTimers.delete(playerId)
    }

    socket.emit('join-room', {
      playerId,
      avatar,
      state: serializeRoomState(room),
    })

    socket.to(code.toUpperCase()).emit('player-joined', {
      player: {
        id: player.id,
        name: player.name,
        avatar: player.avatar,
        score: player.score,
        streak: player.streak,
        isHost: player.isHost,
        isConnected: true,
      },
      message: `${playerName} joined the room`,
    })

    console.log(`[Room ${code.toUpperCase()}] ${playerName} joined`)
  })

  // ----------------------------------------------------------
  // leave-room
  // ----------------------------------------------------------
  socket.on('leave-room', () => {
    const roomCode = socketToRoom.get(socket.id)
    const playerId = socketToPlayerId.get(socket.id)

    if (!roomCode || !playerId) return

    const room = rooms.get(roomCode)
    if (!room) return

    const player = room.players.get(playerId)
    if (!player) return

    // Remove player
    room.players.delete(playerId)
    socket.leave(roomCode)
    socketToRoom.delete(socket.id)
    socketToPlayerId.delete(socket.id)

    // Clear disconnect timer
    const dt = room.disconnectTimers.get(playerId)
    if (dt) {
      clearTimeout(dt)
      room.disconnectTimers.delete(playerId)
    }

    socket.to(roomCode).emit('player-left', {
      player: {
        id: player.id,
        name: player.name,
        avatar: player.avatar,
        score: player.score,
        streak: player.streak,
        isHost: player.isHost,
        isConnected: false,
      },
      message: `${player.name} left the room`,
    })

    // If host left, transfer
    if (player.isHost) {
      transferHost(room)
    }

    // If room is empty, clean up
    if (room.players.size === 0) {
      clearQuestionTimer(room)
      rooms.delete(roomCode)
      console.log(`[Room ${roomCode}] Deleted (empty)`)
    }

    console.log(`[Room ${roomCode}] ${player.name} left`)
  })

  // ----------------------------------------------------------
  // room-state
  // ----------------------------------------------------------
  socket.on('room-state', () => {
    const roomCode = socketToRoom.get(socket.id)
    if (!roomCode) return

    const room = rooms.get(roomCode)
    if (!room) return

    socket.emit('room-state', serializeRoomState(room))
  })

  // ----------------------------------------------------------
  // start-game
  // ----------------------------------------------------------
  socket.on('start-game', async () => {
    const roomCode = socketToRoom.get(socket.id)
    const playerId = socketToPlayerId.get(socket.id)

    if (!roomCode || !playerId) return

    const room = rooms.get(roomCode)
    if (!room) return

    const player = room.players.get(playerId)
    if (!player || !player.isHost) {
      socket.emit('error', { message: 'Only the host can start the game', code: 'NOT_HOST' })
      return
    }

    if (room.status !== 'WAITING') {
      socket.emit('error', { message: 'Game already started', code: 'GAME_STARTED' })
      return
    }

    const connectedPlayers = Array.from(room.players.values()).filter((p) => p.isConnected)
    if (connectedPlayers.length < 1) {
      socket.emit('error', { message: 'Need at least 1 player to start', code: 'NOT_ENOUGH_PLAYERS' })
      return
    }

    // Mark as PLAYING first to prevent double-starts
    room.status = 'PLAYING'
    room.currentQuestionIndex = -1

    // Reset all scores
    room.players.forEach((p) => {
      p.score = 0
      p.streak = 0
    })

    // Generate AI questions by calling the API BEFORE notifying clients
    try {
      console.log(`[Room ${roomCode}] Generating AI questions for ${room.settings.category}/${room.settings.difficulty}/${room.settings.language}`)
      const aiResponse = await fetch('http://localhost:3000/api/ai/generate-questions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          category: room.settings.category,
          difficulty: room.settings.difficulty,
          language: room.settings.language,
          count: room.settings.questionCount,
          timePerQuestion: room.settings.timePerQuestion,
        }),
      })

      if (aiResponse.ok) {
        const aiData = await aiResponse.json() as { questions: Array<{
          text: string
          optionA: string
          optionB: string
          optionC: string
          optionD: string
          correctAnswer: string
          explanation: string
          category: string
          difficulty: string
        }> }
        
        if (aiData.questions && aiData.questions.length > 0) {
          const answerMap: Record<string, number> = { A: 0, B: 1, C: 2, D: 3 }
          room.questions = aiData.questions.map((q, i) => ({
            index: i,
            text: q.text,
            options: [q.optionA, q.optionB, q.optionC, q.optionD],
            correctIndex: answerMap[q.correctAnswer.toUpperCase()] ?? 0,
            category: q.category || room.settings.category,
            difficulty: (q.difficulty || room.settings.difficulty) as Question['difficulty'],
          }))
          console.log(`[Room ${roomCode}] Generated ${room.questions.length} AI questions`)
        } else {
          room.questions = generateQuestions(room.settings.questionCount, room.settings.difficulty)
          console.log(`[Room ${roomCode}] AI returned empty, using sample questions`)
        }
      } else {
        room.questions = generateQuestions(room.settings.questionCount, room.settings.difficulty)
        console.log(`[Room ${roomCode}] AI API failed, using sample questions`)
      }
    } catch (err) {
      room.questions = generateQuestions(room.settings.questionCount, room.settings.difficulty)
      console.log(`[Room ${roomCode}] AI error, using sample questions:`, err)
    }

    // Now notify clients that the game has started
    io.to(roomCode).emit('start-game', {
      state: serializeRoomState(room),
    })

    // Send first question
    sendNextQuestion(room)

    console.log(`[Room ${roomCode}] Game started with ${connectedPlayers.length} players`)
  })

  // ----------------------------------------------------------
  // submit-answer
  // ----------------------------------------------------------
  socket.on('submit-answer', (data: { selectedIndex: number; responseTime: number }) => {
    const { selectedIndex, responseTime } = data
    const roomCode = socketToRoom.get(socket.id)
    const playerId = socketToPlayerId.get(socket.id)

    if (!roomCode || !playerId) return

    const room = rooms.get(roomCode)
    if (!room) return

    if (room.status !== 'QUESTION') {
      socket.emit('error', { message: 'Not in question phase', code: 'NOT_QUESTION_PHASE' })
      return
    }

    const player = room.players.get(playerId)
    if (!player || !player.isConnected) return

    // Check if already answered
    const currentAnswers = room.answers.get(String(room.currentQuestionIndex)) || []
    if (currentAnswers.some((a) => a.playerId === playerId)) {
      return // Already answered
    }

    const question = room.questions[room.currentQuestionIndex]
    const isCorrect = selectedIndex === question.correctIndex
    const pointsEarned = calculateScore(isCorrect, responseTime, room.settings.timePerQuestion, player.streak + (isCorrect ? 1 : 0))

    const answer: PlayerAnswer = {
      playerId,
      selectedIndex,
      responseTime,
      isCorrect,
      pointsEarned,
    }

    currentAnswers.push(answer)
    room.answers.set(String(room.currentQuestionIndex), currentAnswers)

    // Acknowledge to the player
    socket.emit('answer-received', {
      questionIndex: room.currentQuestionIndex,
      selectedIndex,
      isCorrect,
      pointsEarned,
    })

    // Check if all connected players have answered
    if (allConnectedPlayersAnswered(room)) {
      clearQuestionTimer(room)
      revealAnswer(room)
    }
  })

  // ----------------------------------------------------------
  // Disconnect
  // ----------------------------------------------------------
  socket.on('disconnect', (reason) => {
    const roomCode = socketToRoom.get(socket.id)
    const playerId = socketToPlayerId.get(socket.id)

    console.log(`[Disconnect] ${socket.id} (${reason})`)

    if (!roomCode || !playerId) return

    const room = rooms.get(roomCode)
    if (!room) return

    const player = room.players.get(playerId)
    if (!player) return

    // Mark as disconnected
    player.isConnected = false
    player.socketId = ''

    socketToRoom.delete(socket.id)
    socketToPlayerId.delete(socket.id)

    // Notify room
    io.to(roomCode).emit('player-left', {
      player: {
        id: player.id,
        name: player.name,
        avatar: player.avatar,
        score: player.score,
        streak: player.streak,
        isHost: player.isHost,
        isConnected: false,
      },
      message: `${player.name} disconnected`,
    })

    // If host disconnected, transfer
    if (player.isHost) {
      transferHost(room)
    }

    // Set a 60s timer to remove the player completely
    const disconnectTimer = setTimeout(() => {
      const p = room.players.get(playerId)
      if (p && !p.isConnected) {
        room.players.delete(playerId)
        room.disconnectTimers.delete(playerId)

        // If room is empty, clean up
        if (room.players.size === 0) {
          clearQuestionTimer(room)
          rooms.delete(roomCode)
          console.log(`[Room ${roomCode}] Deleted (empty after disconnect timeout)`)
        }
      }
    }, 60000)

    room.disconnectTimers.set(playerId, disconnectTimer)

    console.log(`[Room ${roomCode}] ${player.name} disconnected (60s removal timer started)`)
  })

  // ----------------------------------------------------------
  // Error handler
  // ----------------------------------------------------------
  socket.on('error', (error) => {
    console.error(`[Socket Error] ${socket.id}:`, error)
  })
})

// ============================================================
// Start Server
// ============================================================

const PORT = 3003
httpServer.listen(PORT, () => {
  console.log(`[Quiz Service] Socket.io server running on port ${PORT}`)
  console.log(`[Quiz Service] Path: /`)
  console.log(`[Quiz Service] CORS: *`)
})

// ============================================================
// Graceful Shutdown
// ============================================================

process.on('SIGTERM', () => {
  console.log('[Quiz Service] Received SIGTERM, shutting down...')
  // Clear all timers
  rooms.forEach((room) => {
    clearQuestionTimer(room)
    room.disconnectTimers.forEach((timer) => clearTimeout(timer))
  })
  httpServer.close(() => {
    console.log('[Quiz Service] Server closed')
    process.exit(0)
  })
})

process.on('SIGINT', () => {
  console.log('[Quiz Service] Received SIGINT, shutting down...')
  rooms.forEach((room) => {
    clearQuestionTimer(room)
    room.disconnectTimers.forEach((timer) => clearTimeout(timer))
  })
  httpServer.close(() => {
    console.log('[Quiz Service] Server closed')
    process.exit(0)
  })
})
