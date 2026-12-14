# AP4Red

Proyecto académico móvil en Ionic, Angular y Capacitor. Incluye un módulo para consultar el estado de conexión y mostrar información disponible de la red.

## Ejecutar en el navegador

```bash
npm ci
npm start
```

La aplicación web se abre en http://localhost:4200. Las funciones específicas del dispositivo se comprueban en Android.

## Compilar para Android

Con Android Studio y su SDK configurados:

```bash
npm run build
npx cap sync android
npx cap open android
```

## Seguridad y privacidad

Usa conexiones y dispositivos de prueba. Evita incluir identificadores de redes reales en capturas públicas, datos de ejemplo y registros de Git.
