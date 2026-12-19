# Ventura PRO

Ventura PRO es una aplicación de escritorio profesional construida con **Electron**, **Node.js** y **better-sqlite3** para la gestión integral de ganado y fincas ganaderas. Está diseñada específicamente para veterinarios, dueños de fincas y operarios que necesitan un monitoreo detallado y en tiempo real del inventario, evolución de pesos, trazabilidad y estadísticas productivas de los animales.

---

## Stack Tecnologico

- **Runtime & Desktop Framework:** Electron, Node.js
- **Packaging & Build Tool:** Electron Forge (`auto-unpack-natives` plugin habilitado)
- **Base de Datos Local:** `better-sqlite3` (con soporte para claves foráneas y cascada)
- **Interfaz de Usuario:** HTML5, CSS3 con paleta monocromática temática y soporte para Modo Oscuro y Modo Claro predeterminados.

---

## Estructura del Proyecto

- `desktop_app/src/index.js`: Proceso principal de Electron (configuracion de IPC handlers y ciclo de vida).
- `desktop_app/src/preload.js`: Script de precarga con contextBridge seguro para la API expuesta al renderer.
- `desktop_app/src/index.html`: Interfaz de usuario de la aplicacion (vistas de fincas, inventario de ganado y modales de registro).
- `desktop_app/src/index.css`: Sistema de diseño basado en la constitucion de color y temas (Modo Oscuro / Modo Claro).
- `desktop_app/src/database.js`: Capa de acceso a datos con SQLite para fincas, animales y registros de pesaje histórico.
- `desktop_app/spec/`: Constitucion, mision y especificaciones tecnicas del proyecto.

---

## Requisitos Previos

- Node.js (versión 18 o superior recomendada)
- npm

---

## Comandos de Ejecucion y Desarrollo

### 1. Instalar dependencias
```bash
cd desktop_app
npm install
```

### 2. Iniciar la aplicacion en modo desarrollo
```bash
npm start
```
*(Esto ejecutará `electron-forge start` compilando y abriendo la aplicación de escritorio).*

### 3. Generar paquete para distribucion
```bash
npm run package
```

### 4. Crear instaladores y ejecutables finales (Build)
```bash
npm run make
```

---

## Guia de Estilo y Diseno

La interfaz implementa una paleta monocromática inspirada en la misión veterinaria del proyecto, distribuyendo los colores bajo la regla de proporción áurea:
- **Modo Oscuro (Predeterminado)**: Tonos verdes profundos y oscuros optimizados para trabajo clínico y de campo nocturno.
- **Modo Claro**: Tonos naturales suaves y legibles para ambientes diurnos.
- Soporte para tarjetas de animales desplegables con visualización en cascada, historial de pesajes y estadísticas de evolución (ganancia total, ganancia promedio y ganancia diaria).
