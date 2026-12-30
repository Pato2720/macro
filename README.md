# MasterFit

App web para registrar comidas, calorías y macros. Escanea una foto del plato con Gemini y estima cada alimento.

- Se instala en iPhone desde Safari: Compartir → Agregar a pantalla de inicio.
- Los registros se guardan solo en el teléfono (IndexedDB). Desde Ajustes se puede exportar e importar un respaldo.
- Necesita una clave gratuita de Gemini (aistudio.google.com/apikey), que se guarda solo en el teléfono.

## Desarrollo
El código fuente está en `src/` (estilos, interfaz y lógica por partes). `python3 src/build.py` arma `index.html`.

## Android

La versión para Android usa el mismo código (`src/`) dentro de una app nativa hecha con Capacitor (`native/`).

- **Reloj:** lee Health Connect directamente: calorías activas, entrenamientos, pasos y peso. Funciona con Samsung Health (Galaxy Watch), Fitbit y Pixel Watch, Garmin Connect, Google Fit y básculas inteligentes. No necesita Atajos ni GitHub.
- **Respaldo:** eliges una vez un archivo en Google Drive (u otra nube) y se actualiza solo. En un teléfono nuevo, "Recupera tu respaldo" en la bienvenida lo trae de vuelta.
- **Instalación:** descarga el APK más reciente de [Releases](https://github.com/Pato2720/macro/releases) desde el teléfono y ábrelo. La app avisa cuando hay una versión nueva.

Cada cambio en `src/` o `native/` compila el APK en GitHub Actions (`.github/workflows/android.yml`). La llave de firma vive solo en los secretos del repositorio (`MF_KEYSTORE_B64`, `MF_KEYSTORE_PASSWORD`); sin ella se genera solo una compilación de prueba.

## Base de alimentos

`src/foods.js` trae unos 460 alimentos y platillos comunes en México para registrar sin IA ni internet. Los valores por 100 g vienen de USDA FoodData Central (SR Legacy) a través del paquete `tempo-food-db` (TempoLife, CC-BY-4.0); los platillos mexicanos se calculan con recetas típicas a partir de esos valores. Se arma con `python3 tools/foods_build.py ruta/a/tempolife-foods.csv` desde `tools/foods_spec.py`.
