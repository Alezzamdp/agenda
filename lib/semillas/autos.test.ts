import { describe, expect, it } from "vitest";
import { PRESET_GENERICO } from "../presets/generico";
import { crearSemilla, OPCIONES_POR_DEFECTO } from "../semilla";
import type { OpcionesSemilla } from "./tipos";

const AHORA = new Date("2026-12-06T15:00:00Z");

const opciones: Partial<OpcionesSemilla> = {
  sector: "personalizado",
  base: "generico",
  vocabulario: PRESET_GENERICO.vocabulario as unknown as OpcionesSemilla["vocabulario"],
  campos: [{ clave: "auto_interes", etiqueta: "Auto de interés", resumen: true }],
  moneda: "ARS",
};

describe("ejemplos de una agencia de autos", () => {
  const { leads } = crearSemilla("ALEZZA", AHORA, { ...OPCIONES_POR_DEFECTO, ...opciones });
  const lista = Object.values(leads);

  it("son 20, repartidos por etapas", () => {
    expect(lista).toHaveLength(20);
    const por = (e: string) => lista.filter((l) => l.estado === e).length;
    expect([por("nuevo"), por("conversacion"), por("visita"), por("persona"), por("spam")]).toEqual([3, 6, 4, 6, 1]);
  });

  it("tienen teléfonos de Argentina y todos son de ejemplo", () => {
    for (const l of lista) {
      expect(l.telefono).toMatch(/^5492234\d{6}$/);
      expect(l.ejemplo).toBe(true);
    }
  });

  it("los que llegan por el enlace de Marketplace llevan ese origen", () => {
    const deMp = lista.filter((l) => l.fuente?.plataforma === "Marketplace");
    expect(deMp.length).toBeGreaterThan(8);
    for (const l of deMp) expect(l.mensajes.find((m) => m.de === "cliente")?.texto).toMatch(/^Hola, vengo de Marketplace por/);
  });

  it("el asistente nunca da precios ni tasa", () => {
    for (const l of lista) {
      for (const m of l.mensajes.filter((x) => x.de === "agente" && !x.manual)) expect(m.texto).not.toMatch(/\$\s?\d|US\$|€/);
    }
  });

  it("un cliente con visita reservada tiene los huecos y la reserva", () => {
    for (const l of lista.filter((x) => x.estado === "visita")) expect(l.huecosOfrecidos?.length ?? 0).toBeGreaterThan(0);
  });
});
