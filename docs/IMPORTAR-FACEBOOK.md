# Cargar el CSV de Facebook

## Uso

1. En Meta Business Suite: **Estadísticas > Contenido > Exportar datos**, por publicación, en español.
2. Prueba sin guardar:

```bash
npm run importar-facebook -- archivo.csv --simular
```

3. Carga:

```bash
npm run importar-facebook -- archivo.csv contenido/facebook/2026-12.json
```

El comando escribe en la base que indique `.env.local`.

## Qué hace

| En el CSV | En el sitio |
|---|---|
| Primera línea | Titular, en mayúscula normal |
| Primer párrafo | Entradilla |
| Resto | Texto, con listas y subtítulos |
| Hashtags | Etiquetas, sin `#SinTantaPaja` |
| `Fuente: ...` | Campo Fuentes |
| Hora de publicación | Fecha original, convertida a hora de Colombia |
| Reel | Video vertical, reproducido desde Facebook |

Quita emojis, preguntas a la audiencia ("¿Qué opinan?") y residuos de herramientas de IA, y avisa de estos últimos. No agrega datos.

## Reglas

- **No duplica ni pisa**: una publicación ya cargada se salta, así que lo editado en el panel se conserva.
- **Con ajuste se publica, sin ajuste entra como borrador**. El ajuste es el archivo JSON con titular, categoría, departamento y ciudad por identificador. Sin él, un editor completa esos datos en el panel.
- **Se omiten** los avisos de perfil y las publicaciones sin texto. El comando los lista.
- **El CSV no trae fotos**. Se suben en el panel; mientras tanto la nota muestra la portada de horizonte.

## Zona horaria

El CSV no declara la suya. Se interpreta como hora del Pacífico (EE. UU.) por un indicio, no por documentación de Meta: con hora de Colombia, una nota habría informado el resultado de un partido antes de terminar. Para comprobarlo, compara la hora de una publicación en Facebook con la del sitio. Si difieren, cambia la zona en `toUtc`, en `lib/facebook-csv.mjs`.
