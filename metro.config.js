// Configuración de Metro (ADR 0002).
// - Añade `wasm` para que expo-sqlite funcione en la web.
// - En desarrollo web, envía las cabeceras COOP/COEP que SQLite web necesita
//   (en producción las pone Cloudflare Pages con public/_headers).
const { getDefaultConfig } = require('expo/metro-config');

const config = getDefaultConfig(__dirname);

config.resolver.assetExts.push('wasm');

config.server.enhanceMiddleware = (middleware) => {
  return (req, res, next) => {
    res.setHeader('Cross-Origin-Embedder-Policy', 'credentialless');
    res.setHeader('Cross-Origin-Opener-Policy', 'same-origin');
    middleware(req, res, next);
  };
};

module.exports = config;
