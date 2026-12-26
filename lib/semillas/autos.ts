// Los ejemplos de una agencia de autos (ALEZZA): compradores argentinos, español rioplatense y voseo.
// 20 contactos: 3 nuevos, 6 hablando con el asistente, 4 con visita, 6 con el dueño (Bruno) y 1 de
// publicidad. Cierres: un «Ha dicho que sí» con seña y dos «No sigue».
//
// Siguen las reglas de agente.md: el asistente pregunta qué auto le interesa y cómo piensa pagarlo, y ofrece
// dos huecos para ver el auto. Nunca da precios ni tasa; pasa a Bruno cuando piden negociar el precio,
// financiación, tasar su auto en permuta o cuando hay un reclamo. Los importes van en «miles» (el motor los
// escala a pesos). Los que llegan de Marketplace empiezan con el mensaje que deja la extensión.
//
// Se usa cuando el negocio tiene el campo `auto_interes` (lo hace `generarGenerico`).

import { esMensajeDeMarketplace, FUENTE_MARKETPLACE } from "../fuente";
import { generarSector } from "../semilla";
import type { AccionSemilla, AnclaSemilla, ConversacionSemilla, DatosSemilla, MensajeGuion, OpcionesSemilla, SemillaGenerada } from "./tipos";

type Extra = Omit<MensajeGuion, "de" | "texto">;

const PLANTILLA: MensajeGuion = { de: "agente", texto: "{plantilla}", plantilla: true };
const c = (texto: string, extra: Extra = {}): MensajeGuion => ({ de: "cliente", texto, ...extra });
const a = (texto: string, extra: Extra = {}): MensajeGuion => ({ de: "agente", texto, ...extra });
/** Lo escribe Bruno desde el panel. */
const tu = (texto: string, extra: Extra = {}): MensajeGuion => ({ de: "agente", texto, manual: true, ...extra });

const visita = (od: number, hora: string): AnclaSemilla => ({ desde: "visita", od, hora });
const creacion = (od: number, hora: string): AnclaSemilla => ({ desde: "creacion", od, hora });

const PAGO = "¿Cómo pensás pagarlo: contado, financiado o entregando tu auto en permuta?";
const CUANDO = "¿Para cuándo podrías venir a verlo?";
const OFERTA = "Te propongo el {hueco1} o el {hueco2}. ¿Cuál te queda mejor?";
const LIBRES = "Te propongo el {libre1} o el {libre2}. ¿Cuál te queda mejor?";
const CONFIRMA = "Hecho, visita reservada para el {hueco}. Si preferís hablar con una persona, decímelo por acá.";
const MP = "Hola, vengo de Marketplace por";

const TIPOS = ["Compra de un auto", "Permuta", "Financiación", "Consulta general"];

function sinRespuesta(): AccionSemilla[] {
  return [{ tipo: "tarea", texto: "Llamar: no contesta al WhatsApp", en: creacion(1, "10:10"), hecha: creacion(2, "12:30") }];
}

/** Los guiones de la agencia, de las etapas más avanzadas a las más nuevas. */
export function conversacionesAutos(): ConversacionSemilla[] {
  return [
    // ---- Con Bruno tras la visita (2) ----

    // Federico: ve el Vento, recibe la propuesta, la acepta y deja la seña.
    {
      canal: "whatsapp", estado: "persona", tipo: TIPOS[0], variante: 1, nombre: "Federico Giménez", dia: -24, hora: "19:40",
      datos: { auto_interes: "Volkswagen Vento 2014", pago: "Contado", plazo: "Este mes" }, elige: 1,
      visita: { desde: "creacion", od: 2, hora: 1 }, cierre: { accion: "si", importe: 13_500, cobrado: 1_500 },
      mensajes: [
        c(`${MP} el Volkswagen Vento 2014`),
        a("¡Hola! {presentacion}" + PAGO),
        c("Contado"),
        a("Perfecto. " + CUANDO),
        c("Esta semana o la que viene, a la tarde"),
        a("Genial. " + OFERTA),
        c("El primero"),
        a(CONFIRMA),
        c("Gracias, ahí estoy. ¿Me podés ir diciendo el valor final?", { en: visita(0, "15:40") }),
        tu("Hola Federico, soy Bruno. Lo vemos en persona, así te muestro todo el auto y cerramos el valor."),
        c("Dale. ¿Me mandás la propuesta por escrito?"),
        tu("Te la dejo por acá: Vento 2014 a $13.500.000 contado. Si te cierra, la seña es de $1.500.000."),
        c("Me cierra. ¿Cómo hago para señarlo?", { en: visita(2, "11:00") }),
        tu("Genial, Federico. Te paso los datos por acá."),
        c("Hecha la transferencia", { en: visita(3, "10:20") }),
        tu("Recibida, gracias. Coordinamos la transferencia del auto."),
      ],
      acciones: [
        { antes: 8, tipo: "persona" },
        { antes: 12, tipo: "ficha", presupuesto: 13_500, nota: "Propuesta enviada el {fecha}", en: visita(1, "10:00") },
        { tipo: "cierre", en: visita(3, "11:00") },
      ],
    },
    // Gastón: ve el Etios, pide el precio por escrito y se decide por otro auto.
    {
      canal: "whatsapp", estado: "persona", tipo: TIPOS[0], variante: 2, nombre: "Gastón", dia: -21, hora: "11:40",
      datos: { auto_interes: "Toyota Etios 2018", pago: "Contado", plazo: "Sin apuro" }, elige: 2,
      visita: { desde: "creacion", od: 2, hora: 1 }, cierre: { accion: "no", motivo: "Ha elegido a otro" },
      mensajes: [
        c("Buenas, ¿tienen el Etios 2018 que vi en la página?"),
        a("¡Buenas! {presentacion}Claro. " + PAGO),
        c("Contado"),
        a("Perfecto. " + CUANDO),
        c("Sin apuro, cuando puedan"),
        a("Genial. " + OFERTA),
        c("El segundo"),
        a(CONFIRMA),
        c("Gracias por la atención. ¿Me pasás el precio final por escrito?", { en: visita(0, "15:40") }),
        tu("Hola Gastón, soy Bruno. Mañana a la mañana te lo mando."),
        c("Estuve viendo y me decidí por otro que vi en otra agencia. Gracias igual", { en: visita(2, "18:10") }),
      ],
      acciones: [
        { antes: 8, tipo: "persona" },
        { antes: 10, tipo: "ficha", presupuesto: 9_800, en: visita(1, "10:30") },
        { tipo: "cierre" },
      ],
    },

    // ---- Pasados a Bruno por el asistente (4) ----

    // Camila: pregunta por financiación; se lo piensa.
    {
      canal: "whatsapp", estado: "persona", tipo: TIPOS[2], variante: 3, nombre: "Camila Rossi", od: -12, hora: "10:30",
      datos: { auto_interes: "Fiat Cronos 2021", pago: "Financiado" }, motivo: "Pregunta por financiación",
      cierre: { accion: "no", motivo: "Se lo ha pensado" },
      mensajes: [
        c(`${MP} el Fiat Cronos 2021`),
        a("¡Hola! {presentacion}" + PAGO),
        c("Financiado. ¿Con cuánto anticipo se puede y en cuántas cuotas?"),
        a("Las condiciones de financiación las define Bruno según cada caso, así que te paso la consulta. Te escribe en cuanto pueda.", { pase: true }),
        tu("Hola Camila, soy Bruno. Trabajamos con financiación según cada caso. ¿Lo vemos por acá o preferís que te llame?"),
        c("Por acá. ¿Qué necesitás de mí?"),
        tu("Con saber el anticipo que tenés pensado me alcanza. Los papeles los vemos en persona, no hace falta mandarlos por acá."),
        c("Tengo como 3 millones. Dejame pensarlo con mi pareja y te aviso", { en: creacion(2, "17:30") }),
        tu("Dale, Camila. Cuando quieras escribinos por acá."),
      ],
      acciones: [{ tipo: "cierre" }],
    },
    // Lucrecia: quiere entregar su auto; Bruno lo tasa en persona.
    {
      canal: "whatsapp", estado: "persona", tipo: TIPOS[1], variante: 4, nombre: "Lucrecia Benítez", od: -4, hora: "21:30",
      datos: { auto_interes: "Peugeot 208 2020", pago: "Permuta", permuta: "Chevrolet Prisma 2016, 80.000 km" },
      motivo: "Entrega un auto en permuta: hay que tasarlo",
      mensajes: [
        c(`${MP} el Peugeot 208 2020`),
        a("¡Hola! {presentacion}" + PAGO),
        c("Quiero entregar mi Prisma"),
        a("Buenísimo. ¿Qué año tiene el Prisma y cuántos kilómetros, más o menos?"),
        c("Es 2016 y tiene unos 80 mil km"),
        a("Perfecto. La tasación del Prisma la hace Bruno, así que te paso la consulta. Te escribe en cuanto pueda.", { pase: true }),
        tu("Hola Lucrecia, soy Bruno. Si podés traer el Prisma esta semana lo veo y te digo el valor al toque."),
        c("Puedo ir el jueves a la tarde"),
        tu("Perfecto, te espero el jueves a las 17."),
      ],
      acciones: [{ tipo: "tarea", texto: "Tasar el Prisma de Lucrecia (jueves 17:00)", vence: { od: 3 } }],
    },
    // Marcelo: pide el último precio.
    {
      canal: "whatsapp", estado: "persona", tipo: TIPOS[0], variante: 5, nombre: "Marcelo Ibáñez", od: -2, hora: "12:15",
      datos: { auto_interes: "Chevrolet Onix 2019", pago: "Contado" }, motivo: "Quiere negociar el precio",
      mensajes: [
        c(`${MP} el Chevrolet Onix 2019. ¿Cuál es el último precio?`),
        a("¡Hola! {presentacion}El precio es el de la publicación y cualquier cambio lo ve Bruno, así que te paso la consulta. Te escribe en cuanto pueda.", { pase: true }),
        tu("Hola Marcelo, soy Bruno. Si venís a verlo lo charlamos en persona. ¿Cuándo podés pasar?"),
        c("Mañana a la tarde puedo"),
      ],
    },
    // Daniela: ya compró un auto y tiene un problema.
    {
      canal: "whatsapp", estado: "persona", tipo: TIPOS[3], variante: 6, nombre: "Daniela", od: -1, hora: "09:50",
      datos: { auto_interes: "Ford Fiesta 2015 (ya lo compró)" }, motivo: "Reclamo por un auto ya comprado",
      mensajes: [
        c("Hola, les compré un auto el mes pasado y ahora hace un ruido en la caja"),
        a("¡Hola! Lamento el problema. {presentacion}Para que lo vean bien, te paso la consulta a Bruno, que te escribe en cuanto pueda.", { pase: true }),
        tu("Hola Daniela, soy Bruno. Traelo el jueves a la mañana y lo revisamos juntos."),
        c("Dale, el jueves a las 10 voy"),
      ],
      acciones: [{ tipo: "tarea", texto: "Revisar la caja del Fiesta de Daniela (jueves 10:00)", vence: { od: 3 } }],
    },

    // ---- Hablando con el asistente (6) ----

    // Pablo: pregunta el precio y pide que no le escriban más.
    {
      canal: "whatsapp", estado: "conversacion", tipo: TIPOS[3], variante: 7, nombre: "Pablo", dia: -17, hora: "13:05",
      datos: { auto_interes: "Volkswagen Gol Trend" },
      mensajes: [
        c("Hola, ¿cuánto sale el Gol Trend?"),
        a("¡Hola! {presentacion}El precio es el de la publicación y cualquier cambio lo ve Bruno. " + PAGO),
        c("Era solo para saber. No me escriban más", { baja: true }),
        a("{baja}"),
      ],
    },
    {
      canal: "whatsapp", estado: "conversacion", tipo: TIPOS[0], variante: 8, nombre: "Tamara", dia: -3, hora: "21:15",
      datos: { auto_interes: "Honda Fit 2017" },
      mensajes: [c(`${MP} el Honda Fit 2017`), a("¡Hola! {presentacion}" + PAGO)],
    },
    {
      canal: "whatsapp", estado: "conversacion", tipo: TIPOS[0], variante: 9, nombre: "Leandro", dia: -7, hora: "16:30",
      datos: { auto_interes: "Volkswagen Gol Trend 2019", pago: "Contado", plazo: "Esta semana" },
      mensajes: [
        c(`${MP} el Volkswagen Gol Trend 2019`),
        a("¡Hola! {presentacion}" + PAGO),
        c("Contado, lo quiero esta semana"),
        a("Perfecto. " + LIBRES),
      ],
    },
    {
      canal: "whatsapp", estado: "conversacion", tipo: TIPOS[3], variante: 10, nombre: "Ailén", dia: -9, hora: "09:45",
      datos: {},
      mensajes: [
        c("Buenas, estoy buscando un auto familiar, ¿qué tienen?"),
        a("¡Buenas! {presentacion}Para ayudarte, contame qué auto te interesa o qué buscás: tamaño, año, combustible."),
        c("Algo para 5 personas, no muy viejo, nafta o GNC"),
        a("Buenísimo. " + PAGO),
      ],
    },
    {
      canal: "whatsapp", estado: "conversacion", tipo: TIPOS[0], variante: 11, nombre: "Matías", dia: -5, hora: "18:20",
      datos: { auto_interes: "Toyota Hilux 2015", pago: "Contado", plazo: "El mes que viene" },
      mensajes: [
        c(`${MP} la Toyota Hilux 2015`),
        a("¡Hola! {presentacion}" + PAGO),
        c("Contado, pero la necesito para el mes que viene"),
        a("Perfecto. " + LIBRES),
      ],
    },
    {
      canal: "whatsapp", estado: "conversacion", tipo: TIPOS[0], variante: 12, nombre: "Rocío", dia: -2, hora: "11:05",
      datos: { auto_interes: "Citroën C3 2018" },
      mensajes: [
        c(`${MP} el Citroën C3 2018`),
        a("¡Hola! {presentacion}" + PAGO),
        c("Todavía no sé, primero quiero verlo"),
        a("Sin problema. " + CUANDO),
      ],
    },

    // ---- Con visita (4) ----

    {
      canal: "whatsapp", estado: "visita", tipo: TIPOS[0], variante: 13, nombre: "Nicolás Arce", dia: -5, hora: "20:10",
      datos: { auto_interes: "Chevrolet Onix 2019", pago: "Contado", plazo: "Esta semana" }, elige: 1, visita: { od: 1, hora: 0 }, acciones: [],
      mensajes: [
        c(`${MP} el Chevrolet Onix 2019`),
        a("¡Hola! {presentacion}" + PAGO),
        c("Contado"),
        a("Perfecto. " + CUANDO),
        c("Esta semana, si puedo"),
        a("Genial. " + OFERTA),
        c("El primero"),
        a(CONFIRMA),
        c("Gracias, ahí estoy"),
        a("¡A vos! Cualquier cosa, escribime por acá."),
      ],
    },
    {
      canal: "whatsapp", estado: "visita", tipo: TIPOS[0], variante: 14, nombre: "Julieta Pereyra", dia: -4, hora: "12:40",
      datos: { auto_interes: "Ford EcoSport 2017", pago: "Contado", plazo: "Sin apuro" }, elige: 2, visita: { od: 0, hora: 2 }, acciones: [],
      mensajes: [
        c(`${MP} la Ford EcoSport 2017`),
        a("¡Hola! {presentacion}" + PAGO),
        c("Contado, tengo todo ahorrado"),
        a("Perfecto. " + CUANDO),
        c("Sin apuro, mejor por la tarde"),
        a("Genial. " + OFERTA),
        c("El segundo"),
        a(CONFIRMA),
      ],
    },
    {
      canal: "whatsapp", estado: "visita", tipo: TIPOS[0], variante: 15, nombre: "Ramiro Villalba", dia: -2, hora: "10:15",
      datos: { auto_interes: "Renault Kwid 2022", pago: "Contado", plazo: "Este mes" }, elige: 2, visita: { od: 2, hora: 1 }, acciones: [],
      mensajes: [
        c(`${MP} el Renault Kwid 2022`),
        a("¡Hola! {presentacion}" + PAGO),
        c("Contado, con mis ahorros. Es mi primer auto"),
        a("¡Qué bueno, felicitaciones! " + CUANDO),
        c("Cualquier día después de las 18"),
        a("Genial. " + OFERTA),
        c("El segundo"),
        a(CONFIRMA),
        c("Perfecto, gracias"),
        a("¡A vos! Cualquier cosa, escribime por acá."),
      ],
    },
    {
      canal: "whatsapp", estado: "visita", tipo: TIPOS[0], variante: 16, nombre: "Silvana Moyano", dia: -1, hora: "17:50",
      datos: { auto_interes: "Volkswagen Amarok 2016", pago: "Contado", plazo: "La semana que viene" }, elige: 1, visita: { od: 3, hora: 2 }, acciones: [],
      mensajes: [
        c(`${MP} la Volkswagen Amarok 2016`),
        a("¡Hola! {presentacion}" + PAGO),
        c("Contado"),
        a("Perfecto. " + CUANDO),
        c("La semana que viene"),
        a("Genial. " + OFERTA),
        c("El primero"),
        a(CONFIRMA),
      ],
    },

    // ---- Nuevos (3): del formulario, sin respuesta ----

    { canal: "formulario", estado: "nuevo", tipo: "nuevo", variante: 1, nombre: "Sebastián Quiroga", dia: -19, hora: "22:05", zona: "Centro", datos: {}, mensajes: [PLANTILLA], acciones: sinRespuesta() },
    { canal: "formulario", estado: "nuevo", tipo: "nuevo", variante: 2, nombre: "Magalí Sosa", dia: -9, hora: "14:10", zona: "Güemes", datos: {}, mensajes: [PLANTILLA], acciones: sinRespuesta() },
    { canal: "formulario", estado: "nuevo", tipo: "nuevo", variante: 3, nombre: "Brenda Ledesma", dia: -2, hora: "21:30", zona: "Centro", datos: {}, mensajes: [PLANTILLA], acciones: [] },

    // ---- Publicidad (1): una agencia de marketing; el asistente contesta una vez y lo marca ----

    {
      canal: "whatsapp", estado: "spam", tipo: "spam", variante: 1, nombre: "Impulsa Marketing", dia: -13, hora: "10:50",
      datos: {}, motivo: "Publicidad de una agencia de marketing",
      mensajes: [
        c("¡Hola! Somos Impulsa, una agencia de marketing digital. Armamos tus publicaciones y campañas para vender más autos. ¿Hablamos 10 minutos?"),
        a("¡Hola! {presentacion}Gracias por escribirnos, pero ahora mismo no nos interesa. ¡Que tengas un buen día!"),
      ],
    },
  ];
}

export function datosAutos(): DatosSemilla {
  return {
    semilla: 20_261_206,
    nombres: { formulario: ["Lautaro Díaz", "Milagros Torres", "Agustina Paz"], whatsapp: ["Facu", "Cande", "Nacho"] },
    zonas: ["Centro", "Güemes", "Constitución"],
    servicios: TIPOS.map((t) => ({ tipo: t, etiqueta: t, rango: [0, 0] as [number, number], datos: {} })),
    conversaciones: conversacionesAutos(),
    cuotas: { nuevo: 3, conversacion: 6, visita: 4, persona: 6, spam: 1 },
    tareas: [],
    notas: [],
    fuentes: { campana: "", anuncio: "" },
    prefijoTelefono: "5492234",
  };
}

/** El generador de la agencia de autos: teléfonos argentinos y, para quien llega por el enlace de Marketplace, ese origen. */
export function generarAutos(o: OpcionesSemilla, ahora: Date): SemillaGenerada {
  const s = generarSector(datosAutos(), o, ahora);
  for (const lead of Object.values(s.leads)) {
    delete lead.fuente;
    const primero = lead.mensajes.find((m) => m.de === "cliente");
    if (esMensajeDeMarketplace(primero?.texto)) lead.fuente = { ...FUENTE_MARKETPLACE };
  }
  return s;
}
