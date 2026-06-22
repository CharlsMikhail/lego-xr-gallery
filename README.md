# LEGO XR Gallery

Galería de mecanismos LEGO en 3D con soporte WebXR para Meta Quest.

## Setup rápido

```bash
npm install
npm run dev
```

Abrí `http://TU_IP:3000` en el browser.

---

## Si el Meta Quest muestra pantalla negra

El Quest Browser **requiere HTTPS** para cargar módulos JavaScript modernos y para WebXR.
Desde una red local (WiFi) necesitás servir con HTTPS.

### Opción A — ngrok (más fácil, recomendado)

1. Instalá ngrok: https://ngrok.com/download
2. Con el servidor corriendo (`npm run dev`), en otra terminal:
   ```bash
   ngrok http 3000
   ```
3. Ngrok te da una URL tipo `https://abc123.ngrok-free.app`
4. Abrí esa URL en el Quest Browser — HTTPS garantizado, sin configurar nada

### Opción B — HTTPS local con mkcert

```bash
# Instalar mkcert
npm install -g mkcert

# Generar CA local y certificado
mkcert create-ca
mkcert create-cert --domains localhost --domains TU_IP_LOCAL

# En vite.config.js, cambiar https: false por:
# https: { key: './cert.key', cert: './cert.crt' }
```

Luego en el Quest: Ajustes → Privacidad → Permitir contenido no seguro (solo para dev).

### Opción C — Tunnel con VS Code

Si usás VS Code, instalá la extensión "Live Share" o usá el Port Forwarding integrado
(Panel inferior → Ports → Forward Port 3000 → copiar la URL HTTPS generada).

---

## Agregar modelos

1. Copiá tu `.glb` a `public/models/tu-modelo.glb`
2. Editá `src/models/index.js` y agregá una entrada:

```js
{
  id: 'mi-modelo',
  file: 'tu-modelo.glb',
  name: 'Nombre visible',
  description: 'Descripción corta',
  thumbnail: '⚙️',
  scale: 1,
  position: [0, 0, 0],
  autoRotate: false,
  animations: [],   // dejar vacío para usar todas las del GLB
}
```

---

## Controles

- **▶ Iniciar / ⏸ Pausar** — reproduce/pausa todas las animaciones del modelo a la vez
- **🎯** — centra la cámara en el modelo
- **🔮 Vista 360°** — modo inmersivo con control por mouse/touch
- **🥽 Modo VR** — solo aparece si el browser soporta WebXR
