# Session Memory - Ventura Pro (Veterinary Desktop Application)

## Resumen del Progreso Actual
En esta sesión se configuró el repositorio, se establecieron las directrices en `AGENTS.md`, se leyeron las especificaciones y la constitución del proyecto, y se desarrolló con éxito la **Task 1** (Interfaz de la página principal y módulo de fincas con datos placeholder).

---

## 1. Stack Tecnológico & Arquitectura
- **Framework:** Electron & Electron Forge (`@electron-forge/cli`).
- **Entorno:** Node.js.
- **Base de Datos (Planeada):** `better-sqlite3` (para almacenamiento local en disco sin dependencia de internet).
- **Procesos:** 
  - Proceso principal: `src/index.js`
  - Preload: `src/preload.js`
  - Renderizado UI: `src/index.html`, `src/index.css`

---

## 2. Paleta Monocromática (Definida en la Constitución)
Se ha aplicado estrictamente la paleta de colores oficial en la interfaz:
- `#019C02`: Acentos, botones principales, indicadores de estado y elementos destacados de la marca **Ventura Pro**.
- `#166916`: Bordes principales, elementos activos secundarios.
- `#163616`: Fondo de la barra lateral (sidebar) y header superior.
- `#1F331F`: Fondo de las tarjetas (`cards`) de fincas y contenedores secundarios.
- `#212921`: Fondo general de la aplicación (`body`).

---

## 3. Implementación de la Task 1 (Pantalla Principal)
- **Barra Lateral (Sidebar):** Ocupa 1/4 de la pantalla a la izquierda, con la identidad de **Ventura Pro** y opciones de navegación (*Fincas*, *Ganado*, *Evolución y Pesos*, *Vacunación*, *Usuarios*, *Configuración*).
- **Header Superior:** Título del panel general ("Panel General de Fincas"), botón de acción "+ Registrar Finca" y perfil de usuario veterinario.
- **Grid de Fincas (Cards en cascada):** Tarjetas interactivas con datos placeholder que muestran métricas clave:
  - Nombre de la finca y ubicación.
  - Cantidad de reses.
  - Peso promedio y crecimiento diario de peso.
  - Porcentaje de natalidad.
  - Edad promedio.
  - Porcentaje de vacunación.

---

## 4. Comandos Clave del Proyecto
- **Desarrollo:** `npm start` (`electron-forge start`)
- **Empaquetado:** `npm run package` (`electron-forge package`)
- **Construcción de Instaladores:** `npm run make` (`electron-forge make`)

---

## 5. Próximos Pasos (Para Sesiones Futuras)
1. Implementar la conexión con la base de datos local SQLite (`better-sqlite3`) para reemplazar los datos placeholder por registros dinámicos reales.
2. Desarrollar las vistas de detalle de cada finca y la gestión individual de ganado (evolución de pesos, edades, traslados de finca).
3. Añadir formularios funcionales para el registro y edición de nuevas fincas y animales.
