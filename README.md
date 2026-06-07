# JOTASPORT — loja + painel admin (Next.js + Supabase + Vercel)

Loja de camisas de time com painel de administração. Os produtos que você
cadastra no painel aparecem na loja automaticamente. Tudo fica salvo no Supabase.

- **Loja:**   `/`            (a vitrine que os clientes veem)
- **Painel:** `/admin`       (resumo, produtos, pedidos)

---

## O que você vai precisar (tudo grátis pra começar)
1. Uma conta no **Supabase** → https://supabase.com  (o banco de dados)
2. Uma conta no **Vercel** → https://vercel.com  (onde o site fica no ar)
3. **Node.js** instalado no seu PC → https://nodejs.org (versão LTS)
4. Uma conta no **GitHub** → https://github.com (pra ligar na Vercel)

---

## PARTE 1 — Criar o banco no Supabase
1. Entre no Supabase e clique em **New project**. Dê um nome (ex: jotasport) e
   crie uma senha do banco (guarde-a). Escolha a região mais perto (South America).
2. Espere o projeto criar (~2 min).
3. No menu lateral, vá em **SQL Editor → New query**.
4. Abra o arquivo `supabase-schema.sql` (está nesta pasta), **copie tudo**,
   cole no editor e clique em **RUN**. Isso cria as tabelas e já põe 6 produtos
   de exemplo.
5. No menu **Project Settings → API**, copie dois valores:
   - **Project URL**
   - **anon public** (a chave pública)

---

## PARTE 2 — Rodar no seu PC (testar antes de subir)
1. Abra a pasta `jotasport` no terminal.
2. Renomeie o arquivo `.env.local.example` para **`.env.local`** e cole dentro
   os dois valores que você copiou do Supabase:
   ```
   NEXT_PUBLIC_SUPABASE_URL=...sua project url...
   NEXT_PUBLIC_SUPABASE_ANON_KEY=...sua chave anon...
   ```
3. No terminal, instale e rode:
   ```
   npm install
   npm run dev
   ```
4. Abra no navegador:
   - Loja → http://localhost:3000
   - Painel → http://localhost:3000/admin
5. Teste: cadastre um produto no painel e veja ele aparecer na loja. Faça um
   pedido de teste na loja e veja ele em **Pedidos**.

---

## PARTE 3 — Colocar no ar (Vercel)
1. Suba a pasta `jotasport` pro seu **GitHub** (crie um repositório novo e
   envie os arquivos).
2. Entre na **Vercel** → **Add New → Project** → conecte seu GitHub →
   selecione o repositório `jotasport`.
3. Antes de clicar em Deploy, abra **Environment Variables** e adicione as
   mesmas duas chaves do `.env.local`:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
4. Clique em **Deploy**. Em ~1 min a Vercel te dá um link público
   (ex: `jotasport.vercel.app`). Esse é o link que você divulga.

---

## Próximos passos (quando crescer)
- **Logo e banner:** crie no Canva, suba a imagem (pode usar o Storage do
  Supabase ou um link) e cole a URL — na loja, no campo de imagem do produto;
  o logo do topo está no texto "JOTASPORT" em `app/page.js` e `app/admin/layout.js`.
- **Login no /admin:** hoje o painel está aberto (sem senha) pra você começar.
  Antes de divulgar pra valer, adicione o login do Supabase (Supabase Auth) e
  troque as políticas de escrita no SQL — há um aviso explicando isso no
  `supabase-schema.sql`.
- **Pagamento (Asaas):** o checkout já salva o pedido. Pra cobrar de verdade,
  crie uma rota de API no Next (`app/api/...`) que chama o Asaas com a chave
  guardada nas Environment Variables (NUNCA no front-end) e gera o link de PIX/cartão.

---

## Estrutura dos arquivos
```
jotasport/
├─ app/
│  ├─ page.js              → a LOJA (vitrine + carrinho + checkout)
│  ├─ layout.js            → base do site
│  ├─ globals.css          → todo o visual (cores no topo do arquivo)
│  └─ admin/
│     ├─ layout.js         → menu lateral do painel
│     ├─ page.js           → PAINEL (números, mais vistos, últimos pedidos)
│     ├─ produtos/page.js  → PRODUTOS (cadastrar / editar / excluir)
│     └─ pedidos/page.js   → PEDIDOS (lista de vendas)
├─ lib/supabaseClient.js   → conexão com o Supabase
├─ supabase-schema.sql     → cole no Supabase pra criar as tabelas
├─ .env.local.example      → modelo pra suas chaves
├─ package.json
└─ next.config.js
```

---

## PARTE 4 — Login do super admin (só você acessa o /admin)

Agora o painel é protegido: a loja (`/`) continua pública, mas o `/admin` só
abre pro seu usuário. Faça assim:

1. **Rode o SQL de segurança.** Abra `supabase-seguranca.sql`, troque
   `SEU-EMAIL@exemplo.com` (aparece 4 vezes) pelo e-mail que você vai usar, e
   rode no SQL Editor do Supabase (depois do schema principal).

2. **Ligue o login por e-mail e DESLIGUE cadastros públicos.**
   No Supabase: **Authentication → Providers → Email** (ative) e em
   **Authentication → Sign In / Providers** desative "Allow new users to sign up"
   (assim ninguém cria conta sozinho — só você existe).

3. **Crie o SEU usuário.** Em **Authentication → Users → Add user**, coloque o
   mesmo e-mail do passo 1 e uma senha. (Marque como confirmado.)

4. **Preencha o e-mail no projeto.** No `.env.local`, defina
   `NEXT_PUBLIC_SUPER_ADMIN_EMAIL` com esse mesmo e-mail. Na Vercel, adicione
   essa variável também (Environment Variables) e faça um redeploy.

5. **Teste.** Acesse `/admin` → ele manda pro `/login`. Entre com seu e-mail e
   senha. Qualquer outro e-mail recebe "Acesso negado".

Pronto: a vitrine divulga os produtos pra todo mundo, e o painel é só seu.
