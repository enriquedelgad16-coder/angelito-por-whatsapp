# Angelito por WhatsApp

App web para hacer el sorteo del angelito (amigo secreto) a distancia y enviarle a cada persona su resultado por WhatsApp.

- **App en producción:** https://angelito-por-whatsapp.vercel.app/
- **Código:** https://github.com/enriquedelgad16-coder/angelito-por-whatsapp (rama `main`)
- **Hospedaje:** Vercel, proyecto `angelito-por-whatsapp`, conectado a este repositorio. Cada cambio en la rama `main` se publica solo.

## Cómo funciona

1. El organizador anota a los participantes (nombre y WhatsApp), el presupuesto, la fecha y las reglas opcionales (por ejemplo, parejas que no se pueden tocar).
2. Toca **Hacer el sorteo**. Nadie se saca a sí mismo y se respetan las reglas.
3. Toca **Enviar por WhatsApp** junto a cada persona. Se abre el chat con el mensaje listo.
4. En modo **Enlace sorpresa**, cada persona recibe un enlace que abre un sobre con el nombre que le tocó. No hace falta iniciar sesión en ningún sitio.

## Estructura

| Archivo | Para qué sirve |
| --- | --- |
| `index.html` | Toda la app: HTML, estilos y JavaScript. No necesita compilarse. |
| `vercel.json` | Configuración de Vercel: cabeceras de seguridad. |
| `tests/pruebas.js` | Pruebas automáticas que se pegan en la consola del navegador. |
| `tests/servidor-local.ps1` | Servidor local mínimo para probar sin instalar nada. |

No hay dependencias, ni base de datos, ni variables de entorno, ni claves.

## Datos y privacidad

- La lista de participantes y el sorteo se guardan **solo en el navegador del organizador** (localStorage). No se envían a ningún servidor.
- El nombre de quien le tocó a cada persona va dentro de su propio enlace, después del `#`. Esa parte no llega al servidor.
- El nombre va disimulado en el enlace, no cifrado. Alguien con conocimientos técnicos que tenga el enlace podría leerlo. Para un angelito alcanza; no uses la app para datos sensibles.
- Si el organizador cambia de navegador o borra los datos del navegador, pierde la lista. Los enlaces ya enviados siguen funcionando.

## Probar en tu computadora

```powershell
powershell -ExecutionPolicy Bypass -File tests\servidor-local.ps1
```

Abre http://localhost:5173/, presiona F12, ve a **Consola**, pega el contenido de `tests/pruebas.js` y presiona Enter. Debe mostrar todas las pruebas en `OK`. Las pruebas borran los datos guardados de la app en ese navegador.

## Actualizar la app

1. Edita `index.html`.
2. Pruébala en local (sección anterior).
3. Sube el cambio a `main`:

```powershell
git add -A
git commit -m "Describe el cambio"
git push
```

4. Vercel publica la nueva versión en uno o dos minutos. Puedes ver el estado en el panel de Vercel, en el proyecto `angelito-por-whatsapp`.
5. Abre https://angelito-por-whatsapp.vercel.app/ y vuelve a correr las pruebas.

Si una versión sale mal, en Vercel entra a **Deployments**, elige la versión anterior y usa **Promote to Production** (o **Instant Rollback**).

Si algún día cambias la dirección de la app, actualiza la constante `APP_URL` en `index.html`, porque con ella se arman los enlaces sorpresa.
