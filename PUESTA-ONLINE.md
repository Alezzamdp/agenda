# Puesta online del CRM de ALEZZA

Dirección propuesta: `https://crm.alezza.com.ar`. El detalle técnico está en `DESPLEGAR.md`.

## Antes de pagar nada

- **Número de WhatsApp.** La API de Meta necesita una línea dedicada: el número que registres deja de
  funcionar en la app común de WhatsApp. No uses el 223 421-2621 si es tu celular de todos los días.
- **Costos.** Servidor (unos 6 € por mes en el ejemplo de la guía), uso de Claude y mensajes de Meta.

## 1. Servidor (lo hacés vos: cuenta y pago)

Un VPS con **Ubuntu 24.04** y 2 GB de memoria o más. Anotá la IP.

## 2. Dominio (Cloudflare, donde está alezza.com.ar)

DNS → Agregar registro: tipo `A`, nombre `crm`, valor la IP del servidor, proxy **desactivado**
(nube gris). No toques los registros que ya existen.

## 3. Instalar

En PowerShell:

```powershell
ssh root@IP_DEL_SERVIDOR
```

Ya dentro del servidor:

```bash
curl -fsSL https://raw.githubusercontent.com/Alezzamdp/agenda/main/instalar.sh | bash -s -- --servidor crm.alezza.com.ar
```

Al final muestra la dirección `/entrar` y un **código de alta**. Abrila y creá tu contraseña.

## 4. Cargar el perfil de ALEZZA

Desde tu PC, en la carpeta `E:\Code\crm-whatsapp-alezza`, en PowerShell:

```powershell
$env:CLAVE_PANEL = [Net.NetworkCredential]::new('', (Read-Host 'Contraseña del panel' -AsSecureString)).Password
node scripts/configurar.mjs --url https://crm.alezza.com.ar --aplicar negocios/alezza.json --ejemplos borrar
Remove-Item Env:CLAVE_PANEL
```

## 5. Conectar Claude y WhatsApp

En el panel, **Puesta en marcha**: las claves se pegan ahí, nunca en el repositorio.

## Comprobar

- El panel pide contraseña en una ventana privada.
- Un mensaje de prueba desde otro teléfono llega y el asistente responde.
