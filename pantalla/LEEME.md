# Pantalla del auto

- `pantalla/` es lo que se ve. `control/` es el tablero (avisos, fotos, encender/apagar, desbloquear).
- `android/` es la app quiosco (WebView sobre `/pantalla/`). Compilar con `android/compilar.sh`; la llave de firma la tiene Alejandro, no va en el repo.
- Bloqueo total: el celular recién restaurado de fábrica, sin cuentas, con depuración USB:
  `adb install pantalla-apcm.apk` y `adb shell dpm set-device-owner com.apcm.pantalla/.Administrador`
- Datos en Supabase (proyecto quipu): `pantalla.sql` y `mando.sql`.
