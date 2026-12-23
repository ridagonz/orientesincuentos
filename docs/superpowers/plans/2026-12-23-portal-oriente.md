# Portal Oriente Sin Cuentos: plan

**Objetivo:** adaptar el portal de Caribe a Oriente Sin Cuentos, cargar las 90 notas y dejarlo en línea.
**Diseño:** `docs/superpowers/specs/2026-12-23-portal-oriente-design.md`

## Restricciones
- Next.js 16, TypeScript, Tailwind 4, Supabase, Vercel. Zona `America/Bogota`.
- Contraste AA. Movimiento reducido respetado. El logo no se redibuja ni se recolorea.
- Ninguna escritura en las bases de otras marcas.

## Casos a cuidar
1. Volver a correr el mismo CSV no duplica ni pisa ediciones hechas en el panel.
2. Un CSV nuevo sin ajustes editoriales entra como borrador, no publicado.
3. Residuos de herramientas (por ejemplo, texto pegado de ChatGPT) no llegan al sitio.
4. Notas sin foto se ven terminadas en carrusel, tarjetas y video.
5. Una fila sin texto o un aviso de perfil se omite y se informa.

## Tareas
- [x] 1. Marca: logo, colores, tipografía, textos base, prefijo `osc_` en API y firmas. Prueba: unitarias, tipos y ninguna mención a Caribe fuera de los documentos que explican el origen.
- [x] 2. Portada: menú, carrusel, horizonte, títulos de sección y orden de bloques. Prueba: capturas en escritorio y celular.
- [x] 3. `lib/facebook-csv.mjs` y `npm run importar-facebook`. Prueba: `tests/unit/facebook.test.ts`.
- [x] 4. Verificación: unitarias, integración, navegador y ciclo crear, editar, publicar, eliminar.
- [ ] 5. Supabase y Vercel propios, carga y publicación.
