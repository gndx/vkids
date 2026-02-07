## Developer plan — “Misiones de Lógica” (Next.js + TypeScript + Tailwind + Cloudflare)

Aquí va una propuesta de plataforma **100% usable sin leer ni escribir**, basada en **audio + iconos + animación**, pensada para **3 a 5 años** y compatible con tu stack (**Next.js + Tailwind + TS + Cloudflare**).

## Plataforma: **“Misiones de Lógica”**

Un sitio de retos cortos (2–5 min) donde el niño “programa” con **bloques-ícono** (arrastrar/soltar) y recibe instrucciones por **voz**. No hay texto para el niño; el texto existe solo en “modo adulto”.

### Principios de diseño (para 3–5)

* **Una acción por pantalla** (no menús complejos).
* **Iconografía consistente**: avanzar, girar, saltar, repetir, esperar, agarrar/soltar.
* **Audio siempre duplicado**: cualquier icono se puede “tocar” para escuchar qué hace.
* **Repetición y ritmo**: el juego enseña por repetición, no por explicación.
* **Error seguro**: el niño prueba, falla, se ríe, corrige (debug sin decir “debug”).
* **Accesibilidad real**: targets grandes, contraste alto, animaciones lentas.

---

## Interfaz (sin texto)

### Pantalla tipo reto

1. **Escenario animado** (arriba): el personaje y el objetivo.
2. **Bandeja de acciones** (abajo izquierda): 5–7 bloques ícono.
3. **Tu plan** (abajo centro): carril donde se ponen los bloques en orden.
4. **Botón grande ▶️** (abajo derecha): ejecutar.
5. **Botón 🎧**: repetir instrucción del reto.

### Controles de audio

* Al entrar: voz dice la misión + muestra animación “fantasma” de lo que se busca.
* Tap en cualquier bloque: voz dice “Avanza”, “Gira”, etc.
* Cuando se ejecuta: voz va narrando “uno… dos… gira…”
* Si falla: voz suave “Casi… prueba cambiar el orden” + pista visual (resaltar bloque problemático).

### Modo adulto (esquina oculta / long-press)

* Activar/desactivar voz
* Elegir idioma
* Dificultad
* Progreso
* Tiempo de sesión

---

# 3 retos (para 3–5) con entornos cercanos

## Reto 1: **“Camino al Osito”** (Secuencias)

**Contexto:** Habitación con juguetes. Un osito está en una alfombra, el personaje (un gatito) empieza en otra esquina.

**Objetivo:** “Lleva al gatito con el osito.”

**Mecánicas:**

* Bloques disponibles:

  * ⬆️ Avanzar (paso corto)
  * ↩️ Girar (izq/der con iconos)
  * ⏸️ Esperar (opcional para variar)
* Tablero tipo cuadrícula suave (como tapete).

**Qué enseña:** orden de instrucciones (secuencia).

**Diseño del reto:**

* 3 pasos al inicio (muy fácil).
* Luego 4–5 con 1 giro.
* Feedback: el gatito hace “miau” al llegar.

**Audio:**

* “Pon los bloques en orden. Luego toca el botón para ver al gatito caminar.”

---

## Reto 2: **“Semáforo de la Calle”** (Eventos: esperar / ejecutar)

**Contexto:** Cruce peatonal con semáforo (rojo/verde), carrito pasa, personaje es un niño con casco.

**Objetivo:** “Cruza cuando esté en verde.”

**Mecánicas:**

* Bloques disponibles:

  * 👀 Mirar (escuchar/observar semáforo)
  * ⏸️ Esperar
  * 🚶 Avanzar
* El semáforo cambia cada pocos segundos (animación lenta).
* Si cruza en rojo: aparece “¡uh-oh!” y vuelve al inicio sin castigo.

**Qué enseña:** **condición muy básica sin texto**, como “espera hasta que…”.

**Implementación sin “IF” explícito (para esta edad):**

* Bloque especial **“ESPERA A VERDE”** (icono semáforo).
  Internamente es una condición, pero para el niño es un bloque único.

**Audio:**

* “Primero espera el verde… cuando esté verde, camina.”

---

## Reto 3: **“Burbuja de Jabón”** (Repetición)

**Contexto:** Baño o patio con pompas de jabón. El personaje tiene un aro y necesita soplar **varias veces** para llenar el aire de burbujas y “hacer reír” a un perrito.

**Objetivo:** “Haz 3 burbujas.”

**Mecánicas:**

* Bloques:

  * 💨 Soplar (acción)
  * 🔁 Repetir (con selector visual, no números escritos)
* Selector de cantidad: 1–2–3 representado por **puntos** (• •• •••) o **dedos** (☝️✌️🤟).

**Qué enseña:** repetición / loops.

**Audio:**

* “Queremos tres burbujas. Puedes poner ‘soplar’ tres veces… o usar ‘repetir’.”

**Feedback:**

* Cada burbuja cuenta con sonido “pop”.
* Al llegar a 3: el perrito se ríe.

---

## (Bonus) Reto 4: **“Ordena la Merienda”** (Algoritmo como receta)

**Contexto:** Cocina: pan, queso, fruta.
**Objetivo:** “Haz un sándwich.”
Bloques: poner pan, poner queso, cerrar pan.
Enseña secuencia + causa-efecto.

---

# Sistema de progresión (sin números ni texto)

* “Mundos” por íconos: 🧸 Habitación, 🚦 Calle, 🫧 Burbuja.
* Progreso con stickers: ⭐️🌙🌈 (coleccionables).
* Cada mundo: 8–12 niveles; cada nivel enseña UNA cosa.

---

## Implementación técnica (Next.js + Tailwind + TS + Cloudflare)

### Arquitectura recomendada

* **UI**: componentes React con targets grandes.
* **Motor del reto**:

  * `LevelDefinition` (JSON/TS): escenario, objetivo, bloques permitidos, solución(s), hints.
  * `Runner`: interpreta la secuencia de bloques y anima el personaje.
* **Audio**:

  * Web Speech API (TTS) para narración *o* audios pregrabados (mejor para niños).
  * Recomendación: **audios pregrabados** para consistencia (tono, ritmo, emociones).
* **Persistencia**:

  * LocalStorage/IndexedDB para progreso offline.
* **Cloudflare**:

  * Deploy en Pages.
  * Opcional: Durable Objects/Workers si luego sincronizas progreso.

### Consideraciones clave

* Evita latencias: precarga assets (sprites/audio).
* Modo offline: cache con service worker (Next PWA o manual).
* iPad/Android tablets: soporte táctil primero.

---

## Entregable de diseño (lo que yo haría como blueprint)

1. **Mapa de navegación** (3 pantallas): Home → Mundo → Reto
2. **Kit de iconos** (acciones) + reglas visuales
3. **Modelo LevelDefinition** (TS)
4. **Runner** (máquina de estados simple)
5. **Sistema de audio** (cola + cancelación + repetición)

---

Si quieres que lo aterrice aún más, en el siguiente paso te puedo dejar:

* un **LevelDefinition en TypeScript** para esos 3 retos,
* el **esqueleto de componentes** (Scene, BlockTray, ProgramLane, Controls),
* y un **Runner** minimal (interpretación + animación por ticks) listo para Next.js.

---

## Fase 0 — Setup del proyecto y baseline técnico

**Deliverable:** repo listo, CI/CD y convenciones.

1. **Bootstrap**

* Next.js (App Router) + TypeScript + Tailwind
* ESLint/Prettier + convenciones de imports, path aliases

2. **Estrategia de assets**

* Estructura `/public/audio`, `/public/sprites`, `/public/icons`
* Carga de sprites/audio con precarga (lista de manifest)

3. **Deploy Cloudflare**

* Cloudflare Pages (build + env vars)
* Headers cache para assets estáticos (audio/sprites)

4. **Arquitectura base**

* `src/modules/{levels,runner,audio,ui,storage}`
* Tipos compartidos en `src/types`

---

## Fase 1 — Diseño del modelo del juego (LevelDefinition)

**Deliverable:** schema TS para niveles + 3 niveles “stub” (Camino/ Semáforo/ Burbujas).

1. **Tipos núcleo**

* `LevelDefinition`, `World`, `ActionBlock`, `Goal`, `Hints`
* Validación ligera (runtime) con `zod` (opcional pero recomendado)

2. **Catálogo de bloques**

* Acciones: `MOVE`, `TURN_LEFT`, `TURN_RIGHT`, `WAIT`, `BLOW`
* Bloques “amigables”: `WAIT_GREEN` (condición encapsulada)

3. **Objetivos y evaluación**

* Sistema de `Goal`: reach target / survive / create N items
* `Solution` (1..n) + tolerancias (p.ej. rutas alternativas)

4. **Contenido inicial**

* 3 `LevelDefinition` listos con assets referenciados
* Restricción de blocks permitidos por nivel

---

## Fase 2 — UI infantil (sin texto) + interacción táctil

**Deliverable:** pantalla “reto” funcional: bandeja, carril, play, replay audio.

1. **Layout “una acción por pantalla”**

* `SceneViewport` (arriba), `BlockTray`, `ProgramLane`, `BigControls`
* Targets grandes, spacing generoso, safe areas (iPad)

2. **Drag & drop / tap-to-add**

* Interacción táctil: tap bloque → se agrega al carril
* Reordenar (drag) + eliminar (arrastrar fuera / botón “trash” oculto)

3. **Estados UI**

* Idle / Editing / Running / Success / Fail
* Bloqueo de inputs mientras corre el runner

4. **Microanimaciones**

* Feedback visual al soltar, highlight del bloque actual, “ghost preview” al iniciar

---

## Fase 3 — Runner (intérprete) + animación determinista

**Deliverable:** motor que ejecuta la secuencia de bloques y anima al personaje.

1. **Máquina de estados**

* `RunnerState`: `READY | RUNNING | PAUSED | DONE | ERROR`
* Tick loop por `requestAnimationFrame` (o step-based con timeouts)

2. **Simulación del mundo**

* Grid suave (tile-based) para Reto 1 y 2
* Entidades: `Player`, `Target`, `Obstacle`, `TrafficLight`, `Bubbles`

3. **Ejecución de bloques**

* Interpreter que recorre `Program[]` y emite eventos `onStepStart/End`
* `WAIT_GREEN` = espera hasta evento (semáforo) antes de seguir

4. **Evaluación y pistas**

* Detección de éxito/fallo + “pista visual” (resaltar bloque problemático)
* Reset suave sin castigo (volver al inicio, conservar programa)

---

## Fase 4 — Sistema de audio (cola, repetición, consistencia)

**Deliverable:** narración completa por nivel + “tap para escuchar” por bloque.

1. **Audio engine**

* Cola de reproducción (enqueue/cancel/interrupt)
* Priorización: instrucciones > bloque tocado > narración de ejecución

2. **Mapa de audios**

* `audioMap[actionId]` + `audioMap[levelIntro]` + `audioMap[feedback]`
* Fallback opcional a TTS si falta un asset (modo dev)

3. **Eventos integrados al Runner**

* En cada step: “uno… dos… gira…”
* En fail: “Casi… prueba cambiar el orden” + highlight

4. **Controles infantiles**

* Botón 🎧 “repetir misión”
* Tap en bloque: reproduce su audio (sin texto)

---

## Fase 5 — Progreso offline + Modo adulto oculto

**Deliverable:** mundos, niveles desbloqueables, ajustes básicos, todo offline-first.

1. **Persistencia local**

* `IndexedDB` (ideal) o `localStorage` (MVP) para progreso y settings
* Modelo: `ProgressState` (worlds, stickers, lastLevel)

2. **Progresión sin números**

* Desbloqueo por stickers (⭐️🌙🌈) y mundos por icono (🧸🚦🫧)
* Home → Mundo → Nivel (solo iconos)

3. **Modo adulto (long-press esquina)**

* Toggle voz, idioma, dificultad, tiempo de sesión
* Pantalla con texto solo adulto (separada del flujo del niño)

4. **Sesiones**

* Timer opcional + “pausa” amigable
* No usar métricas intrusivas en MVP

---

## Fase 6 — Performance, accesibilidad real y hardening para tablets

**Deliverable:** build optimizado para iPad/Android, carga rápida y estable.

1. **Precarga inteligente**

* Preload de sprites/audio del mundo actual
* Lazy-load de mundos no usados

2. **PWA / offline**

* Service worker + cache de assets esenciales
* Fallback offline (sin red no afecta)

3. **Accesibilidad**

* Contraste alto, reduce motion, targets ≥ 44px
* Audio siempre disponible + haptics opcional (si aplica)

4. **QA táctil**

* Pruebas en iPad Safari + Android Chrome
* Manejo de gestos, scroll bloqueado dentro del canvas

---

## Fase 7 — Telemetría mínima (solo modo adulto) + roadmap de escalado

**Deliverable:** visibilidad para mejorar niveles sin invadir privacidad.

1. **Eventos locales**

* Intentos por nivel, bloque más usado, punto de fallo frecuente
* Guardado local y export manual (adulto)

2. **Sync opcional (Cloudflare Workers)**

* Si luego quieres cuentas: endpoint simple + anon ID
* Durable Objects solo si requieres consistencia por usuario

3. **Herramienta interna de niveles**

* Validador de LevelDefinition + preview en dev
* “Playground” para diseñar niveles sin redeploy

4. **Contenido**

* 8–12 niveles por mundo con “una idea por nivel”
* Introducción gradual de `TURN`, `WAIT_GREEN`, `REPEAT`

---

### Nota práctica de implementación (para que el plan sea ejecutable)

* Empieza con **Reto 1** (secuencia) porque define grid + movimiento + UI base.
* Luego **Reto 3** (repeat) porque prueba el sistema de “bloque compuesto”.
* Cierra con **Reto 2** (wait_green) porque introduce eventos/condición encapsulada.

Si quieres, en el siguiente mensaje te dejo **la estructura exacta de carpetas**, los **tipos TS** (`LevelDefinition`, `ActionBlock`, `RunnerEvent`) y un **primer LevelDefinition** completo para “Camino al Osito”, listo para pegar en el proyecto.
