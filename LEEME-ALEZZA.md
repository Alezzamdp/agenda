# CRM WhatsApp IA — versión ALEZZA

Base: cuentas-Ailink/crm-whatsapp-ia v1.0.2 (MIT), adaptado para recibir compradores que vienen de Marketplace.

## Flujo
1. La extensión (`messenger-ai-agent`, Modo WhatsApp) escribe un único mensaje en cada chat de Marketplace con un link `wa.me/5492234212621` que arranca con «Hola, vengo de Marketplace por el <auto>».
2. El comprador toca el link y escribe en WhatsApp.
3. El CRM detecta el prefijo, marca el origen «Marketplace» y el agente continúa la conversación (voseo, califica, agenda visita, pasa a Bruno).

## Qué cambió respecto del original
- `lib/fuente.ts`, `lib/proceso.ts`: origen «Marketplace» por prefijo del primer mensaje.
- `lib/spam.ts`: el mismo texto de Marketplace desde varios números ya no cuenta como spam masivo.
- Tests nuevos en `lib/fuente.test.ts` y `lib/spam.test.ts`.
- `negocios/alezza.json`: perfil del negocio (instrucciones, frases, agenda). Aplicar con `node scripts/configurar.mjs --url <url> --aplicar negocios/alezza.json --ejemplos borrar`.
- `package.json`: Next 16.4.5 (el original fija una versión con avisos de seguridad y el build la rechaza).
- `docs/PASO-A-PASO.md` y `docs/transcripcion-video.txt`: guía y transcripción completa del video.

## Supuestos y riesgos
- Número usado: 223-421-2621 → 5492234212621. Si es tu celular personal, no lo uses en modo QR ni con la API de Meta: necesitás una línea dedicada.
- Para clientes reales de Marketplace hace falta la API oficial de Meta (el modo QR solo contesta a números de prueba).
- El CRM no lee fotos. Sin verificar: conversaciones reales con Claude, Meta/QR, Windows, extensión en Facebook en vivo.
- 3 tests de `lib/configuracion-servidor.test.ts` fallan también en el original (permisos chmod con usuario root).
