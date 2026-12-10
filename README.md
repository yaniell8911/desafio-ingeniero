# Desafío del Ingeniero

Aplicación web interactiva que convierte la experiencia y las habilidades de ingeniería de software en un duelo de cartas. El jugador resuelve problemas técnicos, administra sus HP y puede consultar las reglas y el CV.

## Partes de la aplicación

- `src/app/page.tsx`: pantalla inicial y tablero del duelo. Gestiona turnos, temporizador, ataques, contraataques, curación y la vista previa de cada carta.
- `src/app/ayuda/page.tsx`: manual con las reglas, el CV y la colección completa de cartas.
- `src/components/Card.tsx`: componente visual reutilizable para mostrar una carta.
- `src/data/duelData.ts`: tipos y datos de los problemas y cartas del juego.
- `src/lib/readingTime.ts`: calcula cuánto tiempo se muestra cada mensaje según su longitud.
- `src/app/globals.css`: estilos globales, tamaños adaptables de las cartas y ocultación del indicador flotante de desarrollo de Next.js.
- `src/app/layout.tsx`: estructura HTML compartida, idioma, fuentes y metadatos de la página.
- `src/app/icon.svg`: favicon con una base de datos y una lupa, inspirado en las cartas SQL.
- `src/__tests__/Duelo.test.tsx`: pruebas de los ataques, turnos, cartas especiales y vista previa.
- `AGENTS.md`: instrucciones para agentes de código sobre la versión de Next.js usada por el proyecto.
- `package.json`: dependencias y comandos disponibles para desarrollo, pruebas y producción.
- `next.config.ts`: opciones de compilación y ejecución de Next.js.
- `jest.config.js` y `jest.setup.js`: configuración del entorno de pruebas.
- `.gitignore`: excluye dependencias, cachés, archivos de entorno y salidas generadas.

## Requisitos

Node.js y npm. Instala las dependencias con:

```bash
npm ci
```

## Comandos

```bash
npm run dev       # Inicia el servidor local
npm run lint      # Revisa el código
npm test          # Ejecuta las pruebas
npm run build     # Genera la versión de producción
npm start         # Sirve la versión compilada
```

La aplicación usa Next.js, React, Tailwind CSS y Framer Motion.
