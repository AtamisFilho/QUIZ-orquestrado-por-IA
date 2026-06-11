# 🧠 QUIZ AI — Quiz Orquestrado por IA

<p align="center">
  <img src="public/quiz-logo.png" alt="QUIZ AI Logo" width="120" />
</p>

<p align="center">
  <strong>Jogo de quiz multiplayer online com perguntas geradas por Inteligência Artificial</strong>
</p>

<p align="center">
  <img src="https://img.shields.io/badge/Next.js-16-black?logo=next.js" alt="Next.js 16" />
  <img src="https://img.shields.io/badge/TypeScript-5-blue?logo=typescript" alt="TypeScript" />
  <img src="https://img.shields.io/badge/Socket.IO-4-010101?logo=socket.io" alt="Socket.IO" />
  <img src="https://img.shields.io/badge/Prisma-SQLite-2D3748?logo=prisma" alt="Prisma + SQLite" />
  <img src="https://img.shields.io/badge/Tailwind_CSS-4-06B6D4?logo=tailwindcss" alt="Tailwind CSS 4" />
</p>

---

## 📋 Sumário

- [Visão Geral](#-visão-geral)
- [Funcionalidades](#-funcionalidades)
- [Arquitetura](#-arquitetura)
- [Tecnologias](#-tecnologias)
- [Primeiros Passos](#-primeiros-passos)
- [Estrutura do Projeto](#-estrutura-do-projeto)
- [API Reference](#-api-reference)
- [WebSocket Events](#-websocket-events)
- [Internacionalização](#-internacionalização)
- [Painel Administrativo](#-painel-administrativo)
- [Scripts Disponíveis](#-scripts-disponíveis)
- [Variáveis de Ambiente](#-variáveis-de-ambiente)
- [Contribuindo](#-contribuindo)
- [Licença](#-licença)

---

## 🎯 Visão Geral

**QUIZ AI** é um jogo de quiz multiplayer em tempo real onde as perguntas são geradas dinamicamente por IA. Um jogador cria uma sala, compartilha o código com amigos, e todos competem respondendo perguntas com sistema de pontuação baseado em velocidade e sequência de acertos (streak).

### Fluxo do Jogo

1. **Criar Sala** — O anfitrião configura categoria, dificuldade, idioma e outras opções
2. **Compartilhar Código** — Um código de 6 caracteres é gerado para outros jogadores entrarem
3. **Sala de Espera (Lobby)** — Jogadores aguardam enquanto outros entram
4. **Jogar** — Perguntas são geradas por IA e exibidas com timer em tempo real
5. **Resultados** — Pódio com ranking final, pontuação e streaks

---

## ✨ Funcionalidades

### Core
- ✅ **Multiplayer em tempo real** via Socket.IO com sincronização de estado
- ✅ **Geração de perguntas por IA** (LLM via z-ai-web-dev-sdk) com fallback para perguntas estáticas
- ✅ **Sistema de pontuação** com bônus de velocidade e streak (sequência de acertos)
- ✅ **Timer sincronizado** entre todos os jogadores
- ✅ **Código de sala** de 6 caracteres (sem caracteres ambíguos: 0, O, I, 1)

### Interface
- ✅ **Design responsivo** mobile-first com Framer Motion para animações
- ✅ **Tema claro/escuro** automático via next-themes
- ✅ **Acessibilidade** — aria-labels, navegação por teclado (1-4, A-D, Enter), focus management
- ✅ **Feedback visual** em tempo real — loading states, toasts, animações de acerto/erro

### Internacionalização (i18n)
- ✅ **3 idiomas** — Português (pt-BR), English (en-US), Español (es-ES)
- ✅ **Detecção automática** do idioma do navegador
- ✅ **Persistência** da preferência em localStorage
- ✅ **Infraestrutura RTL** preparada para idiomas como árabe e hebraico
- ✅ **70+ chaves de tradução** organizadas em 11 seções

### Admin
- ✅ **Painel administrativo** com estatísticas, jogos recentes e banco de perguntas
- ✅ **Filtro por categoria** no banco de perguntas

### Confiabilidade
- ✅ **Reconexão automática** do Socket.IO (10 tentativas, delay 1s)
- ✅ **Período de graça** de 60s para desconexão temporária
- ✅ **Transferência automática de host** se o anfitrião desconectar
- ✅ **Fallback de perguntas** se a IA falhar (3 tentativas)
- ✅ **Validação completa** de input em todas as rotas da API

---

## 🏗 Arquitetura

```
┌──────────────────────────────────────────────┐
│                   Frontend                    │
│  Next.js 16 (App Router) + React 19          │
│  Zustand (state) · Socket.IO Client          │
│  Tailwind CSS 4 · shadcn/ui · Framer Motion  │
└────────────┬────────────────┬────────────────┘
             │                │
        REST API          WebSocket
             │                │
┌────────────▼────────┐  ┌───▼────────────────┐
│   Next.js API       │  │  Socket.IO Server   │
│   Routes (/api/*)   │  │  (mini-service)     │
│   Prisma ORM        │  │  Port 3003          │
│   z-ai-web-dev-sdk  │  │  Room Management    │
└────────┬────────────┘  │  Game Flow          │
         │               │  Timer Sync         │
    ┌────▼────┐          │  Scoring            │
    │ SQLite  │          └─────────────────────┘
    │ (Prisma)│
    └─────────┘
```

### Decisões Arquiteturais

| Decisão | Motivo |
|---------|--------|
| **Socket.IO como mini-service** | Separação de responsabilidades; o servidor WebSocket roda independentemente do Next.js |
| **Zustand para estado** | Leve, sem boilerplate, ideal para estado global do jogo |
| **Custom Events bridge** | Componentes filhos despacham CustomEvents; `page.tsx` os converte em Socket.IO emits |
| **Prisma + SQLite** | Zero configuração, ideal para desenvolvimento; migração fácil para PostgreSQL |
| **API REST + WebSocket** | REST para operações CRUD, WebSocket para eventos em tempo real |

---

## 🛠 Tecnologias

| Categoria | Tecnologia | Versão |
|-----------|-----------|--------|
| **Framework** | Next.js (App Router) | 16 |
| **Linguagem** | TypeScript | 5 |
| **Estilo** | Tailwind CSS + shadcn/ui | 4 |
| **State Management** | Zustand | 5 |
| **Tempo Real** | Socket.IO | 4 |
| **ORM** | Prisma | 6 |
| **Banco** | SQLite | — |
| **Animações** | Framer Motion | 12 |
| **IA/LLM** | z-ai-web-dev-sdk | 0.0.18 |
| **Validação** | Zod | 4 |
| **Icons** | Lucide React | 0.525 |

---

## 🚀 Primeiros Passos

### Pré-requisitos

- **Node.js** ≥ 18 ou **Bun** ≥ 1.0
- **npm**, **pnpm**, ou **bun**

### Instalação

```bash
# Clone o repositório
git clone https://github.com/AtamisFilho/QUIZ-orquestrado-por-IA.git
cd QUIZ-orquestrado-por-IA

# Instale as dependências
bun install

# Configure o banco de dados
bun run db:push
bun run db:generate

# Inicie o servidor Socket.IO (mini-service)
cd mini-services/quiz-service
bun install
bun run dev
cd ../..

# Inicie o servidor Next.js
bun run dev
```

Acesse: **http://localhost:3000**

### Instalação com Docker (recomendado para produção)

```bash
# Build e run
docker compose up -d
```

---

## 📁 Estrutura do Projeto

```
├── prisma/
│   └── schema.prisma          # Schema do banco de dados (5 modelos)
├── src/
│   ├── app/
│   │   ├── api/
│   │   │   ├── ai/
│   │   │   │   └── generate-questions/route.ts  # Geração de perguntas por IA
│   │   │   ├── admin/
│   │   │   │   ├── stats/route.ts                # Estatísticas do admin
│   │   │   │   ├── games/route.ts                # Lista de jogos
│   │   │   │   └── questions/route.ts            # Banco de perguntas
│   │   │   ├── game/
│   │   │   │   ├── create/route.ts               # Criar jogo
│   │   │   │   ├── [code]/route.ts               # Buscar jogo por código
│   │   │   │   ├── [code]/join/route.ts          # Entrar no jogo
│   │   │   │   ├── [code]/start/route.ts         # Iniciar jogo
│   │   │   │   └── [code]/finish/route.ts        # Finalizar jogo
│   │   │   └── leaderboard/route.ts              # Ranking global
│   │   ├── layout.tsx                             # Layout raiz
│   │   ├── page.tsx                               # Página principal (SPA)
│   │   └── globals.css                            # Estilos globais
│   ├── components/
│   │   ├── quiz/
│   │   │   ├── Header.tsx                         # Cabeçalho com idioma e status
│   │   │   ├── LandingScreen.tsx                  # Tela inicial
│   │   │   ├── CreateGameScreen.tsx               # Criar jogo
│   │   │   ├── JoinGameScreen.tsx                 # Entrar no jogo
│   │   │   ├── LobbyScreen.tsx                    # Sala de espera
│   │   │   ├── QuizPlayScreen.tsx                 # Tela de jogo
│   │   │   ├── ResultsScreen.tsx                  # Resultados finais
│   │   │   └── AdminPanel.tsx                     # Painel administrativo
│   │   └── ui/                                    # shadcn/ui components
│   ├── hooks/
│   │   ├── use-mobile.ts                          # Detecção mobile
│   │   └── use-toast.ts                           # Toast notifications
│   └── lib/
│       ├── db.ts                                  # Prisma client singleton
│       ├── game-store.ts                          # Zustand store
│       ├── game-utils.ts                          # Utilitários (game code, validação)
│       ├── i18n.tsx                               # Sistema de i18n
│       ├── translations/
│       │   ├── pt-BR.ts                           # Português (base)
│       │   ├── en-US.ts                           # Inglês
│       │   └── es-ES.ts                           # Espanhol
│       └── utils.ts                               # Utilitários gerais (cn)
├── mini-services/
│   └── quiz-service/
│       ├── index.ts                               # Socket.IO server
│       ├── package.json                           # Dependências do serviço
│       └── start.sh                               # Script de inicialização
├── public/
│   ├── quiz-logo.png                              # Logo do app
│   └── quiz-hero.png                              # Imagem hero
├── .env                                           # Variáveis de ambiente
├── Caddyfile                                      # Gateway reverso
├── next.config.ts                                 # Configuração Next.js
├── tailwind.config.ts                             # Configuração Tailwind
├── tsconfig.json                                  # Configuração TypeScript
└── package.json                                   # Dependências do projeto
```

---

## 📡 API Reference

### Game Routes

| Método | Rota | Descrição |
|--------|------|-----------|
| `POST` | `/api/game/create` | Criar novo jogo com anfitrião |
| `GET` | `/api/game/[code]` | Buscar dados do jogo por código |
| `POST` | `/api/game/[code]/join` | Entrar em um jogo existente |
| `POST` | `/api/game/[code]/start` | Iniciar jogo (muda status para PLAYING) |
| `POST` | `/api/game/[code]/finish` | Finalizar jogo e salvar resultados |

### AI Routes

| Método | Rota | Descrição |
|--------|------|-----------|
| `POST` | `/api/ai/generate-questions` | Gerar perguntas via IA com fallback |

### Admin Routes

| Método | Rota | Descrição |
|--------|------|-----------|
| `GET` | `/api/admin/stats` | Estatísticas gerais (jogos, jogadores, perguntas) |
| `GET` | `/api/admin/games` | Lista de jogos recentes |
| `GET` | `/api/admin/questions` | Banco de perguntas (filtro por categoria) |

### Leaderboard

| Método | Rota | Descrição |
|--------|------|-----------|
| `GET` | `/api/leaderboard` | Ranking global de jogadores |

### Exemplo: Criar Jogo

```bash
curl -X POST http://localhost:3000/api/game/create \
  -H "Content-Type: application/json" \
  -d '{
    "hostName": "João",
    "settings": {
      "category": "science",
      "difficulty": "MEDIUM",
      "language": "pt-BR",
      "maxPlayers": 8,
      "questionCount": 10,
      "timePerQuestion": 20
    }
  }'
```

**Resposta (201):**
```json
{
  "gameCode": "ABC123",
  "gameId": "clx...",
  "playerId": "clx...",
  "avatar": "🎮",
  "players": [
    { "id": "clx...", "name": "João", "avatar": "🎮", "score": 0, "streak": 0, "isHost": true, "isConnected": false }
  ]
}
```

---

## 🔌 WebSocket Events

O servidor Socket.IO roda na porta **3003** e gerencia todo o fluxo do jogo em tempo real.

### Client → Server

| Event | Payload | Descrição |
|-------|---------|-----------|
| `create-room` | `{ settings, playerName, playerId }` | Criar sala de jogo |
| `join-room` | `{ code, playerName, playerId }` | Entrar em uma sala |
| `start-game` | — | Iniciar o jogo (apenas host) |
| `submit-answer` | `{ selectedIndex, responseTime }` | Enviar resposta |

### Server → Client

| Event | Payload | Descrição |
|-------|---------|-----------|
| `create-room` | `{ code, playerId, avatar, state }` | Confirmação de criação |
| `join-room` | `{ playerId, avatar, state }` | Confirmação de entrada |
| `player-joined` | `{ player, message }` | Notificação de novo jogador |
| `player-left` | `{ player, message }` | Notificação de saída |
| `room-state` | `{ code, settings, players }` | Estado completo da sala |
| `start-game` | `{ state }` | Jogo iniciado |
| `next-question` | `{ index, text, options, category, difficulty, timePerQuestion }` | Nova pergunta |
| `timer-sync` | `{ timeRemaining }` | Sincronização do timer |
| `answer-received` | `{ questionIndex, selectedIndex, isCorrect, pointsEarned }` | Confirmação de recebimento |
| `question-result` | `{ questionIndex, correctIndex, correctOption, answers, leaderboard }` | Resultado da pergunta |
| `score-update` | `{ players }` | Atualização de pontuação |
| `game-ended` | `{ leaderboard, roomCode }` | Jogo finalizado |
| `error` | `{ message, code }` | Erro genérico |

### Sistema de Pontuação

```
Pontos Base:   100 pontos por acerto
Bônus Veloc.:  +50 pontos (resposta rápida)
Bônus Streak:  +10 × streak (máx: streak 10 = +100)
```

---

## 🌍 Internacionalização

O sistema de i18n é baseado em React Context com detecção automática de idioma.

### Idiomas Suportados

| Código | Idioma | Status |
|--------|--------|--------|
| `pt-BR` | Português (Brasil) | ✅ Completo (base) |
| `en-US` | English (US) | ✅ Completo |
| `es-ES` | Español (España) | ✅ Completo |

### Adicionar Novo Idioma

1. Criar arquivo em `src/lib/translations/xx-XX.ts` copiando de `pt-BR.ts`
2. Adicionar ao `translationMap` em `src/lib/i18n.tsx`
3. Adicionar ao `availableLocales` e `localeLabels`
4. Se for RTL, adicionar ao `rtlLocales`

### Estrutura das Traduções

```typescript
{
  app: { title, subtitle, description },
  landing: { createGame, joinGame, heroTitle, heroSubtitle, features: {...} },
  gameSetup: { title, category, difficulty, language, ... },
  category: { general, science, history, ... },
  difficulty: { EASY, MEDIUM, HARD, MIXED },
  lobby: { title, roomCode, players, ... },
  join: { title, enterCode, enterName, join, ... },
  quiz: { question, timeLeft, submitAnswer, correct, incorrect, ... },
  results: { title, winner, yourScore, playAgain, ... },
  admin: { title, stats, totalGames, ... },
  common: { loading, error, retry, cancel, ... },
}
```

---

## ⚙️ Painel Administrativo

Acesse clicando no ícone de engrenagem no header.

### Funcionalidades

- **Estatísticas** — Total de jogos, jogos ativos, total de jogadores, total de perguntas
- **Jogos Recentes** — Lista dos últimos 10 jogos com código, status, jogadores e data
- **Banco de Perguntas** — Lista de perguntas com filtro por categoria, indicador IA/Manual

---

## 📜 Scripts Disponíveis

| Script | Comando | Descrição |
|--------|---------|-----------|
| `dev` | `bun run dev` | Inicia o servidor Next.js na porta 3000 |
| `build` | `bun run build` | Build de produção |
| `lint` | `bun run lint` | Verifica qualidade do código com ESLint |
| `db:push` | `bun run db:push` | Sincroniza schema Prisma com o banco |
| `db:generate` | `bun run db:generate` | Gera o Prisma Client |
| `db:migrate` | `bun run db:migrate` | Cria migração do schema |
| `db:reset` | `bun run db:reset` | Reseta o banco de dados |

### Mini-service (Socket.IO)

```bash
cd mini-services/quiz-service
bun install
bun run dev    # Inicia na porta 3003
```

---

## 🔐 Variáveis de Ambiente

| Variável | Descrição | Padrão |
|----------|-----------|--------|
| `DATABASE_URL` | URL de conexão com o banco | `file:./db/custom.db` |

> Nota: O SDK de IA (`z-ai-web-dev-sdk`) usa configuração própria e não requer chave de API explícita neste projeto.

---

## 🗄 Banco de Dados

### Modelo ER

```
Game 1──N Player
Game 1──N Question
Game 1──1 GameStats
Player 1──N Answer
Question 1──N Answer
```

### Tabelas

| Tabela | Campos Principais |
|--------|-------------------|
| **Game** | id, code (unique), status, category, difficulty, language, maxPlayers, questionCount, timePerQuestion |
| **Player** | id, name, avatar, score, streak, isHost, isConnected, socketId |
| **Question** | id, text, optionA-D, correctAnswer, explanation, order, timeLimit |
| **Answer** | id, selectedOption, isCorrect, responseTimeMs |
| **GameStats** | id, totalQuestions, averageResponseTimeMs, perfectScores |

---

## 🧪 Guia de Desenvolvimento

### Adicionar Nova Categoria

1. Adicionar em `src/lib/game-utils.ts` → `CATEGORY_LABELS`
2. Adicionar em `src/lib/translations/pt-BR.ts` → `category.novaCategoria`
3. Repetir para `en-US.ts` e `es-ES.ts`
4. Adicionar no `AdminPanel.tsx` → Select de categorias

### Adicionar Novo Evento WebSocket

1. Definir tipo em `mini-services/quiz-service/index.ts`
2. Implementar handler no servidor
3. Adicionar listener em `src/app/page.tsx`
4. Criar dispatcher (CustomEvent) no componente relevante

### Adicionar Nova Tela

1. Criar componente em `src/components/quiz/NovaScreen.tsx`
2. Adicionar tipo em `src/lib/game-store.ts` → `GameView`
3. Adicionar case no `renderView()` de `src/app/page.tsx`
4. Adicionar traduções para a nova tela

---

## 🤝 Contribuindo

Veja [CONTRIBUTING.md](./CONTRIBUTING.md) para guias detalhados de contribuição.

---

## 📄 Licença

Este projeto está sob a licença MIT. Veja o arquivo [LICENSE](./LICENSE) para detalhes.

---

<p align="center">
  Feito com 🧠 e ☕ pelo time QUIZ AI
</p>
