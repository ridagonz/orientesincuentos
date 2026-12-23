# Portal Oriente Sin Cuentos: diseño

Aprobado por Rigo el 23 de diciembre de 2026.

## Para qué
Portal propio para un medio del oriente colombiano que hoy solo publica en redes: dirección propia, posicionamiento en Google, panel diario sin tocar código y espacios de pauta.

## Enfoques evaluados
| Enfoque | A favor | En contra |
|---|---|---|
| **Adaptar el código de Caribe Sin Cuentos (elegido)** | Panel, roles, importador con IA, API, SEO y pauta ya existen y tienen pruebas | Obliga a rehacer identidad y portada para que no parezca el mismo sitio |
| Empezar de cero | Libertad total | Repite trabajo ya pagado, sin beneficio para el lector |
| Un solo portal para las tres marcas | Un despliegue | Mezcla bases, permisos y pauta; una falla tumba a las tres |

## Decisiones
- **Independencia**: repositorio, Supabase y Vercel propios. Nunca se escribe en la base de Caribe ni en la de Noticias.
- **Identidad**: sale del logo, que no se altera. Ver `docs/IDENTIDAD.md`.
- **Portada sin foto**: mientras una nota no tenga foto, muestra un horizonte con el sol a la altura de su hora de publicación y el nombre del lugar.
- **Oriente primero**: Santander, Norte de Santander, Arauca, Boyacá y Casanare encabezan Regiones. El bloque Regiones sube al segundo lugar de la portada. Dos de los cinco espacios iniciales del carrusel son de la región.
- **Contenido**: 90 notas del CSV de Facebook, con fecha original. Se quitan emojis, preguntas a la audiencia y `#SinTantaPaja`; los demás hashtags pasan a etiquetas. No se agregan datos.
- **Fuera del CSV**: 2 avisos de perfil y 2 videos sin texto.

## No incluye
- Fotos (se suben después), publicación automática en redes, revisión jurídica de los textos legales.
