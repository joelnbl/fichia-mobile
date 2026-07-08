import { z } from "zod";

// El input type="time" del web garantizaba el formato HH:mm gratis.
// En mobile el usuario teclea texto libre, así que sí necesitamos validarlo.
const TIME_PATTERN = /^([01]\d|2[0-3]):[0-5]\d$/;

export const SegmentSchema = z.object({
  start: z
    .string()
    .regex(TIME_PATTERN, { message: "La hora de entrada no es válida." }),
  end: z
    .string()
    .regex(TIME_PATTERN, { message: "La hora de salida no es válida." }),
});
