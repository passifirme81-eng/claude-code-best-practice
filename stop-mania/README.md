# STOP MANIA

Jogo de STOP (Adedonha) em português para jogar em grupo no mesmo aparelho. React, TypeScript, Tailwind CSS e Framer Motion, sem servidor, login ou API.

## Rodar

```bash
npm install
npm run dev      # desenvolvimento, acessível também pelo celular na mesma rede
npm run build    # gera dist/index.html, um arquivo único que abre com dois cliques
```

## App instalável

`npm run build:app` gera `dist-app/`: o jogo com ícone, tela cheia e modo offline. Publique essa pasta em qualquer hospedagem com https e abra o endereço no celular. No Android e no computador aparece o botão **Instalar app**; no iPhone, use Compartilhar e "Adicionar à Tela de Início". `npm run e2e:app` testa a instalação e a abertura sem internet.

## Como se joga

1. **SORTEIO** define letra, tema e quem começa.
2. Quem começa toca em **INICIAR**. **PRÓXIMO** passa a vez, com a mesma letra, o mesmo tema e o tempo cheio de novo. **STOP!** (ou o fim da última vez) encerra.
3. O grupo decide cada resposta com VALIDAR, NÃO VALE, VOTAR ou ANULAR RESPOSTA. O jogo só dá dicas, nunca reprova sozinho.
4. **Fechar rodada** soma os pontos, atualiza a classificação e grava no histórico.

## Testes

```bash
npm test                      # regras, sorteio, pontuação e persistência
npm run build && npm run e2e  # partida completa no Chromium (requer o pacote playwright)
```

## Organização

| Pasta | Conteúdo |
|---|---|
| `src/data` | 130 temas e o minidicionário usado nas dicas |
| `src/lib` | Sorteio, pontuação, som, partículas, navegação e armazenamento |
| `src/state` | Reducer com todas as regras da partida e contexto React |
| `src/components` | Peças reutilizáveis: roletas, avatar, cartões, janelas |
| `src/screens` | Uma tela por arquivo |
| `e2e` | Testes de navegador |

## Sorteio

`src/lib/random.ts` usa `crypto.getRandomValues` com rejeição de sobra, então todos os itens têm a mesma chance. O resultado é definido e salvo antes da animação. Os 12 últimos temas ficam fora do próximo sorteio.
