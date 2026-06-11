import type { Translations } from "./pt-BR";

const esES: Translations = {
  // App
  app: {
    title: "QUIZ AI",
    subtitle: "Quiz Orquestado por IA",
    description: "Juego de quiz online entre jugadores con asistencia de IA",
  },

  // Landing
  landing: {
    createGame: "Crear Juego",
    joinGame: "Unirse al Juego",
    heroTitle: "Desafía a tus amigos con preguntas generadas por IA!",
    heroSubtitle: "Crea una sala, comparte el código y diviértete!",
    features: {
      title: "Cómo Funciona",
      step1: "Crea una sala de juego",
      step2: "Comparte el código con amigos",
      step3: "Responde preguntas generadas por IA",
      step4: "Vence a tus amigos!",
    },
  },

  // Game Setup
  gameSetup: {
    title: "Configurar Juego",
    category: "Categoría",
    difficulty: "Dificultad",
    language: "Idioma de las Preguntas",
    maxPlayers: "Máximo de Jugadores",
    questionCount: "Número de Preguntas",
    timePerQuestion: "Tiempo por Pregunta (seg)",
    startGame: "Iniciar Juego",
    createRoom: "Crear Sala",
  },

  // Categories
  category: {
    general: "General",
    science: "Ciencia",
    history: "Historia",
    geography: "Geografía",
    sports: "Deportes",
    entertainment: "Entretenimiento",
    technology: "Tecnología",
    literature: "Literatura",
    art: "Arte",
    music: "Música",
  },

  // Difficulty
  difficulty: {
    EASY: "Fácil",
    MEDIUM: "Medio",
    HARD: "Difícil",
    MIXED: "Mixto",
  },

  // Lobby
  lobby: {
    title: "Sala de Espera",
    roomCode: "Código de Sala",
    players: "Jugadores",
    waitingForHost: "Esperando que el anfitrión inicie el juego...",
    startGame: "Iniciar Juego",
    shareCode: "Comparte este código con tus amigos!",
    youAreHost: "Eres el anfitrión",
    playerJoined: "{name} se unió a la sala",
    playerLeft: "{name} dejó la sala",
  },

  // Join
  join: {
    title: "Unirse al Juego",
    enterCode: "Ingresa el código de sala",
    enterName: "Ingresa tu nombre",
    join: "Unirse",
    invalidCode: "Código inválido",
    roomFull: "Sala llena",
    nameTaken: "Nombre ya en uso",
  },

  // Quiz Play
  quiz: {
    question: "Pregunta {current} de {total}",
    timeLeft: "Tiempo restante",
    submitAnswer: "Enviar Respuesta",
    correct: "Correcto! +{points} puntos",
    incorrect: "Incorrecto! La respuesta era {answer}",
    streak: "Racha de {count}!",
    waitingForOthers: "Esperando otros jugadores...",
    nextQuestion: "Próxima pregunta en {seconds}s...",
  },

  // Results
  results: {
    title: "Resultados Finales",
    winner: "🏆 Ganador: {name}!",
    yourScore: "Tu Puntuación: {score}",
    playAgain: "Jugar de Nuevo",
    backToHome: "Volver al Inicio",
    rank: "Posición",
    player: "Jugador",
    score: "Puntuación",
    accuracy: "Precisión",
  },

  // Admin
  admin: {
    title: "Panel Administrativo",
    stats: "Estadísticas",
    totalGames: "Total de Juegos",
    activeGames: "Juegos Activos",
    totalPlayers: "Total de Jugadores",
    totalQuestions: "Total de Preguntas",
    recentGames: "Juegos Recientes",
    questionBank: "Banco de Preguntas",
    manageQuestions: "Gestionar Preguntas",
  },

  // Common
  common: {
    loading: "Cargando...",
    error: "Error",
    retry: "Intentar de Nuevo",
    cancel: "Cancelar",
    confirm: "Confirmar",
    save: "Guardar",
    close: "Cerrar",
    language: "Idioma",
    connected: "Conectado",
    disconnected: "Desconectado",
    seconds: "segundos",
  },
};

export default esES;
