# Mobility Performance Trainer

Aplicación web para realizar sesiones de movilidad, guardar el progreso y consultar el historial en el dispositivo. No necesita cuenta ni servidor.

## Desarrollo

Requiere Node.js 20+ o 22.12+ y npm.

```bash
npm ci
npm run dev
npm test
npm run build
```

Con Node 25 o superior, ejecuta las pruebas con `NODE_OPTIONS=--no-experimental-webstorage npm test`.

## Sesiones e historial

La **Sesión 1** contiene las cinco rutinas existentes: activación general, movilidad torácica y escapular, cadera, lumbar y cadena posterior. Las definiciones se encuentran en `src/data/sessions.ts` y las rutinas en `src/data/mobilityRoutines.ts`.

Las pestañas Inicio, Semana, Entrenar, Ejercicios e Historial permiten consultar el resumen, elegir una sesión cualquier día, revisar sus rutinas y buscar ejercicios por nombre, zona o material. Cada ficha indica las sesiones que incluyen el ejercicio.

Todas las sesiones incluyen las rutinas de activación general y movilidad torácica y escapular. Las **Sesiones 2, 3 y 4 son ejemplos provisionales**, no programas de entrenamiento definidos: la Sesión 2 añade **Fuerza y estabilidad de cadera**, la Sesión 3 añade **Movilidad de cadera en posiciones profundas** en lugar de las antiguas rutinas de cadera, lumbar y cadena posterior, y la Sesión 4 añade **Fuerza y control de cadera con banda**. Se pueden ejecutar y guardar, y sus registros se identifican como provisionales. El resumen semanal cuenta las sesiones guardadas, incluidas las parciales; no presupone que se hayan completado todas sus rutinas.

Empieza una sesión y, dentro de ella, inicia las rutinas que quieras. Se muestra el tiempo transcurrido de la sesión completa y el de cada rutina. Cada rutina conserva sus marcas y su cronómetro hasta finalizarla o reiniciarla. El tiempo sigue contando al navegar, recargar o dejar la página en segundo plano. Los ejercicios por tiempo añaden 5 segundos de preparación y emiten un pitido al empezar y otro al terminar; la cuenta atrás se cancela al salir de la rutina.

**Finalizar sesión completa** guarda una única entrada en el historial, aunque no se hayan completado todas las rutinas. Se guardan el tiempo total, los tiempos de las rutinas iniciadas y las series marcadas. Las rutinas que sigan en curso se detienen al finalizar. El tiempo total se mide desde el inicio hasta la finalización de la sesión, por lo que incluye las pausas y puede diferir de la suma de tiempos de las rutinas.

El progreso activo y el historial se almacenan en LocalStorage. No se sincronizan entre dispositivos. En Historial puedes exportar e importar una copia JSON; la importación combina las sesiones por identificador y conserva los registros locales existentes. La sesión activa no se exporta ni se sobrescribe. Las copias contienen datos personales: guárdalas en un lugar de confianza.

## GitHub Pages

En el repositorio de GitHub, selecciona **Settings → Pages → Source → GitHub Actions**. El workflow `.github/workflows/deploy-pages.yml` ejecuta las pruebas y compila antes de publicar cada cambio en `main`. El directorio base se obtiene de la configuración de Pages, por lo que también funciona en un repositorio de proyecto.

La aplicación es una PWA: tras la primera visita puede instalarse y usarse sin conexión. El historial del antiguo Padel Performance Trainer es independiente; allí no se almacenaban los progresos de movilidad, por lo que no hay sesiones de movilidad anteriores que importar.
