# VAXSPORT

## Abrir la tienda

Abre `index.html` en un navegador moderno. Para que el almacenamiento del navegador sea más consistente, también puedes servir esta carpeta localmente con `python -m http.server 8000` y visitar `http://localhost:8000`. No requiere instalación de dependencias ni compilación.

El catálogo inicial se construye con las fotografías que ya están en esta carpeta. El panel de administración permite editar el catálogo, ordenar las fotos, marcar la principal y configurar los datos oficiales de contacto y moneda.

## Alcance de esta versión

Esta es una tienda de demostración de frontend: los productos, el carrito, los ajustes y las fotos que se carguen se guardan en el almacenamiento local del navegador. Los cambios no se sincronizan entre dispositivos y pueden estar sujetos a los límites de almacenamiento del navegador. No hay base de datos, almacenamiento remoto ni autenticación de administrador; el panel no debe considerarse privado ni publicarse como panel seguro.

El catálogo inicial usa los precios de mayoreo configurados en `app.js`; la moneda predeterminada es MXN y se puede cambiar desde administración. El contacto de WhatsApp se configura inicialmente con el número proporcionado por la tienda (+52 477 124 6447); el carrito prepara un mensaje con el pedido y no procesa ni confirma ningún pago.

Para producción se necesita conectar un backend con autenticación y autorización de administradores, base de datos, almacenamiento de imágenes y validación de pedidos en servidor. No hay una integración de pagos en esta versión.
