# Guía: instalar la app en Android y que se actualice sola

Guía para ti, el dueño del proyecto. Cubre RNF-08 y ADR 0004.

Aquí distinguimos dos tipos de pasos:
- **[TÚ]**: lo haces tú, porque crea cuentas o descarga claves.
- **[HECHO]**: ya está preparado en el repositorio.

Todo es gratis: la cuenta de Expo es gratuita, no pide tarjeta y nunca cobra.

## 0. Lo que ya está preparado [HECHO]

- `eas.json` tiene el perfil `preview`. Hace dos cosas:
  - genera un **APK** (un archivo que se instala directamente, sin Play Store);
  - usa el canal de actualizaciones `preview`.
- `app.json` tiene `runtimeVersion: { policy: "fingerprint" }`. Así una actualización solo llega a los APK con el mismo código nativo. Si cambia el código nativo (por ejemplo, al añadir un módulo de Expo), hace falta un APK nuevo, y la app vieja no recibe nada que la rompa.
- La app busca actualizaciones al abrirse y al volver a ella. Si hay una versión nueva:
  1. la descarga en segundo plano;
  2. muestra el aviso **"Nueva versión lista"** con el botón **Reiniciar**.

  Si no pulsas el botón, la versión nueva se usa la próxima vez que abras la app.
- `.gitignore` excluye la clave de firma (`*.jks`, `*.keystore`) y `credentials.json`. Así nunca acaban en GitHub.

## 1. Crear la cuenta y enlazar el proyecto [TÚ, una sola vez]

1. Crea una cuenta gratuita en https://expo.dev/signup.
2. En la carpeta del proyecto, en tu PC, ejecuta:
   ```
   npx eas-cli@latest login
   npx eas-cli@latest init
   npx eas-cli@latest update:configure
   ```
   - `init` crea el proyecto en Expo y añade su identificador (`extra.eas.projectId`) a `app.json`.
   - `update:configure` añade la dirección de las actualizaciones (`updates.url`) a `app.json`.
3. Sube a GitHub los cambios de `app.json`. No contienen ningún secreto.

## 2. Crear el APK [TÚ]

```
npx eas-cli@latest build -p android --profile preview
```

- La compilación se hace en los servidores de Expo y tarda unos 15 minutos. El plan gratuito permite 15 al mes.
- La primera vez, EAS pregunta si quieres crear una clave de firma. Responde **sí**: la guarda EAS.
- Al terminar, EAS te da un enlace y un código QR para descargar el APK.

## 3. Instalar el APK en el teléfono [TÚ]

1. Abre el enlace (o escanea el QR) desde el teléfono y descarga el archivo `.apk`.
2. Ábrelo. Android pedirá permiso para "instalar apps desconocidas" desde el navegador o desde Archivos: concédelo solo para esa app.
3. Pulsa **Instalar**. Si Play Protect avisa de que no conoce la app, elige "Instalar de todos modos": es tu propia app.
4. Abre la app. Para quitar después el permiso de "apps desconocidas": Ajustes → Apps → navegador → Instalar apps desconocidas → No.

## 4. Respaldar la clave de firma en 2 lugares [TÚ, después del primer APK]

Sin esta clave **no podrías actualizar la app instalada**: tendrías que desinstalarla, y perderías los datos que no tengas en un respaldo.

```
npx eas-cli@latest credentials -p android
```

1. Elige el perfil `preview`.
2. Elige **credentials.json** → **Download credentials from EAS to credentials.json**.
3. Se crean dos cosas:
   - `credentials.json`;
   - la carpeta `credentials/android/` con el archivo `.jks`.
4. Copia **los dos** a **2 lugares distintos fuera del repositorio**. Por ejemplo:
   - una memoria USB;
   - tu nube personal o un gestor de contraseñas.
5. Borra la copia que quedó en la carpeta del proyecto. Git ya la ignora, pero así no queda por error.

## 5. Publicar una actualización [TÚ, cada vez]

Cuando cambie el código de la app (JavaScript, textos, contenido), ejecuta:

```
npx eas-cli@latest update --channel preview --message "Qué cambia, en una frase"
```

- Los teléfonos con el APK la reciben solos: la descargan al abrir la app y avisan con "Nueva versión lista".
- El plan gratuito incluye 1.000 usuarios activos al mes.
- Si el cambio toca el código nativo (un módulo nuevo de Expo, permisos, iconos), haz un **APK nuevo** (paso 2). Instálalo encima del anterior: con la misma clave, los datos se conservan.

## 6. Cómo comprobar que funciona (quickstart §2.9)

1. Instala el APK de la versión N y estudia un poco.
2. Publica la versión N+1 con `eas update` (paso 5).
3. Cierra la app del todo y vuelve a abrirla. Debe aparecer "Nueva versión lista". En Ajustes → La app debe decir "Hay una versión nueva lista".
4. Pulsa **Reiniciar**. Tu progreso debe seguir igual.

## La versión web

- La web hace lo mismo con su service worker: guarda la app para usarla sin conexión y avisa con "Nueva versión lista" cuando hay otra versión publicada.
- Para publicarla hace falta una cuenta de Cloudflare (tarea T082, pendiente de tu OK).
