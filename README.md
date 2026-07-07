# Sono Fly

App de controle de qualidade de sono. Registra horário de dormir/acordar, qualidade da noite, calcula um score, dívida de sono e mostra o histórico dos últimos 7 dias. Feito em React + Capacitor.

## Como gerar o APK (sem precisar instalar Android Studio)

Este projeto já vem com um workflow do GitHub Actions (`.github/workflows/build-apk.yml`) que compila o APK automaticamente na nuvem.

1. Crie um repositório novo no seu GitHub (`theorylobby-boop`), por exemplo `sono-fly`.
2. Suba esta pasta pro repositório:
   ```bash
   cd sono-fly
   git init
   git add .
   git commit -m "Sono Fly - primeira versao"
   git branch -M main
   git remote add origin https://github.com/theorylobby-boop/sono-fly.git
   git push -u origin main
   ```
3. Va na aba **Actions** do repositorio no GitHub. O workflow "Build APK" vai rodar automaticamente.
4. Quando terminar (icone verde), clique no run e em **Artifacts**, baixe `sono-fly-apk` (e um .zip com o `app-debug.apk` dentro).
5. Transfira o `.apk` pro celular Android e instale (pode precisar habilitar "instalar de fontes desconhecidas").

Esse APK gerado e um **debug build** - otimo pra testar no seu aparelho. Pra publicar na Play Store depois, voce vai precisar gerar uma versao assinada (release) com sua propria keystore - se quiser, no futuro posso te ajudar a configurar isso tambem no workflow, do mesmo jeito que voce ja fez pro Habit Tracker Fly.

## Rodar localmente no navegador (pra testar rapido antes de gerar o APK)

```bash
npm install
npm run dev
```

## Estrutura

- `src/App.jsx` - toda a logica e UI do app
- `src/App.css` - estilo (tema noturno)
- `android/` - projeto nativo Android gerado pelo Capacitor
- `.github/workflows/build-apk.yml` - build automatico do APK

## Dados

O app salva tudo localmente no aparelho (`localStorage`), sem servidor - os registros de sono ficam so no celular do usuario.
