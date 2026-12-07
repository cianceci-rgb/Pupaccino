# Puppaccino – E-commerce de cafetería solidaria

Puppaccino es una página web de una cafetería solidaria vinculada al cuidado y la adopción de perros rescatados. Esta versión permite consultar el menú, agregar productos al carrito, modificar cantidades y simular un pedido para retirar en el local.

## Funcionalidades
- Catálogo de productos con precios en pesos argentinos.
- Consumo de la API REST `https://api.sampleapis.com/coffee/hot` mediante `fetch()` para cargar imágenes de cafés. Si la API no responde, se conservan las imágenes locales.
- Carrito dinámico: agregar productos, aumentar/disminuir cantidades, eliminar artículos y vaciar el carrito.
- Persistencia del carrito con `localStorage`.
- Checkout de demostración con nombre, teléfono y horario de retiro. No hay envío a domicilio ni procesamiento real de pagos.
- Formulario de contacto conectado a Formspree.
- Diseño adaptable con Flexbox, CSS Grid y Media Queries.
- Etiquetas semánticas, textos alternativos, navegación por teclado y metadatos SEO.

## Tecnologías
- HTML5
- CSS3
- JavaScript (DOM, Fetch API y localStorage)
- API REST: SampleAPIs Coffee
- Google Fonts
- Formspree

## Cómo ejecutar
1. Descargá o cloná el proyecto.
2. Abrí `index.html` en el navegador. Para evitar restricciones del navegador al probar `fetch`, es recomendable iniciar un servidor local (por ejemplo, Live Server en Visual Studio Code).
3. Verificá que haya conexión a internet para cargar Google Fonts y las imágenes de la API.

## Archivos principales
- `index.html`: estructura semántica y secciones del sitio.
- `styles.css`: estilos y diseño responsive.
- `script.js`: API REST, renderizado de productos, carrito, persistencia y simulación del pedido.
- `assets/`: imágenes locales de respaldo y recursos gráficos.

## Importante para la entrega
- El pedido se simula en el navegador: no se envía a una base de datos ni se cobra online. La modalidad es exclusivamente retiro en el local.
- El formulario de contacto usa el endpoint de Formspree que ya estaba configurado en el proyecto. Comprobá desde tu cuenta que siga activo antes de publicar.
- Antes de publicar, revisá los precios, horarios y datos reales del local.
