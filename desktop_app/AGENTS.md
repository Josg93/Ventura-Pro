# AGENTS.md
- **What to do in every prompt**
    Read de skills docs in the skills directory, and read constitution and tasks in the folder spec, they specify how to build our entire app. 
    Use the agentic workflow and subagents orquestation to delegate task to every subagent when it is neccesary. 
- **Stack:** Electron, Electron Forge, Node.js, `better-sqlite3`.
- **Entrypoints:**
  - Main process: `src/index.js`
  - Preload: `src/preload.js`
  - Renderer UI: `src/index.html`, `src/index.css`
- **Commands:**
  - Start app (dev): `npm start` (`electron-forge start`)
  - Package app: `npm run package`
  - Build distributables: `npm run make`
- **Key Quirks / Gotchas:**
  - Uses `better-sqlite3` for local database storage; native bindings require correct architecture / Electron rebuild via Electron Forge (`auto-unpack-natives` plugin enabled in `forge.config.js`).
  - Hardware acceleration disabled (`app.disableHardwareAcceleration()`) in `src/index.js` to fix Linux EGL/OpenGL ES ANGLE initialization errors.
  - No automated linter or test suite configured currently (`npm run lint` is a placeholder echo).

- **What NOT to do**
    - never push changes with out asking
    - never hardcode apis keys or keys, always copy it in the .env file
    - never use emojis in any text, UI, or documentation file whatsoever.
 
