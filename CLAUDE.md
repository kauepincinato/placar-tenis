# Tênis Galera

App web do grupo de tênis do Kauê com os amigos. Ele registra os dias de jogo, partidas (em duplas ou simples, por games ou sets), ranking mensal, anual e geral, painel de cada jogador, votações pós-jogo (categorias sérias e de zoeira), bolinhas compradas e isoladas, confronto direto, próximo jogo com confirmação de presença, divisão de custos, histórico de alterações e desfazer.

## Como trabalhar com o Kauê

- Responder em português do Brasil, de forma direta e curta.
- Antes de mudanças grandes ou ambíguas, confirmar o escopo. Não assumir intenção a partir de uma pergunta.
- Preferir edições cirúrgicas a reescritas. Iterar sobre o mesmo app, sem criar versões paralelas.
- Não criar arquivos ou documentos novos sem ele pedir (exceto o que a tarefa exige).
- Conferir na fonte (código, documentação) antes de afirmar algo.

## Estrutura

- `site/`: tudo o que vai ao ar (GitHub Pages)
  - `index.html`: o app inteiro (HTML + CSS + JS num arquivo só, sem build)
  - `manifest.json`, `sw.js`, `icon-*.png`, `apple-touch-icon.png`: app instalável (PWA)
  - `firestore.rules`: regras do banco. Uma cópia fica aqui, mas elas só valem depois de coladas no console do Firebase.
- `backup/`: robô de backup semanal. Ele roda num repositório **privado separado** (`placar-tenis-backup`), nunca neste.
- `tools/build_demo.py` + `tools/demo_fake.js`: geram `tools/demo.html`, o app com banco simulado e dados de exemplo, para testar sem Firebase.
- `.github/workflows/pages.yml`: publica a pasta `site/` no GitHub Pages a cada push na `main`.
- `LEIA-ME.md`: guia de publicação para leigos.

## Arquitetura

- Vanilla JS em `<script type="module">`, com Firebase Firestore **10.12.2** via CDN gstatic. Não tem npm nem build.
- `firebaseConfig` fica no topo do script. Ela é pública por natureza, sem problema em commitar.
- **Grupo:** `/groups/{gid}`, onde `gid = sha256("placar-tenis|" + nomeNormalizado + "|" + senha)` (função `groupKey`). Sem login: quem sabe nome e senha (ou tem o link `#convite=<gid>`) entra. As regras impedem listar grupos.
- **Subcoleções do grupo:** a constante `COLS` tem `players, matches, days, votes, isoladas, compras, gastos, log`.
  - `LIVE` = coleções escutadas em tempo real (todas menos `log`). O `log` só é lido sob demanda (`logModal` pega os últimos 100; `loadAllLog()` no backup manual e no `moveGroup`), para não gastar a cota de leituras do Firestore.
  - Ao **adicionar uma coleção**, atualizar 3 lugares: `COLS` em `index.html`, a lista em `site/firestore.rules` (e avisar o Kauê para colar no console do Firebase) e `COLS` em `backup/scripts/backup.mjs`.
- **Campos no doc do grupo:** `name`, `createdAt`, `settings {win, loss}`, `next` (próximo jogo, `rsvp` e `weekly`: ao começar o dia ou pular, vai para a semana seguinte sem respostas), `lastBackupAt`, `lastAutoBackupAt`, `admin` (id do jogador ADM), `adminSalt`, `adminPin` (hash do PIN), `movedFrom`. Um grupo que mudou de nome/senha vira um "túmulo" `{name, moved: true, movedAt}` e as subcoleções são apagadas.
- **ADM:** quem cria o grupo define um PIN. `isAdmin()` = o celular guarda em `tenis.adm.<gid>` o mesmo hash de `adminPin`. `canAdmin()` libera tudo em grupos antigos sem `adminPin`. A proteção é só no app (sem login, as regras não distinguem o ADM). Mudar nome/senha muda o `gid`: `moveGroup()` copia tudo para o novo, troca o celular e apaga o antigo.
- **Dia** = doc em `days/{YYYY-MM-DD}`, com `attendees`, `closed` (trava tudo) e `vote {openedAt, closesAt, closed}`.
- **Dia reaberto:** o ADM reabre um dia encerrado (`closed: false`, `reopenedAt`). O `vote` original é mantido e encerrar de novo não abre outra votação.
- **Convidado:** jogador com `guest: true`. Pontua normalmente, mas fica fora de `members()` (presença padrão, "sem resposta", divisão de bolinhas) e de `voters()`. Vira jogador do grupo ao se escolher em "Quem é você" ou pelo ADM.
- **Quadra do dia:** gasto com `day: YYYY-MM-DD`, lançado por "Dividir a quadra". `dayCourt()` também reconhece os antigos ("Quadra" na mesma data).
- **Estado em memória:** `S` (dados via `onSnapshot`) e `M` (modal aberto). Preferências locais vão no `localStorage` via `LS` (`tenis.me.<gid>` = quem sou eu, `tenis.tour.<tela>`, etc.).
- **Padrões de código:**
  - Navegação: barra fixa `NAV` (Início, Jogos, Ranking, Painel, Mais) e blocos no início para o resto. `go(tab)` mantém a pilha em [início, tela]: trocar de tela substitui a entrada, então o voltar sempre leva ao início. `go(tab, true)` abre uma tela de dentro de outra (ranking → painel) e o voltar retorna a ela (`S.depth`). Telas em `TABS` e funções `vNome()`. `render()` redesenha `#main`.
  - Cliques: `data-a="acao"` → objeto `A`. Selects: `data-c="acao"`.
  - Modais: `openModal(html)` / `closeModal()`, título com `head()`. Cada modal ocupa uma entrada no histórico (o voltar fecha só ele). Fechamento pelo usuário passa por `tryClose()`, que pergunta se houver algo preenchido.
  - Toda mutação relevante chama `logEv(texto)` (histórico). Exclusões usam `removeWithUndo(items, label)`.
  - Sempre escapar texto vindo dos dados com `esc()`.
  - Tutoriais: `TOURS[tela]` (seletores CSS + textos). Ao mudar uma tela, conferir se os seletores do tutorial ainda existem.
- UI em pt-BR, mobile-first. Testar a partir de 360px de largura. Nada pode estourar na lateral.
- Compatibilidade: já existem dados reais. Não renomear nem remover campos sem migração. Código novo deve aceitar docs antigos sem o campo.

## Testar

1. `python tools/build_demo.py`
2. Abrir `tools/demo.html` no navegador (com a tela de celular simulada no DevTools). Os dados ficam no `localStorage`, e o link "recomeçar" no topo limpa.
3. Opcional: testes automáticos com Playwright (Python), percorrendo as telas em 360×640 e 390×844 para checar overflow lateral, balões do tutorial dentro da tela e erros no console.

`tools/demo.html` não vai para o Git (está no `.gitignore`).

## Publicar

- Push na `main` → o workflow `pages.yml` publica `site/` em `https://<usuario>.github.io/<repo>/`.
- O GitHub Pages precisa estar com **Source = GitHub Actions** (Settings > Pages).
- O backup automático fica no repositório privado `placar-tenis-backup`, com o secret `FIREBASE_SERVICE_ACCOUNT`.
- **Nunca** commitar a chave da conta de serviço do Firebase (arquivo `.json` com `private_key`).
