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

## Ops IA (rama `cursor/ops-ia-648b`) — modo prueba

Panel interno: **http://127.0.0.1:3860/ops**

- **Director**: reparte trabajo a Stock, Contenido, SEO, Comercial, Asesor y Analista
- **Informes** diario y semanal en el propio panel (sin email todavía)
- Anuncios verticales MP4 (Instagram / TikTok / YouTube Shorts)
- Voz neural suave o **Mi grabación**
- Stock usa catálogo local; **Supabase solo lectura = fase siguiente**
- No se despliega a producción / `main` / Vercel hasta que lo apruebes

## Notas

Esta versión se reconstruyó en Cursor porque el código original estaba en un agente antiguo (deploy por `vercel deploy` sin Git). Incluye home, catálogo, fichas, ayuda y legal, con un seed de productos reales. El catálogo completo (~4000 refs) se puede ampliar después con Supabase.
