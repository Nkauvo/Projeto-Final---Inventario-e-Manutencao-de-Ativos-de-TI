# PatrimônioFix TI

App para técnicos de TI registrarem e acompanharem equipamentos com defeito.
React + Vite + Tailwind + Supabase + Capacitor (Android).

## 1. Configurar o Supabase
1. Crie um projeto em https://supabase.com.
2. Abra **SQL Editor**, cole todo o conteúdo de `supabase/schema.sql` e execute (cria tabela, campos extras, RLS e bucket `ativos-ti` com políticas).
3. Em **Authentication → Providers → Email**, para testar rápido, desative "Confirm email" (ou confirme o e-mail após cadastrar).
4. Em **Project Settings → API**, copie a **Project URL** e a chave **anon public**. Nunca use a `service_role` no app.

## 2. Rodar localmente
```bash
npm install
cp .env.example .env     # preencha VITE_SUPABASE_URL e VITE_SUPABASE_ANON_KEY
npm run dev
```
No navegador, login, listagem, CRUD e GPS funcionam. Câmera e notificações nativas só funcionam no APK (o app avisa).

## 3. Gerar o APK pelo GitHub Actions
1. Suba o projeto para um repositório no GitHub (branch `main`).
2. Em **Settings → Secrets and variables → Actions**, crie os secrets `VITE_SUPABASE_URL` e `VITE_SUPABASE_ANON_KEY`.
3. Vá em **Actions → Build Android APK → Run workflow** (também roda a cada push na `main`).
4. Ao terminar, baixe o artefato **PatrimonioFixTI-apk** (contém `app-debug.apk`) e instale no Android (permita "fontes desconhecidas").
5. Na primeira abertura, aceite as permissões de câmera, localização e notificações.

## 4. Gerar o APK localmente (opcional)
Requer JDK 17 e Android SDK.
```bash
npm run cap:sync
cd android && ./gradlew assembleDebug
# APK: android/app/build/outputs/apk/debug/app-debug.apk
```

## Estrutura
`src/pages` telas · `src/components` componentes · `src/services` Supabase e recursos nativos · `src/contexts` auth e toasts · `supabase/schema.sql` banco/RLS/Storage · `scripts/patch-android.mjs` permissões Android.
<img width="719" height="1600" alt="1000141880" src="https://github.com/user-attachments/assets/40249f5a-4daa-447f-8492-0bacea88a436" />
<img width="719" height="1600" alt="1000141878" src="https://github.com/user-attachments/assets/62c2f0cd-e423-4955-8774-7d46de4faa62" />
<img width="719" height="1600" alt="1000141879" src="https://github.com/user-attachments/assets/26d8c4a8-3e57-42e7-a1b4-e0eabfd73746" />

