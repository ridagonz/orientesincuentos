# Identidad del sitio

Todo sale del logo oficial. El archivo no se redibujó ni se recoloreó: solo se recortó el fondo gris que rodeaba el círculo.

## Colores

Definidos en `app/globals.css`. Todos los pares de texto cumplen contraste AA.

| Nombre | Valor | Origen | Uso |
|---|---|---|---|
| `noche` | `#1f0d07` | Tierra en sombra | Titulares, carrusel, video y pie |
| `brasa` | `#c4471a` | Aro y cielo rojo | Menú, con texto blanco |
| `marca` | `#f5a03a` | Luz del aro | Categorías, botones y detalles. Siempre con texto `noche`, nunca como texto sobre blanco |
| `sol` | `#fdd76b` | Sol | Franja de última hora |
| `granate` | `#6b1a0d` | Cielo de noche | Portadas de notas nocturnas |
| `arena` | `#fde6bd` | Reflejo en el agua | Fondo de Regiones |
| `marca-texto` | `#a33310` | Brasa oscurecida | Enlaces y categorías en texto pequeño |
| `peligro` | `#b00020` | Funcional | Errores y acciones que borran |

## Elementos propios

- **Horizonte**: portada de una noticia sin foto. El sol va a la altura de la hora de publicación en Colombia, el cielo cambia con ella y abajo aparece el lugar o la sección. Al subir una foto, la foto la reemplaza.
- **Medio sol**: asoma sobre la línea que abre cada sección.
- **Sello**: la categoría va en un arco apoyado sobre el horizonte.
- **Franja del atardecer**: cuatro bandas planas sobre el pie. No la repitas en cada sección.
- **Tipografía**: Asap en todo el sitio, condensada y pesada en titulares y normal en lectura. Es cercana a la letra del logo, tiene licencia SIL OFL y se sirve desde el propio sitio.

## Pendiente: logo en alta

El archivo recibido mide 150 x 150 px. El cabezote lo muestra a 146 px, su tamaño máximo en pantalla normal, y se ve algo suave en pantallas de alta densidad. Para corregirlo, reemplaza `public/marca/logo-osc.png` por una versión con fondo transparente de 1024 px o más, conservando el nombre, y actualiza las medidas `146` en `app/manifest.ts`. Google pide que el logo de un medio tenga al menos 112 px, requisito que la versión actual cumple.
