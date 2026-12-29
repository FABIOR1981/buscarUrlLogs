# buscarUrlLogs

Analiza los logs de aplicaciones Java web (Tomcat, WildFly) y muestra **a qué direcciones intentó conectarse la aplicación y cuáles fallaron**, con un informe en PDF.

Se ejecuta en el navegador. No requiere instalación, servidor ni internet, y los logs no salen del equipo.

## Uso

1. Descargar el repositorio:

       git clone https://github.com/FABIOR1981/buscarUrlLogs.git

2. Abrir `buscador-logs.html` en Chrome o Edge. Los tres archivos de la aplicación deben estar en la misma carpeta.
3. Arrastrar uno o varios logs, o hacer clic para elegirlos.
4. Tocar **Buscar URLs**.
5. Tocar **Informe PDF** y elegir **Guardar como PDF** como destino.

Para probar sin logs reales, usar los de la carpeta `pruebas/`.

## Qué detecta

- URLs con cualquier protocolo: `http`, `https`, `jdbc`, `smtp`, `ldap`, `tcp`, etc.
- Direcciones sin protocolo, como `servidor:puerto` o una IP mencionada en un mensaje de conexión.
- Hosts que no se pudieron resolver (`UnknownHostException`).

## Además

- Primer y último fallo de cada URL, y la clase que hizo la llamada.
- Respuestas lentas, desde 5 segundos (`UMBRAL_LENTO_MS` en `buscador.js`).
- Problemas de base de datos, memoria, despliegue, hilos trabados y certificados vencidos.

Las fechas reconocidas son `2026-12-28 08:00:00`, `28-Dec-2026 08:00:00`, `28/12/2026 08:00:00` y la hora sola.

## Resultados

| Estado | Significado |
|---|---|
| Fallido | El log muestra un código HTTP 400 o superior, una excepción, un timeout, un rechazo u otro error |
| OK | El log muestra un código HTTP menor que 400 o un mensaje de éxito |
| Sin dato | La dirección aparece, pero el log no dice cómo terminó. Revisar a mano |
| Errores sin URL | Líneas de error que no se pueden asociar a ninguna dirección |

En pantalla y en el informe las direcciones se separan en **externas** e **internas**. Son internas las IP privadas, `localhost`, los nombres sin punto y los dominios terminados en `.local`, `.lan`, `.corp`, `.intranet` o `.interno`, entre otros.

El informe incluye, por cada URL fallida: cantidad de fallos sobre intentos, causa, números de línea y el mensaje del último fallo.

## Configuración

Para que los dominios de la organización aparezcan como internos, editar la segunda línea de `buscador.js`:

```js
const DOMINIOS_PROPIOS = ['miempresa.com.uy'];
```

Si el repositorio es público, no subir este cambio.

## Seguridad

Explicado en palabras simples en [SEGURIDAD.txt](SEGURIDAD.txt).

- Sin conexiones de red: la política de seguridad (CSP) de la página las bloquea.
- No guarda datos: al recargar la página se pierden.
- En pantalla y en el informe se ocultan con `***` contraseñas, tokens, cookies, correos, cédulas y tarjetas **con formatos reconocibles**. Revisar el informe antes de compartirlo.
- El informe muestra URLs, IPs y nombres de clases: tratarlo como confidencial.
- Usar un perfil del navegador sin extensiones y no guardar logs ni informes en carpetas sincronizadas.

No subir logs reales al repositorio. El `.gitignore` excluye las extensiones más comunes, pero no todas.

## Límites

- El estado se deduce del texto del log; no se comprueba contra el servidor.
- Con varios hilos escribiendo a la vez, un error puede quedar asignado a otra URL.
- Un aviso sin URL, sin excepción y sin nivel de error puede no aparecer.
- Los archivos `.gz`, `.zip`, `.7z` y `.rar` hay que descomprimirlos antes.

## Archivos

| Archivo | Contenido |
|---|---|
| `buscador-logs.html` | Pantalla |
| `estilos.css` | Diseño, incluido el del informe impreso |
| `buscador.js` | Lectura de logs, detección e informe |
| `pruebas/` | Logs simulados con datos ficticios |
| `SEGURIDAD.txt` | Por qué es seguro usarla y qué cuidados tener |
