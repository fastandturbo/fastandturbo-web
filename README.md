# Fast and Turbo — web

Tienda y web de **FAST AND TURBO S.C.** (turbocompresores, Collado Villalba).

- Producción actual: https://www.fastandturbo.net/
- Repo: https://github.com/fastandturbo/fastandturbo-web

## Arrancar en local

```bash
npm install
# voz neural (edge-tts) — una vez
pipx install edge-tts || pip install --user edge-tts
# ffmpeg necesario para los MP4
npm run dev
```

Abre http://127.0.0.1:3860

## Ops IA (rama `cursor/ops-ia-648b`)

Panel interno: **http://127.0.0.1:3860/ops**

- Genera anuncios verticales MP4 (Instagram / TikTok / YouTube Shorts)
- Voz neural española suavizada (ritmo más lento + EQ) — gratis
- Opción **Mi grabación**: graba o sube tu voz y el vídeo la usa de verdad
- No se despliega a producción / Vercel hasta que lo digas

## Notas

Esta versión se reconstruyó en Cursor porque el código original estaba en un agente antiguo (deploy por `vercel deploy` sin Git). Incluye home, catálogo, fichas, ayuda y legal, con un seed de productos reales. El catálogo completo (~4000 refs) se puede ampliar después con Supabase.
