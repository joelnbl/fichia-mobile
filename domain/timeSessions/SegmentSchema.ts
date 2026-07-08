import { z } from "zod";

const TIME_PATTERN = /^([01]\d|2[0-3]):[0-5]\d$/;

export const SegmentSchema = z.object({
  start: z
    .string()
    .regex(TIME_PATTERN, { message: "La hora de entrada no es válida." }),
  end: z
    .string()
    .regex(TIME_PATTERN, { message: "La hora de salida no es válida." }),
});
