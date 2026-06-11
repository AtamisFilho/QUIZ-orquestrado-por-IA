# Changelog

Todas as mudanças notáveis deste projeto serão documentadas neste arquivo.

O formato é baseado em [Keep a Changelog](https://keepachangelog.com/pt-BR/1.1.0/),
e este projeto adere ao [Semantic Versioning](https://semver.org/lang/pt-BR/).

---

## [1.0.0] - 2025-01-15

### Adicionado

#### Core
- Jogo de quiz multiplayer em tempo real via Socket.IO
- Geração de perguntas por IA (LLM via z-ai-web-dev-sdk)
- Sistema de fallback para perguntas estáticas (10 perguntas padrão)
- Sistema de pontuação com bônus de velocidade (+50) e streak (+10×streak, máx 10)
- Timer sincronizado entre jogadores via eventos `timer-sync`
- Código de sala de 6 caracteres sem caracteres ambíguos (0, O, I, 1)
- Período de graça de 60s para desconexão temporária
- Transferência automática de host em caso de desconexão do anfitrião

#### Frontend
- Tela inicial (Landing) com hero, features e CTA buttons
- Tela de criação de jogo com configurações completas
- Tela de entrada com input OTP-style para código de sala
- Lobby com lista de jogadores, status de conexão e código compartilhável
- Tela de quiz com timer, opções coloridas e mini-leaderboard
- Tela de resultados com pódio animado e ranking completo
- Painel administrativo com estatísticas, jogos e banco de perguntas
- Header com seletor de idioma, status de conexão e navegação
- Animações com Framer Motion em todas as transições
- Suporte a navegação por teclado (1-4, A-D, Enter) no quiz

#### Internacionalização (i18n)
- Sistema de i18n baseado em React Context
- 3 idiomas: pt-BR, en-US, es-ES
- 70+ chaves de tradução em 11 seções
- Detecção automática do idioma do navegador
- Persistência da preferência em localStorage
- Infraestrutura preparada para RTL (árabe, hebraico)
- Fallback para idioma padrão (pt-BR) quando chave não existe

#### Backend (API)
- `POST /api/game/create` — Criar jogo com validação completa
- `GET /api/game/[code]` — Buscar jogo por código
- `POST /api/game/[code]/join` — Entrar em jogo existente
- `POST /api/game/[code]/start` — Iniciar jogo
- `POST /api/game/[code]/finish` — Finalizar jogo e salvar resultados
- `POST /api/ai/generate-questions` — Gerar perguntas via IA (3 tentativas + fallback)
- `GET /api/admin/stats` — Estatísticas gerais
- `GET /api/admin/games` — Lista de jogos recentes (paginado)
- `GET /api/admin/questions` — Banco de perguntas com filtro por categoria
- `GET /api/leaderboard` — Ranking global de jogadores

#### WebSocket (Socket.IO)
- Servidor independente como mini-service na porta 3003
- Gerenciamento de salas (criar, entrar, sair)
- Fluxo completo de jogo (start → next-question → timer → answer → result → end)
- Sincronização de estado entre jogadores
- Scoring server-side para prevenir manipulação
- Reconexão automática com 10 tentativas

#### Banco de Dados
- Schema Prisma com 5 modelos: Game, Player, Question, Answer, GameStats
- SQLite como banco de dados (zero configuração)
- Relacionamentos com cascade delete
- Índice único no campo `code` de Game

#### DevOps
- Gateway reverso via Caddy com suporte a XTransformPort
- Variáveis de ambiente via `.env`
- Scripts de banco de dados (push, generate, migrate, reset)
- ESLint configurado para Next.js + TypeScript

---

## Tipos de Mudanças

- `Adicionado` para novas funcionalidades
- `Alterado` para mudanças em funcionalidades existentes
- `Descontinuado` para funcionalidades que serão removidas
- `Removido` para funcionalidades removidas
- `Corrigido` para correção de bugs
- `Segurança` para vulnerabilidades corrigidas
