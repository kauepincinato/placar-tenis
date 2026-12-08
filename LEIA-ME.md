# Tênis Galera: como colocar no ar

São 4 partes, todas grátis. Leva uns 20 minutos. É mais fácil fazer no computador.

**O que tem neste pacote**

- `site/index.html`: o app inteiro
- `site/firestore.rules`: regras de segurança do banco
- `backup/`: robô de backup semanal (vai num repositório separado e **privado**)

---

## 1. Criar o banco (Firebase)

1. Entre em **console.firebase.google.com** com sua conta Google.
2. Clique em **Criar projeto**. Dê o nome `placar-tenis` e desative o Google Analytics (não precisa).
3. No menu lateral, abra **Criação > Firestore Database** e clique em **Criar banco de dados**.
   - Local: **southamerica-east1 (São Paulo)**
   - Modo: **produção**
4. Abra a aba **Regras**, apague o que estiver lá, cole o conteúdo de `site/firestore.rules` e clique em **Publicar**.
5. Clique na engrenagem ⚙️ e depois em **Configurações do projeto**. Em "Seus apps", clique no ícone **</>** (Web), dê um apelido e clique em **Registrar app** (não marque o Hosting).
6. Vai aparecer um bloco `const firebaseConfig = { ... }`. Copie os valores para dentro do `index.html`, no trecho marcado como **COLE AQUI A CONFIGURAÇÃO DO SEU FIREBASE**.

> Essa configuração não é segredo: ela fica pública em qualquer site que usa Firebase. A proteção vem das regras + da senha do grupo.

## 2. Publicar o site (GitHub Pages)

> **Usando o Claude Code no PC?** Pule esta parte e peça para ele: *"crie o repositório público placar-tenis no meu GitHub, suba esta pasta e ative o Pages com GitHub Actions"*. O arquivo `.github/workflows/pages.yml` já publica a pasta `site/` sozinho a cada mudança. O passo a passo manual abaixo é só para quem não usa o Claude Code.

1. No GitHub, clique em **New repository**.
   - Nome: `placar-tenis`
   - Visibilidade: **Public** (o Pages grátis exige repositório público)
2. Clique em **Add file > Upload files** e envie **todos os arquivos da pasta `site/`**, menos o `firestore.rules`: `index.html` (já com a config colada), `manifest.json`, `sw.js`, `icon-192.png`, `icon-512.png`, `icon-maskable.png` e `apple-touch-icon.png`. Os ícones e o manifest fazem o app poder ser instalado no celular.
3. Vá em **Settings > Pages**. Em "Branch", escolha **main** e **/ (root)**, depois clique em **Save**.
4. Em 1 a 2 minutos o site fica no ar em `https://SEU-USUARIO.github.io/placar-tenis/`.

## 3. Primeiro uso

1. Abra o link e clique em **Criar grupo**. Defina nome, senha e um **PIN de ADM** (4 números).
   - Quem cria o grupo é o **ADM**: só ele muda nome/senha do grupo, pontuação, edita ou inativa jogadores e pode passar o ADM para outra pessoa (em **Mais > Administração**).
   - Para ser ADM em outro celular: **Mais > Sou o ADM** e digite o PIN.
   - Guarde bem a senha e o PIN: não dá para recuperar. Se o ADM mudar a senha, o link antigo para de funcionar e é preciso mandar o link novo.
2. O app abre o seu cadastro (nome, emoji, tempo de tênis e nível).
3. Em **Mais > Compartilhar link de convite**, mande o link no grupo do WhatsApp. Quem abrir entra direto e faz o próprio cadastro. Cada um só edita o próprio perfil.
4. Para virar "app": na tela inicial do site tem o botão **📲 Instalar o app**. No Android ele instala direto pelo Chrome. No iPhone ele mostra o passo a passo do Safari (Compartilhar > Adicionar à Tela de Início).
5. Para criar outro grupo (ex.: você + 1 amigo), toque em **Grupos > Criar grupo novo**.

## 4. Backup automático semanal

1. No Firebase, abra ⚙️ **Configurações do projeto > Contas de serviço** e clique em **Gerar nova chave privada**. Um arquivo `.json` será baixado.
   - ⚠️ Esse arquivo é secreto: dá acesso total ao banco. Não mande para ninguém nem coloque no repositório público.
2. No GitHub, crie outro repositório: `placar-tenis-backup`, **Private**.
3. Clique em **Add file > Create new file** e crie os 2 arquivos, digitando o caminho completo no nome:
   - `.github/workflows/backup.yml`: cole o conteúdo de `backup/.github/workflows/backup.yml`
   - `scripts/backup.mjs`: cole o conteúdo de `backup/scripts/backup.mjs`
4. Vá em **Settings > Secrets and variables > Actions** e clique em **New repository secret**.
   - Nome: `FIREBASE_SERVICE_ACCOUNT`
   - Valor: abra o `.json` baixado no passo 1, copie **todo** o conteúdo e cole aqui.
5. Para testar, abra a aba **Actions**, clique em **Backup semanal** e depois em **Run workflow**. Em ~1 minuto aparece a pasta `backups/` no repositório.
6. Depois disso, ele roda sozinho toda segunda de manhã. No app, **Mais > Backup** mostra a data do último backup automático.
7. Apague o `.json` do computador (ele já está guardado no secret).

## Como restaurar (se algo der errado)

1. No repositório `placar-tenis-backup`, abra `backups/latest.json` e baixe o arquivo (botão de download).
   - Se você tiver um backup manual (botão **Mais > Baixar backup**), ele também serve.
2. No app, toque em **Mais > Restaurar backup** e escolha o arquivo.
3. Se precisar trocar de banco: crie um projeto Firebase novo (parte 1), troque a config no `index.html`, crie o grupo com o **mesmo nome e senha** e restaure.

## Regras do app (resumo)

- **Pontos:** vitória = 3, derrota = 1, para cada jogador da dupla. Dá para mudar em **Mais**.
- **Desempate:** % de vitórias, depois saldo de games.
- **Placar:** por games (padrão) ou por sets.
- **Sorteio:** prioriza quem jogou menos no dia e evita repetir dupla.
- **Encerrar dia:** só quem jogou naquele dia pode encerrar. Depois disso, partidas, presença e isoladas ficam travadas, e a votação abre.
- **Votação:** fecha sozinha em 24h (ou antes, manualmente). Só vota quem jogou, e não vale votar em si mesmo. O resultado aparece quando a votação fecha.
- **Painel:** estatísticas de cada jogador (vitórias, adversários, parceiros, melhores colocações, votações), medalhas e gráfico de evolução.
- **Sorteio:** equilibrado (junta quem mais ganha com quem menos ganha) ou aleatório.
- **Confronto:** histórico entre dois jogadores.
- **Próximo jogo:** data, hora e local, com confirmação de presença.
- **Custos:** gastos divididos entre a galera, saldos e sugestão de acerto.
- **Resumo:** texto pronto do dia para mandar no WhatsApp.
- **Histórico:** em Mais, tudo o que foi criado, mudado ou apagado, e por quem.
- **Desfazer:** depois de apagar algo, aparece um botão "Desfazer" por alguns segundos.
