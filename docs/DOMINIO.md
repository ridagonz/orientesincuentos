# Conectar el dominio

> **Conectado el 23 de diciembre de 2026.** `orientesincuentos.com` responde con SSL, y `www` y `http` redirigen a él. Queda pendiente dar de alta el sitio en Search Console (punto 5). El resto se conserva como referencia para revertir o repetir el cambio.

Se cambian solo dos registros. **No cambies los servidores de nombres (nameservers)**: ahí es donde se suele perder el correo.

## Estado encontrado el 23 de diciembre de 2026

| Dato | Valor |
|---|---|
| Proveedor de DNS | GoDaddy (`ns49` y `ns50.domaincontrol.com`) |
| `@` A | `3.33.130.190` y `15.197.148.33` (página de espera de GoDaddy) |
| `www` CNAME | `orientesincuentos.com` |
| Correo | Sin registros MX ni TXT: hoy no hay correo en este dominio que se pueda afectar |

En GoDaddy: **Mis productos > orientesincuentos.com > DNS**. Elimina los **dos** registros A de `@` y deja solo el de Vercel. Si no te permite borrarlos, desactiva primero el reenvío o la página de espera del dominio.

## 1. Antes de tocar nada

Guarda una captura completa de la zona DNS. Si para entonces ya activaste correo, estos registros **no se tocan**, porque son del correo:

| Tipo | Ejemplos |
|---|---|
| MX | Todos |
| TXT | SPF (`v=spf1`), `_dmarc`, `...._domainkey`, verificaciones |
| CNAME / A | `mail`, `autodiscover`, `autoconfig`, `webmail`, `selector1._domainkey` |

Si `mail` es un CNAME hacia la raíz del dominio, o un MX apunta a la raíz, cámbialo primero para que apunte a la IP actual del servidor de correo. De lo contrario el correo seguiría a la web.

## 2. Agregar en Vercel

**Hecho el 23 de diciembre de 2026** en el proyecto `oriente-sin-cuentos`: `orientesincuentos.com` es la principal y `www` redirige con 308. Los pasos quedan como referencia.

1. Proyecto del portal > **Settings > Domains** > agrega `orientesincuentos.com` y `www.orientesincuentos.com`.
2. Elige la principal. Recomendación: `orientesincuentos.com`, con `www` en redirección permanente (308) hacia ella.
3. Vercel muestra los valores exactos para cada una. Usa esos, no los de otra guía.

## 3. Cambiar en tu proveedor de DNS

| Nombre | Tipo | Valor | Acción |
|---|---|---|---|
| `@` | A | `216.198.79.1` | Edita uno de los dos A actuales y elimina el otro |
| `www` | CNAME | `e35925de35bd99ac.vercel-dns-017.com` | Reemplaza el `www` actual |

- Si hay un registro **AAAA** en `@` o `www`, elimínalo: enviaría parte del tráfico al servidor anterior.
- Si existe un registro **CAA**, debe permitir `letsencrypt.org`.
- En Cloudflare, deja estos dos registros en **DNS only**.
- Baja el TTL a 300 unas horas antes, para poder revertir rápido.

## 4. Certificado y verificación

El certificado SSL se emite y renueva solo cuando el DNS resuelve. Comprueba:

```bash
dig +short A orientesincuentos.com; dig +short CNAME www.orientesincuentos.com; dig +short MX orientesincuentos.com
```

```bash
curl -sIL http://www.orientesincuentos.com | grep -iE "^HTTP|^location"
```

El segundo debe terminar en `https://orientesincuentos.com` con código 200. Envía y recibe un correo de prueba.

## 5. Ajustes finales

1. `NEXT_PUBLIC_SITE_URL=https://orientesincuentos.com` en Vercel y **vuelve a desplegar**.
2. Actualiza `app_url` en Supabase ([INSTALACION.md](INSTALACION.md), punto 5).
3. Agrega la propiedad en Search Console y envía los sitemaps.

## Si algo falla

Devuelve `@` y `www` a los valores de la captura. El correo no se ve afectado porque sus registros no cambiaron.
