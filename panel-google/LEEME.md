# Panel privado: Google y Clarity (ap-cm.vercel.app/panel-google/)

Se actualiza cada dos días con una tarea programada. No hace falta ninguna contraseña para actualizar:
los datos se cifran con `llave-publica.pem`; la llave privada está en Supabase (`rs_panel_llave`),
y solo la lee el usuario del tablero de la pantalla del auto.

## Cómo actualizar
1. Usar solo la PC de casa de Alejandro con Claude in Chrome (el equipo exacto está en las instrucciones de la tarea programada).
2. Search Console es la cuenta `/u/0/`. Para cada sitio y cada vista abrir
   `https://search.google.com/u/0/search-console/performance/search-analytics?resource_id=<SITIO codificado>&num_of_months=16&breakdown=<VISTA>&metrics=CLICKS%2CIMPRESSIONS%2CCTR%2CPOSITION`
   - SITIOS: https://ap-cm.vercel.app/ · https://blog.reparacionessimplesdelhogar.com.ar/ · https://miquipu.com.ar/ · https://shammah-bebe.vercel.app/ · https://www.dateungustazo.com/ · https://www.selah-vida.com.ar/
   - VISTAS: date, query, page, country, device (30 en total)
3. En cada una: navegar, esperar 6 s, ejecutar el código de `extraer.js` y leer con `get_page_text`.
   La primera vez guardarlo: `localStorage.__gsc = "<código en una línea>"; eval(localStorage.__gsc)`; después alcanza con `eval(localStorage.__gsc)`.
   Conviene un `browser_batch` por sitio. Si un batch se corta, repetir solo las vistas que faltaron. No copiar los datos a mano.
3b. Clarity (cuenta de alejandro.agustin.perez, ya abierta): para cada ID, navegar a `https://clarity.microsoft.com/projects/view/<ID>/dashboard?date=Last%2030%20days`, esperar 8 s y `get_page_text`. Nada más: `actualizar.js` lee ese texto (ver `clarity.js`).
   IDs: zsvtgtv7io (AP-CM), zsvtvvc2jf (Reparaciones), zsvu1ixmrf (Blog), zsvu71bpmo (MiQuipu), zsvucbac9z (Shammah), zsvuhtr388 (Gustazo), zsvun7po3v (Selah), zjmk4352o1 (Nuestro detalle).
   Si redirige a `gettingstarted` es que todavía no tiene visitas. Solo mirar: no cambiar configuración ni abrir grabaciones.
4. `node panel-google/actualizar.js` (lee las líneas GSCDATA del registro de la sesión; si falta una vista no toca nada).
5. Comparar el resumen con Search Console (si un sitio que tenía datos da 0, revisar antes de publicar).
6. `git add panel-google/datos.json`, commit "Panel Google: datos al AAAA-MM-DD", `git pull --rebase` y `git push`. Vercel publica solo.

Si Search Console pide iniciar sesión o la PC no está conectada: no hacer nada y avisar.
