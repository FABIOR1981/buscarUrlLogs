# buscarUrlLogs

Analiza logs de aplicaciones (Tomcat, WildFly) y lista las URLs a las que no se pudo conectar. Genera un informe en PDF.

## Uso

1. Abrir `buscador-logs.html` en Chrome o Edge.
2. Cargar los logs y tocar **Buscar URLs**.
3. **Informe PDF** → **Guardar como PDF**.

Todo se procesa en el equipo; no hay servidor ni conexiones externas.

Para listar los dominios propios como internos, completar `DOMINIOS_PROPIOS` en `buscador.js`.

## Archivos

- `buscador-logs.html`, `estilos.css`, `buscador.js`: la aplicación.
- `pruebas/`: logs simulados con datos ficticios.

## Límites

- El estado de cada URL se deduce del texto del log.
- El ocultado de datos sensibles reconoce formatos; revisar el informe antes de compartirlo.
- Los `.gz` y `.zip` hay que descomprimirlos antes.
