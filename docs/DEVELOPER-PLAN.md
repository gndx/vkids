## Fase 1 — Definir el MVP y reglas del juego

* Especificar **acciones/bloques** del MVP (p.ej. Avanzar, Girar Izq/Der, Esperar, Repetir, Espera-a-Verde).
* Definir **reglas de ejecución** (límite de bloques, paso a paso, reset, validación éxito/fallo).
* Diseñar **estructura de niveles** (LevelDefinition) y cómo se miden “éxito” y “pista”.
* Crear **guía UI/UX infantil** (targets, animaciones, no-texto, flujos).

## Fase 2 — Modelo de datos de niveles + catálogo inicial

* Implementar `LevelDefinition` en TypeScript (escena, bloques permitidos, objetivo, hints, audio).
* Crear catálogo de **3 retos base** (Osito, Semáforo, Burbujas) con 3–5 variantes cada uno.
* Definir sistema de **progresión local** (qué se guarda: mundo, nivel, stickers).
* Generar assets mínimos (sprites simples, fondos, iconos de bloques en SVG/PNG).

## Fase 3 — Motor de ejecución (Runner)

* Construir “Runner” (máquina de estados): idle → running → success/fail → reset.
* Implementar intérprete de bloques (secuencia + repetir + esperar/espera-a-verde).
* Integrar animación básica (grid/tile o posiciones predefinidas) + colisiones simples.
* Agregar modo “paso a paso” (ejecutar 1 bloque) para depuración visual.

## Fase 4 — UI del reto (sin texto)

* Construir pantalla de reto: **Escena**, **Bandeja de bloques**, **Carril del plan**, **Botón ▶️**, **Repetir audio**.
* Implementar drag & drop táctil (mobile-first) + reordenar + borrar bloque (gesto simple).
* Feedback infantil: resaltado del bloque activo, vibración ligera (si aplica), celebraciones.
* Bloquear errores comunes: límite de bloques, prevención de soltar fuera, auto-snap.

## Fase 5 — Audio (core del producto)

* Implementar sistema de audio por eventos (intro, tap bloque, running, fail, success).
* Añadir “cola” de audio + cancelación + replay (para evitar solapes).
* Integrar audios pregrabados (recomendado) con fallback a TTS si falta un clip.
* Accesibilidad: control de volumen, mute, repetición siempre visible.

## Fase 6 — Validación de niveles + pistas

* Implementar validador por nivel (objetivo alcanzado, pasos máximos, reglas especiales).
* Sistema de pistas no-texto: resaltar bloque sugerido, ghost animation, “prueba cambiar el orden”.
* Instrumentar telemetría local (intentos por nivel, bloque más usado, tiempo).
* Ajustar dificultad: reducir opciones de bloques al inicio, progresión gradual.

## Fase 7 — Home / Mundos / Progreso

* Home con selección de mundos por iconos (🧸 🚦 🫧) y entrada con 1 tap.
* Selector de nivel tipo “pegatinas” (sin números) con bloqueo suave.
* Guardado de progreso en LocalStorage/IndexedDB + botón “reiniciar” (modo adulto).
* “Modo adulto” oculto (long-press) para idioma, audio, reset, diagnóstico.

## Fase 8 — Calidad, performance y despliegue Cloudflare

* Optimizar assets (preload de audio, lazy de escenas, cache de iconos).
* Añadir pruebas mínimas (runner, validación de niveles, regresión de UI).
* Configurar Cloudflare Pages (build, env vars si aplica) + headers de cache.
* Checklist de dispositivos: iPad/Android tablets + Chrome/Safari + modo offline básico.

Si quieres, en el siguiente mensaje te dejo un **backlog en formato issues (GitHub/Jira)** con nombres de tareas y criterios de aceptación para cada fase.
