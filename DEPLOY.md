# Guía rápida para publicar LinkDrop (0 € de servidor)

Todo el proyecto ya está compilado y listo. Solo te quedan estos pasos en tu navegador:

## 1. Subir el proyecto a GitHub (Portfolio)
1. Crea una cuenta o entra en [github.com](https://github.com) y pulsa **New repository** (llámalo `linkdrop`).
2. Como no tienes `git` instalado en consola, puedes pulsar **"uploading an existing file"** en GitHub y arrastrar las carpetas `public/`, `server/`, `electron/`, `web/`, y los archivos `package.json`, `README.md`, `LICENSE` y `.gitignore`.
   - **No subas** `node_modules/`, `bin/`, `downloads/` ni `dist/` (son carpetas pesadas generadas).

## 2. Publicar la web gratis con tu dominio (0 €/mes)
1. Crea una cuenta gratis en [dash.cloudflare.com](https://dash.cloudflare.com) → **Workers & Pages** → **Create** → **Pages** → **Connect to Git** (elige tu repositorio `linkdrop`).
2. En **Build output directory**, pon: `web` (deja el *Build command* vacío).
3. Pulsa **Save and Deploy**. En 30 segundos tendrás tu web online.
4. En la pestaña **Custom domains**, conecta tu dominio gratis.

## 3. Subir tu programa `.exe` para monetizar o recibir propinas
Tu instalador de Windows ya está compilado aquí:
`C:\Users\Fernando\.gemini\antigravity\scratch\linkdrop\dist\LinkDrop Setup 1.0.0.exe`

1. Créate una cuenta gratis en [gumroad.com](https://gumroad.com) o [ko-fi.com](https://ko-fi.com).
2. Crea un producto nuevo, sube el archivo `LinkDrop Setup 1.0.0.exe` y ponle precio (por ejemplo, gratis con opción *"Pay what you want"* o un precio fijo).
3. Copia el enlace de tu producto en Gumroad/Ko-fi y pégalo en el botón `Get Desktop App` / `Support Project` dentro de `web/index.html`.
