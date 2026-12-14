// Service worker de la web (ADR 0004, T071; RF-17a, RF-17c, RNF-02). Se genera tras
// `expo export -p web` y precarga toda la app (JS, WASM de SQLite, sonidos, iconos y, cuando
// existan, el audio de HSK 1 y las fuentes), para que el estudio funcione sin conexión.
// No se activa solo: espera a que el usuario pulse "Reiniciar" (mensaje SKIP_WAITING).
module.exports = {
  globDirectory: 'dist/',
  globPatterns: ['**/*.{html,js,wasm,json,ico,png,svg,wav,mp3,m4a,opus,ogg,ttf,otf,woff,woff2}'],
  globIgnores: ['sw.js', 'metadata.json'],
  swDest: 'dist/sw.js',
  // El JS principal (~1,5 MB) y el WASM de SQLite deben entrar en la precarga.
  maximumFileSizeToCacheInBytes: 15 * 1024 * 1024,
  // Los archivos con huella en el nombre no necesitan revisión aparte.
  dontCacheBustURLsMatching: /\.[0-9a-f]{16,}\./,
  navigateFallback: '/index.html',
  cleanupOutdatedCaches: true,
  skipWaiting: false,
  clientsClaim: false,
  inlineWorkboxRuntime: true,
  sourcemap: false,
  mode: 'production',
};
