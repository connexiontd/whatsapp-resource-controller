# WhatsApp Resource Controller 🔋

Extensión de Chrome para controlar y mitigar el consumo excesivo de recursos de WhatsApp Web.

![Chrome Extension](https://img.shields.io/badge/Chrome-Extension-green?logo=googlechrome)
![Manifest V3](https://img.shields.io/badge/Manifest-V3-blue)
![License](https://img.shields.io/badge/License-MIT-yellow)

## ✨ Funcionalidades

| Función | Descripción |
|---------|-------------|
| 🔋 **Hibernación** | Suspende tabs de WhatsApp inactivos (5 min) |
| 🎬 **Bloquear Animaciones** | Detiene GIFs, stickers animados y videos |
| 📷 **Lazy Loading** | Carga diferida de imágenes |
| 😴 **Auto-Sleep** | Modo bajo consumo tras 10 min de inactividad |
| 🌙 **Overlay Oscuro** | Indicador visual de modo ahorro |

## 🚀 Instalación

1. Clona o descarga este repositorio
2. Abre `chrome://extensions/` en Chrome
3. Activa **"Modo desarrollador"** (esquina superior derecha)
4. Click en **"Cargar descomprimida"**
5. Selecciona la carpeta del proyecto

## 📁 Estructura

```
whatsapp-resource-controller/
├── manifest.json           # Configuración Manifest V3
├── background/
│   └── service-worker.js   # Gestión de tabs e hibernación
├── content/
│   └── content.js          # Control de animaciones y sleep
├── popup/
│   ├── popup.html
│   ├── popup.css
│   └── popup.js
├── styles/
│   └── inject.css
└── icons/
    ├── icon-16.png
    ├── icon-48.png
    └── icon-128.png
```

## 🎛️ Uso

1. Abre [web.whatsapp.com](https://web.whatsapp.com)
2. Click en el icono de la extensión
3. Activa/desactiva las funciones según necesites

## ⚡ Verificar Ahorro de Recursos

1. Abre Task Manager de Chrome: `Shift + Esc`
2. Busca la tab de WhatsApp Web
3. Compara CPU/memoria con funciones activas vs inactivas

## 🛠️ Tecnologías

- Chrome Extensions Manifest V3
- Vanilla JavaScript
- CSS3

## 📄 Licencia

MIT License - Usa, modifica y distribuye libremente.
