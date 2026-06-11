const ptBR = {
  // App
  app: {
    title: "QUIZ AI",
    subtitle: "Quiz Orquestrado por IA",
    description: "Jogo de quiz online entre jogadores com auxílio de IA",
  },

  // Landing
  landing: {
    createGame: "Criar Jogo",
    joinGame: "Entrar no Jogo",
    heroTitle: "Desafie seus amigos com perguntas geradas por IA!",
    heroSubtitle: "Crie uma sala, compartilhe o código e divirta-se!",
    features: {
      title: "Como Funciona",
      step1: "Crie uma sala de jogo",
      step2: "Compartilhe o código com amigos",
      step3: "Responda perguntas geradas por IA",
      step4: "Vença seus amigos!",
    },
  },

  // Game Setup
  gameSetup: {
    title: "Configurar Jogo",
    category: "Categoria",
    difficulty: "Dificuldade",
    language: "Idioma das Perguntas",
    maxPlayers: "Máximo de Jogadores",
    questionCount: "Número de Perguntas",
    timePerQuestion: "Tempo por Pergunta (seg)",
    startGame: "Iniciar Jogo",
    createRoom: "Criar Sala",
  },

  // Categories
  category: {
    general: "Geral",
    science: "Ciência",
    history: "História",
    geography: "Geografia",
    sports: "Esportes",
    entertainment: "Entretenimento",
    technology: "Tecnologia",
    literature: "Literatura",
    art: "Arte",
    music: "Música",
  },

  // Difficulty
  difficulty: {
    EASY: "Fácil",
    MEDIUM: "Médio",
    HARD: "Difícil",
    MIXED: "Misto",
  },

  // Lobby
  lobby: {
    title: "Sala de Espera",
    roomCode: "Código da Sala",
    players: "Jogadores",
    waitingForHost: "Aguardando o anfitrião iniciar o jogo...",
    startGame: "Iniciar Jogo",
    shareCode: "Compartilhe este código com seus amigos!",
    youAreHost: "Você é o anfitrião",
    playerJoined: "{name} entrou na sala",
    playerLeft: "{name} saiu da sala",
  },

  // Join
  join: {
    title: "Entrar no Jogo",
    enterCode: "Digite o código da sala",
    enterName: "Digite seu nome",
    join: "Entrar",
    invalidCode: "Código inválido",
    roomFull: "Sala cheia",
    nameTaken: "Nome já em uso",
  },

  // Quiz Play
  quiz: {
    question: "Pergunta {current} de {total}",
    timeLeft: "Tempo restante",
    submitAnswer: "Enviar Resposta",
    correct: "Correto! +{points} pontos",
    incorrect: "Incorreto! A resposta era {answer}",
    streak: "Sequência de {count}!",
    waitingForOthers: "Aguardando outros jogadores...",
    nextQuestion: "Próxima pergunta em {seconds}s...",
  },

  // Results
  results: {
    title: "Resultados Finais",
    winner: "🏆 Vencedor: {name}!",
    yourScore: "Sua Pontuação: {score}",
    playAgain: "Jogar Novamente",
    backToHome: "Voltar ao Início",
    rank: "Posição",
    player: "Jogador",
    score: "Pontuação",
    accuracy: "Precisão",
  },

  // Admin
  admin: {
    title: "Painel Administrativo",
    stats: "Estatísticas",
    totalGames: "Total de Jogos",
    activeGames: "Jogos Ativos",
    totalPlayers: "Total de Jogadores",
    totalQuestions: "Total de Perguntas",
    recentGames: "Jogos Recentes",
    questionBank: "Banco de Perguntas",
    manageQuestions: "Gerenciar Perguntas",
  },

  // Common
  common: {
    loading: "Carregando...",
    error: "Erro",
    retry: "Tentar Novamente",
    cancel: "Cancelar",
    confirm: "Confirmar",
    save: "Salvar",
    close: "Fechar",
    language: "Idioma",
    connected: "Conectado",
    disconnected: "Desconectado",
    seconds: "segundos",
  },
} as const;

export default ptBR;
export type Translations = typeof ptBR;
