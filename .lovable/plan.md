## Plan: landing con motion de nivel Manus

### 1. Hero más visual e interactivo
- Reordenar el primer pantallazo alrededor de una composición central, más limpia y cercana a Manus, sin copiar su diseño ni cambiar la identidad oscura/neón de RAGify.
- Sustituir el bloque puramente textual por una escena animada de conocimiento: documentos → motor RAG → respuestas API/MCP, con estados y actividad visibles.
- Mantener los CTA, precios, demo real y flujos de registro/pago existentes.

### 2. GSAP para narrativa al hacer scroll
- Entrada escalonada del hero y aparición progresiva de secciones, tarjetas, estadísticas y pasos.
- Una escena de scroll para explicar visualmente el recorrido documento → chunks → respuesta con citas.
- Navbar con progreso de lectura y transiciones suaves entre estados.

### 3. Anime.js para detalle y respuesta inmediata
- Microinteracciones en botones, tarjetas MCP, selector de precios y elementos de la escena principal.
- Animaciones de nodos, pulsos y contadores, con movimiento contenido para que la página siga siendo legible y rápida.

### Detalles técnicos
- Añadir `gsap` y `animejs`; encapsular la lógica en hooks/componentes de animación y limpiar listeners al desmontar.
- Respetar `prefers-reduced-motion`, móvil y navegación por teclado; no animar continuamente elementos fuera de pantalla.
- Conservar tokens de color, tipografía Lora y textos en español.
- Verificar compilación, consola, interacción y vistas de escritorio/móvil con Playwright.
