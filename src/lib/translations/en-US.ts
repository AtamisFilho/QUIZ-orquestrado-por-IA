import type { Translations } from "./pt-BR";

const enUS: Translations = {
  // App
  app: {
    title: "QUIZ AI",
    subtitle: "AI-Orchestrated Quiz",
    description: "Online quiz game between players with AI assistance",
  },

  // Landing
  landing: {
    createGame: "Create Game",
    joinGame: "Join Game",
    heroTitle: "Challenge your friends with AI-generated questions!",
    heroSubtitle: "Create a room, share the code, and have fun!",
    features: {
      title: "How It Works",
      step1: "Create a game room",
      step2: "Share the code with friends",
      step3: "Answer AI-generated questions",
      step4: "Beat your friends!",
    },
  },

  // Game Setup
  gameSetup: {
    title: "Game Setup",
    category: "Category",
    difficulty: "Difficulty",
    language: "Question Language",
    maxPlayers: "Max Players",
    questionCount: "Number of Questions",
    timePerQuestion: "Time per Question (sec)",
    startGame: "Start Game",
    createRoom: "Create Room",
  },

  // Categories
  category: {
    general: "General",
    science: "Science",
    history: "History",
    geography: "Geography",
    sports: "Sports",
    entertainment: "Entertainment",
    technology: "Technology",
    literature: "Literature",
    art: "Art",
    music: "Music",
  },

  // Difficulty
  difficulty: {
    EASY: "Easy",
    MEDIUM: "Medium",
    HARD: "Hard",
    MIXED: "Mixed",
  },

  // Lobby
  lobby: {
    title: "Game Lobby",
    roomCode: "Room Code",
    players: "Players",
    waitingForHost: "Waiting for host to start the game...",
    startGame: "Start Game",
    shareCode: "Share this code with your friends!",
    youAreHost: "You are the host",
    playerJoined: "{name} joined the room",
    playerLeft: "{name} left the room",
  },

  // Join
  join: {
    title: "Join Game",
    enterCode: "Enter the room code",
    enterName: "Enter your name",
    join: "Join",
    invalidCode: "Invalid code",
    roomFull: "Room is full",
    nameTaken: "Name already taken",
  },

  // Quiz Play
  quiz: {
    question: "Question {current} of {total}",
    timeLeft: "Time left",
    submitAnswer: "Submit Answer",
    correct: "Correct! +{points} points",
    incorrect: "Incorrect! The answer was {answer}",
    streak: "Streak of {count}!",
    waitingForOthers: "Waiting for other players...",
    nextQuestion: "Next question in {seconds}s...",
  },

  // Results
  results: {
    title: "Final Results",
    winner: "🏆 Winner: {name}!",
    yourScore: "Your Score: {score}",
    playAgain: "Play Again",
    backToHome: "Back to Home",
    rank: "Rank",
    player: "Player",
    score: "Score",
    accuracy: "Accuracy",
  },

  // Admin
  admin: {
    title: "Admin Dashboard",
    stats: "Statistics",
    totalGames: "Total Games",
    activeGames: "Active Games",
    totalPlayers: "Total Players",
    totalQuestions: "Total Questions",
    recentGames: "Recent Games",
    questionBank: "Question Bank",
    manageQuestions: "Manage Questions",
  },

  // Common
  common: {
    loading: "Loading...",
    error: "Error",
    retry: "Try Again",
    cancel: "Cancel",
    confirm: "Confirm",
    save: "Save",
    close: "Close",
    language: "Language",
    connected: "Connected",
    disconnected: "Disconnected",
    seconds: "seconds",
  },
};

export default enUS;
