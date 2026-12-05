import { z } from "zod";

export const SITUACAO_PRESENTE = "Estarei presente";
export const SITUACAO_AUSENTE = "Não poderei ir";

// Mirrors the checks the invitation runs in the browser, so nothing it accepts is refused here.
export const rsvpSchema = z.object({
  nome: z
    .string()
    .trim()
    .min(1)
    .transform((s) => s.slice(0, 200)),
  email: z
    .string()
    .trim()
    .max(320)
    .regex(/^\S+@\S+\.\S+$/),
  situacao: z.enum([SITUACAO_PRESENTE, SITUACAO_AUSENTE]),
  acompanhantes: z.number().int().min(0).max(4),
  recado: z
    .string()
    .optional()
    .transform((s) => (s ?? "").trim().slice(0, 2000)),
  numero: z.string().regex(/^\d{3}$/),
});

export type Confirmacao = {
  id: string;
  nome: string;
  email: string;
  situacao: string;
  acompanhantes: number;
  recado: string;
  numero: string;
  created_at: string;
};

// People expected = each guest who confirmed plus the companions they declared.
export function resumirConfirmacoes(rows: Pick<Confirmacao, "situacao" | "acompanhantes">[]) {
  const presentes = rows.filter((r) => r.situacao === SITUACAO_PRESENTE);
  return {
    respostas: rows.length,
    confirmados: presentes.length,
    ausentes: rows.length - presentes.length,
    pessoas: presentes.reduce((total, r) => total + 1 + r.acompanhantes, 0),
  };
}
