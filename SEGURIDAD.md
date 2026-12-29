# ¿Es seguro usar el buscador con mis logs?

Es una buena pregunta para hacerse antes de abrir un log, porque ahí suele
haber de todo: direcciones de servidores, usuarios y a veces contraseñas.


## Lo que hace

La aplicación son tres archivos que se abren en el navegador. Cuando elegís un
log, lo lee tu propia computadora, busca las direcciones y te muestra el
resultado. No hay un servidor atrás, ni una cuenta, ni nada que instalar.

- No envía tu log a ningún lado. El código no tiene ninguna función para
  conectarse a internet.
- Las direcciones que aparecen en el log no se visitan. Se leen como texto.
- La página le pide al navegador que bloquee las conexiones.
- No guarda nada. Si cerrás o recargás la pestaña, los resultados se pierden.
- Si un log trae código HTML o JavaScript adentro, se muestra como texto y no
  se ejecuta.


## Los datos sensibles

En la pantalla y en el informe, las contraseñas, tokens, cookies, correos,
cédulas y números de tarjeta aparecen como *** cuando la aplicación los
reconoce.

Ojo con esto: reconoce formatos, no adivina. Una contraseña suelta en medio de
una frase o el nombre de una persona pueden quedar a la vista. Antes de mandar
un informe, leelo.


## Lo que depende de vos

La aplicación no puede protegerte de lo que pasa fuera de ella:

- Las extensiones del navegador pueden leer lo que hay en pantalla. Usá un
  perfil sin extensiones.
- Si guardás el log o el PDF en OneDrive, Google Drive o Dropbox, se suben a
  la nube.
- Al generar el informe elegí "Guardar como PDF", no una impresora en la nube.
- El informe muestra direcciones internas y nombres de clases. Tratalo como
  confidencial.
- El log original sigue en tu disco. Borralo cuando ya no lo necesites.


## No hace falta que me creas

Podés comprobarlo vos:

1. Desconectá la red y usala. Funciona igual.
2. Apretá F12, abrí la pestaña Red, recargá la página y analizá un log. Solo
   deberían aparecer los tres archivos de la aplicación.
3. Pedile a alguien de seguridad que revise buscador.js.
4. Si necesitás la máxima garantía, usala en un equipo o una máquina virtual
   sin red.


## Lo que no te puedo prometer

Ningún programa es seguro en cualquier circunstancia. Si la computadora tiene
un virus, o alguien modificó estos archivos, nada de lo anterior vale. Usá la
versión del repositorio oficial y un equipo de confianza.
