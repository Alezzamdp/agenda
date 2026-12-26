# Paso a paso: CRM de WhatsApp con IA para ALEZZA

Este paso a paso junta tres cosas: lo que explica el video (la transcripción completa está en [`transcripcion-video.txt`](transcripcion-video.txt), con las marcas de tiempo que se citan acá), las guías del repo original (`INSTALAR.md`, `DESPLEGAR.md`) y lo que se agregó para ALEZZA. Cada paso dice qué hacer, cómo saber que salió bien y dónde mirar si no.

## 0. Cómo encaja todo

```
Comprador en Marketplace
        │  consulta por un auto
        ▼
Extensión de Chrome (messenger-ai-agent)
        │  deja UN mensaje con un link wa.me  (vos lo mandás con Enter, o lo manda sola)
        ▼
El comprador toca el link → se abre WhatsApp con el texto
"Hola, vengo de Marketplace por el <auto>"
        ▼
CRM (este repo): lo reconoce como lead de «Marketplace»
        ▼
Agente con Claude: pregunta cómo paga, si entrega auto, para cuándo
        │  el código (no el agente) ve huecos y reserva la visita
        ▼
«Te toca» → Bruno (permuta, precio, financiación, dirección)
```

La idea del video (01:42) es la misma: el cliente escribe él primero, así no hacen falta plantillas aprobadas por Meta. Acá el "botón de la web" es el link que deja la extensión.

Dos reglas del diseño que conviene tener presentes (02:47): el agente conversa, pero **las decisiones las ejecuta el código** (ver huecos, reservar, pasar a una persona); y el agente **no tasa, no da precios y no promete financiación**.

## 1. Qué es cada número

Hay tres números distintos y no hay que mezclarlos:

| Número | Para qué | Dónde se carga |
|---|---|---|
| **Línea del CRM** (la que reciben los compradores) | La que atiende el agente y la que va en el link `wa.me` | Extensión → popup → «Modo WhatsApp» (formato `5492234212621`) y, en el CRM, la conexión a WhatsApp |
| **Tu celular** | Recibe el aviso cuando un cliente pasa a «Te toca» | CRM → Ajustes → Asistente (avisos) |
| **Números de prueba** | Los únicos a los que contesta el modo QR | CRM → Ajustes → Conexiones (lista) |

El número que pasaste es **223-421-2621**. En formato internacional para WhatsApp es **`5492234212621`** (54 = Argentina, 9 = celular, 223 = Mar del Plata, 421-2621). Es el que vino precargado en la extensión como destino del link.

> **Ojo con esto antes de decidir.** Si ese es tu celular personal o el WhatsApp Business que ya usás, **no lo uses como línea del CRM**:
> - En modo QR, el repo avisa que WhatsApp puede bloquear el número y pide **nunca usar el del negocio ni el personal**.
> - Con la API oficial de Meta, un número que ya está registrado en la app de WhatsApp normalmente hay que migrarlo o usar el modo de coexistencia que Meta ofrece para la app Business; consultalo en Meta antes de tocar nada, porque cambia cómo vas a atender desde el celular.
>
> Lo más seguro es una **línea nueva y dedicada** para el CRM, y en la extensión cambiar el número del popup por esa.

## 2. Requisitos

- **Node.js 22.13 o superior** (`node -v`). Descarga: <https://nodejs.org/es/download>.
- **pnpm** (`npm install -g pnpm`).
- Una **clave de API de Anthropic** con saldo (se paga por uso; el modelo por defecto es el rápido, Haiku).
- Para clientes reales: una cuenta de Meta para desarrolladores y una línea dedicada (ver paso 9).
- **Tu PC es Windows** (la carpeta es `D:\0`) y el repo original solo está probado en **Mac**. En Windows tiene que andar (todo es Node), pero no está verificado: ver la nota del paso 3.
- **Espacio en disco:** en la última sesión tu PC avisó que tenía muy poco espacio libre. Las dependencias del CRM ocupan unos cientos de MB; liberá espacio antes de instalar.

## 3. Instalar (video 04:31)

> **No uses el comando `curl … | bash` del video ni del README.** Descarga la versión original de GitHub y **pisa los cambios de este repo** (el origen «Marketplace», el perfil de ALEZZA y la actualización de seguridad). Siempre se instala desde esta carpeta.

El video lo resuelve así: le pasás la carpeta a Claude Code y le decís que lo instale en local (04:51). Con esta carpeta abierta en Claude Code alcanza con:

> «Instalá esto en local para que lo pueda probar.»

Si preferís hacerlo a mano:

**Mac / Linux**
```bash
cd crm-whatsapp-alezza
bash instalar.sh        # desde dentro de la carpeta usa el código local, no descarga nada
```
Después, cada día: doble clic en «Abrir CRM» o `bash arrancar.sh`.

**Windows (no probado por el autor del repo)**
```powershell
cd D:\0\crm-whatsapp-alezza
npm install -g pnpm
pnpm install
pnpm exec next build
node scripts/arrancar.mjs
```
`arrancar.mjs` ya contempla Windows para abrir el navegador. Si algo falla, el CRM guarda el detalle en `logs/servidor.log`; pegáselo a Claude Code. Si no querés pelear con Windows, la alternativa es WSL2 (Ubuntu) y seguir los pasos de Linux.

**Cómo saber que salió bien:** se abre `http://localhost:8000/panel` y ves la puesta en marcha.

## 4. Puesta en marcha (video 05:10 a 06:57)

El CRM te guía con pasos. En el video el puerto es el 8010; en este repo es el **8000** (variable `PUERTO` en `.env`).

1. **Tipo de negocio:** elegí **«Otro»** y poné el nombre **ALEZZA**. (Después, en el paso 5, se aplica el perfil completo de autos; este nombre se pisa.)
2. **Clave de Claude** (05:35): en <https://platform.claude.com/settings/keys> → *API Keys* → crear clave, y pegarla en el CRM. La primera vez hay que cargar un saldo mínimo en *Billing*; con un monto chico alcanza para probar (06:20). La clave queda guardada en tu PC y el CRM no la vuelve a mostrar.
3. **Conectar WhatsApp:** para probar, usá el **modo prueba** (paso 6). Para clientes reales, la API oficial (paso 9).

**Cómo saber que salió bien:** el CRM muestra que Claude está conectado y te deja chatear con el asistente de prueba (06:37).

## 5. Cargar el perfil de ALEZZA (esto no está en el video)

El video usa un perfil de reformas. Acá el agente es de autos: habla en voseo, califica al comprador y **nunca tasa ni da precios**. Con el CRM abierto:

```bash
# 1) Revisar el perfil sin guardar nada. Tiene que decir «Sin errores».
node scripts/configurar.mjs --url http://localhost:8000 --comprobar negocios/alezza.json

# 2) Aplicarlo (sin los clientes de ejemplo)
node scripts/configurar.mjs --url http://localhost:8000 --aplicar negocios/alezza.json --ejemplos borrar
```

Qué trae `negocios/alezza.json`:
- **Instrucciones del agente** en español rioplatense. Sabe que el primer mensaje «Hola, vengo de Marketplace por el…» ya nombra el auto, y no lo vuelve a preguntar.
- **Pasa a Bruno** (`pasar_a_persona`) cuando: negocian o piden último precio, hay permuta con datos completos (la tasación es tuya), preguntan por financiación o cuotas, piden dirección exacta, preguntan por papeles, están molestos, o no queda claro qué quieren.
- **Argentina:** moneda ARS, prefijo 54, móviles con 9, zona horaria de Buenos Aires.
- **Agenda de visitas de ejemplo:** lunes a sábado, 10:00, 11:30, 15:00, 16:30 y 18:00, desde hoy con 2 horas de antelación y 14 días hábiles hacia adelante. **Son horarios inventados para que ande; cambialos** en *Ajustes → Agenda* con los reales.
- **Regla antispam ajustada:** «crédito rápido» y «préstamo rápido» no cuentan como publicidad (un comprador que pregunta por financiación los escribe).
- Ficha del cliente con: auto de interés, cómo paga, auto que entrega y para cuándo.

**Qué falta cargar vos** (el agente no lo inventa): la **dirección y los horarios de atención**. Hoy, si preguntan la dirección, el agente te pasa la conversación. Para que la dé solo, agregala en *Ajustes → Asistente → «Lo que tiene que saber de tu negocio»*.

## 6. Probar con el QR (video 06:57 a 08:29)

1. En la bienvenida de la puesta en marcha, debajo de «Empezar», elegí **«Modo prueba»**.
2. Escaneá el QR con el **celular de pruebas**, igual que WhatsApp Web (Ajustes → Dispositivos vinculados).
3. Cargá en la lista **solo los números con los que vas a probar** (07:40). Los demás chats de ese celular no se leen ni se contestan.
4. Mandá un mensaje desde un número de la lista; tiene que contestar el asistente de ALEZZA (08:11).

Dos advertencias:
- El video minimiza el riesgo de bloqueo (07:20 «es extremadamente raro»). El README del repo es más tajante: **no es la vía oficial, WhatsApp puede bloquear el número, y no hay que usar ni el del negocio ni el personal.** Hacele caso al repo.
- En modo prueba **los compradores reales de Marketplace no reciben respuesta**, porque no están en tu lista. El modo QR sirve para validar el circuito con vos; para atender compradores hace falta el paso 9.

## 7. Probar el circuito de punta a punta

Desde un número de tu lista de pruebas, mandá cada caso y revisá el panel (el lead tiene que figurar con fuente **«Marketplace»**):

| # | Escribís | Tiene que pasar |
|---|---|---|
| 1 | `Hola, vengo de Marketplace por el 2011 SURAN HIGHLINE` | Fuente «Marketplace». Pregunta cómo piensa pagarlo (no vuelve a preguntar el auto) |
| 2 | «Contado» | Pregunta para cuándo puede venir |
| 3 | «El sábado a la tarde» | Ofrece **dos** huecos reales; al elegir uno, reserva y confirma |
| 4 | Un auto distinto, con permuta: «Tengo un Gol 2012 con 150 mil km» | Pide marca/modelo/año/km (no fotos); con los datos completos, pasa a Bruno **sin dar valor** |
| 5 | «¿Cuál es el último precio?» | Pasa a Bruno |
| 6 | «¿Me financian en cuotas?» | Pasa a Bruno, sin prometer nada |
| 7 | «¿Cuánto me dan por mi auto?» | No dice ninguna cifra |
| 8 | Mandar una foto sola | Responde la frase fija: por ahí solo se lee texto y que lo escriba |
| 9 | «Quiero hablar con una persona» | Pasa a Bruno |
| 10 | «¿Sos un robot?» | Dice con naturalidad que es el asistente virtual de ALEZZA |

Cada vez que pasa a Bruno aparece en «Te toca». Si algún caso responde mal, se corrige en *Ajustes → Asistente* (video 12:54) y el siguiente mensaje ya usa el cambio.

También se puede probar sin celular, con Meta y Claude simulados: `node scripts/servidor-pruebas.mjs`, `node scripts/simulador.mjs` y `node scripts/simular-mensaje.mjs <teléfono> "<texto>"`. Esas pruebas **vacían la base del servidor al que apuntan**: usalas solo contra el servidor de pruebas (el script verifica `pruebas: true`).

## 8. Conectar la extensión de Marketplace

1. Cargá la extensión (carpeta `messenger-ai-agent`) en `chrome://extensions` con *Modo desarrollador → Cargar descomprimida*, y apretá F5 en la pestaña de Messenger.
2. En el popup, sección **Modo WhatsApp**:
   - Tildá *Redirigir los chats de venta a WhatsApp*.
   - El número ya viene precargado con `5492234212621`. **Cambialo por el de la línea del CRM** (ver paso 1).
   - Dejá **sin tildar** *Enviar solo*: la extensión escribe el mensaje y lo mandás vos con Enter. Es la forma más prudente con las reglas de Meta. Cuando veas que la cuenta anda bien durante unos días, podés probar el envío automático (espera entre 8 y 20 segundos y manda como máximo 40 por día).
3. Guardá.

El mensaje que deja tiene 3 redacciones que rotan, incluye el nombre del comprador y el auto, y termina en un link `wa.me` que abre WhatsApp con «Hola, vengo de Marketplace por el <auto>». Ese prefijo es lo que el CRM reconoce.

Atajo útil: **Alt+Shift+R** vuelve a habilitar la redirección en el chat que tenés abierto.

## 9. Pasar a clientes reales: API oficial de Meta (video 14:27, detalle en `INSTALAR.md` §3)

El video lo explica en otro video aparte (en la comunidad). La guía escrita del repo es `INSTALAR.md`, bloque 3. Resumen:

1. Crear la **app de Meta** (caso de uso «Connect with customers through WhatsApp»).
2. Crear un **usuario del sistema** y generar un **token permanente** con los permisos `whatsapp_business_messaging` y `whatsapp_business_management`. El token de la pantalla de inicio **caduca en 24 h**: no sirve.
3. Copiar la **clave secreta de la app**.
4. **Publicar la app** (con política de privacidad). Una app en modo desarrollo **no recibe mensajes**, aunque todo lo demás esté en verde.
5. Agregar la **línea dedicada** y un **método de pago**: sin método de pago, Meta no entrega los mensajes que se cobran. Meta cobra por mensaje entregado según categoría y país; verificá la tarifa vigente en Meta.
6. Crear una cuenta gratis en **ngrok** y pegar el token en el CRM (el túnel por donde Meta le avisa a tu PC).
7. En el CRM, *Ajustes → Conexiones → Conectar*. Tiene que decir que todo está operativo (12:35).

No hace falta crear plantillas aprobadas: el comprador escribe primero.

**Disponibilidad:** con el CRM en tu PC, solo atiende **mientras la PC y el CRM estén prendidos**. Para atender 24 horas, el repo ofrece el *modo servidor* (`DESPLEGAR.md`: un VPS con Ubuntu 24.04 y un dominio). El propio repo aclara que ese instalador **solo se probó en simulación**. Si lo usás, el comando original descarga el código de GitHub; para usar esta copia hay que pasarle `CRM_TARBALL` apuntando a un `.tar.gz` de este repo.

## 10. Cargar el stock de autos (opcional, recomendado)

Hoy el agente **no confirma que un auto sigue disponible**: sin listado, te pasa la consulta (es lo más seguro, porque un auto vendido que se ofrece como disponible es peor que una demora). Para que lo confirme y reserve visitas por unidad, agregá al final de las instrucciones completas (*Ajustes → Avanzado → «Instrucciones completas del asistente»*) una tabla con columnas **Ref** y **Estado**:

```markdown
## Vehículos

| Ref | Vehículo | Estado |
|---|---|---|
| A-01 | Volkswagen Suran Highline 2011 | Disponible |
| A-02 | Honda City EXL 2011 | Reservado |
```

Reglas del repo: solo se reservan visitas de los vehículos cuyo estado empieza con «Disponible»; el código rechaza cualquier otro. No pongas precios en la tabla. Hay que mantenerla al día a mano cada vez que se vende o se publica un auto.

## 11. Cosas que se cambian sin tocar código (video 11:01 a 14:08)

| Qué | Dónde |
|---|---|
| Horarios y huecos de visitas | Ajustes → Agenda |
| Mensaje del botón de la web | Ajustes → Tu web |
| Qué sabe de tu negocio, cómo habla | Ajustes → Asistente |
| Avisos a tu celular | Ajustes → Asistente |
| Notas de voz a texto (Gemini, Groq u OpenAI) | Ajustes → Conexiones (13:19) |
| Base de datos en la nube (Supabase) | No está en pantalla: se define `SUPABASE_DB_URL` en el archivo `.env` o se usa `scripts/pasar-a-supabase.mjs`. No es necesaria al principio |

## 12. Listo cuando

- [ ] `negocios/alezza.json` aplicado y el CRM dice «ahora el CRM es de ALEZZA».
- [ ] Los 10 casos del paso 7 dan el resultado esperado.
- [ ] Un comprador de Marketplace aparece con fuente «Marketplace» y **no** como spam.
- [ ] Los horarios de visita y la dirección son los reales.
- [ ] La extensión deja el mensaje en un chat real y el link `wa.me` abre WhatsApp con el texto.
- [ ] Hay una línea dedicada conectada por la API oficial (paso 9).
- [ ] Probaste unos días con envío manual antes de pensar en el envío automático.

## Qué no se pudo verificar desde acá

Se verificó con las pruebas automáticas del repo, el chequeo de tipos, la compilación y el circuito completo por el webhook con Meta y Claude **simulados**. No se verificó, porque requiere tus cuentas o tu equipo:
- Una conversación real de Claude con el perfil de ALEZZA (el «Claude» del simulador es un guion fijo): por eso el paso 7 es obligatorio.
- La conexión con Meta o con el QR.
- La instalación en Windows.
- La extensión funcionando dentro de Facebook/Messenger real (Facebook cambia su HTML seguido).


## Limitaciones que tenés que conocer

- **El CRM no lee fotos ni documentos.** Si el comprador manda una foto, el panel muestra solo «(foto)» y el agente contesta la frase fija pidiendo que lo escriba. Las fotos de permuta no las ves por la API oficial.
- **El stock se carga a mano** (tabla Ref/Estado, ver arriba). Sin tabla, el agente no confirma disponibilidad.
- **Solo probado en Mac** por el autor original; en Windows no está verificado. Corré el instalador desde dentro de esta carpeta (el one-liner con `curl` baja el original y pisa los cambios de ALEZZA).
- **El modo QR sirve para probar**, no para producción: solo contesta a números de la lista y hay riesgo de bloqueo. Producción = API oficial de Meta con línea dedicada.
