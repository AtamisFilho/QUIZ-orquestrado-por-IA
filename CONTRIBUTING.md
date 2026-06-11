# Contribuindo para o QUIZ AI

Obrigado por contribuir! 🎉 Este guia descreve o processo de contribuição para o projeto.

---

## 📜 Código de Conduta

- Seja respeitoso e construtivo
- Foque no que é melhor para a comunidade
- Mostre empatia com outros membros

---

## 🚀 Como Contribuir

### 1. Fork & Clone

```bash
# Fork o repositório no GitHub
# Depois clone seu fork
git clone https://github.com/SEU_USUARIO/QUIZ-orquestrado-por-IA.git
cd QUIZ-orquestrado-por-IA
```

### 2. Crie uma Branch

```bash
git checkout -b feature/nova-funcionalidade
# ou
git checkout -b fix/correcao-bug
# ou
git checkout -8 docs/documentacao
```

### 3. Faça suas Mudanças

- Siga os padrões de código existentes
- Adicione traduções para todas as chaves novas (pt-BR, en-US, es-ES)
- Teste manualmente todas as funcionalidades afetadas
- Execute `bun run lint` antes de commitar

### 4. Commit

Usamos [Conventional Commits](https://www.conventionalcommits.org/):

```
feat: adiciona suporte a idioma árabe
fix: corrige timer não sincronizando ao reconectar
docs: atualiza README com nova seção de API
style: formatação de código (sem mudança funcional)
refactor: reorganiza estrutura do game store
test: adiciona testes para validação de game code
chore: atualiza dependências
```

### 5. Push & Pull Request

```bash
git push origin feature/nova-funcionalidade
```

Abra um Pull Request no GitHub com:
- Descrição clara da mudança
- Screenshots (se aplicável)
- Referência a issues relacionadas

---

## 🏗 Padrões de Código

### TypeScript

- **Strict mode** habilitado
- Tipos explícitos para parâmetros de função e retornos
- Interfaces para shapes de dados
- `enum` evitado — usar `as const` ou union types

### React

- **Functional components** apenas
- Hooks customizados para lógica reutilizável
- `'use client'` apenas quando necessário (event handlers, hooks, browser APIs)
- Props tipadas com interfaces

### Estado (Zustand)

- Um store global para estado do jogo
- Setters granulares (um por campo/conjunto de campos)
- `reset()` para limpar estado ao voltar ao início

### Estilo

- **Tailwind CSS** para todo o estilo
- **shadcn/ui** para componentes base
- Classes CSS na ordem: layout → espaçamento → tipografia → cores → efeitos
- Design responsivo mobile-first

### Internacionalização

- **Nunca** hardcoded strings no código
- Sempre usar `t('chave.da.traducao')`
- Adicionar chave em todos os 3 idiomas (pt-BR, en-US, es-ES)
- Chaves organizadas por seção: `app`, `landing`, `gameSetup`, `category`, `difficulty`, `lobby`, `join`, `quiz`, `results`, `admin`, `common`

### WebSocket

- Eventos em kebab-case: `create-room`, `next-question`
- Payloads tipados com interfaces
- Sempre tratar desconexão e reconexão

### API Routes

- Validação de input obrigatória
- Error handling com try/catch
- HTTP status codes corretos (201 Created, 400 Bad Request, 404 Not Found, 500 Internal Error)
- Respostas JSON consistentes: `{ error: string }` ou `{ data: T }`

---

## 🧪 Testes

Antes de submeter um PR:

```bash
# Lint
bun run lint

# Verificar tipos
npx tsc --noEmit
```

---

## 📁 Estrutura de Arquivos

```
src/
├── app/api/          # Rotas da API (uma pasta por rota)
├── components/quiz/  # Componentes do quiz (uma tela por arquivo)
├── components/ui/    # Componentes shadcn/ui (não editar)
├── hooks/            # Hooks customizados
├── lib/              # Utilitários, store, i18n, db
└── translations/     # Arquivos de tradução
```

---

## 🐛 Reportando Bugs

Abra uma [Issue](https://github.com/AtamisFilho/QUIZ-orquestrado-por-IA/issues) com:

1. **Descrição** do problema
2. **Passos para reproduzir**
3. **Comportamento esperado** vs **comportamento atual**
4. **Screenshots** (se aplicável)
5. **Ambiente** (browser, OS, Node.js version)

---

## 💡 Sugerindo Funcionalidades

Abra uma [Issue](https://github.com/AtamisFilho/QUIZ-orquestrado-por-IA/issues) com a tag `enhancement`:

1. **Problema** que a funcionalidade resolve
2. **Solução proposta**
3. **Alternativas consideradas**
4. **Contexto adicional**

---

Obrigado por contribuir! 🙌
