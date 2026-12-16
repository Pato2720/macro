# MasterFit

App web para registrar comidas, calorías y macros. Escanea una foto del plato con Gemini y estima cada alimento.

- Se instala en iPhone desde Safari: Compartir → Agregar a pantalla de inicio.
- Los registros se guardan solo en el teléfono (IndexedDB). Desde Ajustes se puede exportar e importar un respaldo.
- Necesita una clave gratuita de Gemini (aistudio.google.com/apikey), que se guarda solo en el teléfono.

## Desarrollo
El código fuente está en `src/` (estilos, interfaz y lógica por partes). `python3 src/build.py` arma `index.html`.
