<div align="center">

# ⚽ FOOTBALL ELITE

**⏸️ Pausa temporal del desarrollo**

Por un tiempo no habrá nuevas actualizaciones. Football Elite seguirá disponible para jugar en la versión **2.3 — Career Plus (fase 1)**. ¡Gracias por jugar y apoyar el proyecto!

**Juego de fútbol 2D en el navegador con 400 clubes, torneos de hasta 32 equipos y un Modo Carrera de 10 temporadas.**

[![HTML5](https://img.shields.io/badge/HTML5-Canvas-E34F26?style=for-the-badge&logo=html5&logoColor=white)](#)
[![CSS3](https://img.shields.io/badge/CSS3-Estilos-1572B6?style=for-the-badge&logo=css3&logoColor=white)](#)
[![JavaScript](https://img.shields.io/badge/JavaScript-Vanilla-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black)](#)
[![WebAudio](https://img.shields.io/badge/Audio-WebAudio%20%2B%20Chants-00C853?style=for-the-badge)](#)
[![GitHub Pages](https://img.shields.io/badge/Deploy-GitHub%20Pages-222222?style=for-the-badge&logo=githubpages&logoColor=white)](#despliegue-en-github-pages)

*Cero dependencias. Cero compilación. Abre y juega directo desde el navegador.*

</div>

---

## ✨ Características principales

| Característica | Detalle |
| :--- | :--- |
| 🏟️ **400 Clubes** | Equipos de múltiples ligas del mundo con colores, equipaciones y valoraciones propias; **104 con escudo real**. |
| 🎮 **4 Modos de Juego** | Partido rápido, Entrenamiento, Torneo eliminatorio y Modo Carrera completo. |
| 🧠 **IA y Tácticas** | 4 niveles de dificultad (*Fácil, Normal, Difícil, Experto*), 6 formaciones y 3 tácticas ajustables en vivo. |
| 🔊 **Audio Inmersivo** | Música y efectos sintetizados con **WebAudio** + cánticos de hinchada en el estadio. |
| 🎥 **Experiencia de Partido** | Repetición de goles, confeti y partículas, tanda de penales interactiva y sustituciones en pausa. |
| 💾 **Guardado Local** | Progreso guardado en el navegador con opción de **exportar e importar respaldos en `.json`**. |

---

## 🕹️ Modos de juego

### ⚡ Partido rápido
Elige entre los **400 clubes** disponibles, ajusta duración, formación y táctica, y salta directo a la cancha.

### 🎯 Entrenamiento
Practica situaciones clave con tu último club seleccionado (o el Real Madrid por defecto):
- **Tiros a puerta**
- **Penales**
- **Tiros libres**

### 🏆 Torneo
Eliminatoria directa de **4, 8, 16 o 32 equipos** con llave visual y soporte para guardar y continuar el torneo en cualquier momento. Incluye presets de **Copa Europea**, **Copa Libertadores** y **Central American Cup**.

### 📈 Modo Carrera
Construye una dinastía a lo largo de **10 temporadas**:
- Ligas de **10 a 20 clubes** a ida y vuelta (**18 a 38 jornadas**).
- **1.ª y 2.ª división en 7 ligas**, copa nacional y copas internacionales con fase de grupos de 4.
- **6 ligas de Centroamérica** (Guatemala, Honduras, El Salvador, Nicaragua, Costa Rica y Panamá) y la **Central American Cup**, con los **escudos reales** de sus 68 clubes.
- Plantillas persistentes, mercado de fichajes y evolución de jugadores.
- Nombres adaptados a la región de cada club, sin nombres repetidos entre plantillas.
- **3 ranuras de guardado** + exportación e importación de respaldos `.json`.

---

## ⚙️ Personalización en partido

- **Formaciones:** `2-2-2`, `3-2-1`, `2-3-1`, `3-1-2`, `1-3-2`, `2-1-3`
- **Tácticas:** Defensivo · Equilibrado · Ofensivo
- **Duración:** 1 a 5 minutos
- **Velocidad de juego:** Lenta · Normal · Rápida
- **Teclado:** Teclas reasignables desde **Configuración**.

### Mando

Con la pestaña del juego activa, pulsa un botón para activar el mando. El borde amarillo indica la selección. Se usa la distribución estándar de la Gamepad API.

| Acción | Xbox | PlayStation |
|---|---|---|
| Moverse o navegar | Stick izquierdo o cruceta | Stick izquierdo o cruceta |
| Confirmar, pasar o saltar la repetición | A | ✕ |
| Volver o disparar | B | ○ |
| Pase largo | X | □ |
| Cambiar de jugador o de lado al elegir clubes | Y | △ |
| Barrida / regate | LB / RB | L1 / R1 |
| Cambiar táctica / correr | LT / RT | L2 / R2 |
| Comenzar, pausar o continuar | Menú | Options |

En la selección de clubes, los botones superiores cambian de liga. En Configuración, arriba y abajo recorren los ajustes e izquierda y derecha cambian el valor. La escritura de nombres y las ventanas de archivos del sistema pueden requerir teclado o ratón.

---

## 📁 Estructura del proyecto

```text
FootballElite/
├── index.html          # Interfaz principal y pantallas del juego
├── styles.css          # Estilos, animaciones y diseño responsivo
├── data/
│   └── clubs.js        # Base de datos de los 400 clubes y utilidades
├── assets/
│   └── crests/         # Escudos reales de 104 clubes (.webp): 68 de Centroamérica y 36 de ligas de 2 y 4 equipos
├── engine/
│   └── match.js        # Motor de partido 2D en HTML5 Canvas, física e IA
├── modes/
│   ├── tournament.js   # Lógica de torneos eliminatorios
│   └── career.js       # Lógica de Modo Carrera, ligas, copas y mercado
├── ui/
│   └── app.js          # Navegación, controles y gestión de pantallas
├── audio/
│   ├── synth.js        # Sintetizador WebAudio y control de cánticos
│   └── chants/         # Cánticos de estadio (.mp3)
└── .nojekyll           # Despliegue directo en GitHub Pages
```

---

## 🚀 Cómo ejecutarlo localmente

Al ser un proyecto estático puro, puedes servirlo con cualquier servidor local (por ejemplo, Python o VS Code Live Server):

```bash
# Con Python 3
python -m http.server 8080
```

Luego abre `http://localhost:8080` en tu navegador.

---

## 🌐 Despliegue en GitHub Pages

1. Sube este repositorio a GitHub en la rama `main`.
2. Ve a **Settings → Pages** en tu repositorio.
3. En **Source**, selecciona **Deploy from a branch**.
4. Elige la rama `main` y la carpeta `/ (root)` y guarda.

---

<div align="center">

**Creado por `Manu_Corporation`**  
⚽ *¡Nos vemos en la cancha!*

</div>
