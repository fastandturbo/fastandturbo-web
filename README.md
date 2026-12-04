# Fast and Turbo — web

Tienda y web de **FAST AND TURBO S.C.** (turbocompresores, Collado Villalba).

- Producción actual: https://www.fastandturbo.net/
- Repo: https://github.com/fastandturbo/fastandturbo-web

## Arrancar en local

```bash
npm install
npm run dev
```

Abre http://127.0.0.1:3860

## Notas

Esta versión se reconstruyó en Cursor porque el código original estaba en un agente antiguo (deploy por `vercel deploy` sin Git). Incluye home, catálogo, fichas, ayuda y legal, con un seed de productos reales. El catálogo completo (~4000 refs) se puede ampliar después con Supabase.
