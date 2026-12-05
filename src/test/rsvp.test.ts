import { describe, expect, it } from "vitest";

import { resumirConfirmacoes, rsvpSchema } from "@/lib/rsvp";

const valid = {
  nome: " Ana Lima ",
  email: "ana@email.com",
  situacao: "Estarei presente",
  acompanhantes: 2,
  recado: " Sem glúten ",
  numero: "123",
};

describe("rsvpSchema", () => {
  it("accepts what the invitation sends and trims it", () => {
    expect(rsvpSchema.parse(valid)).toEqual({ ...valid, nome: "Ana Lima", recado: "Sem glúten" });
  });

  it("refuses more than 4 companions, an unknown answer or a bad e-mail", () => {
    expect(rsvpSchema.safeParse({ ...valid, acompanhantes: 5 }).success).toBe(false);
    expect(rsvpSchema.safeParse({ ...valid, situacao: "Talvez" }).success).toBe(false);
    expect(rsvpSchema.safeParse({ ...valid, email: "ana" }).success).toBe(false);
    expect(rsvpSchema.safeParse({ ...valid, nome: "  " }).success).toBe(false);
  });
});

describe("resumirConfirmacoes", () => {
  it("counts companions only for guests who will attend", () => {
    expect(
      resumirConfirmacoes([
        { situacao: "Estarei presente", acompanhantes: 2 },
        { situacao: "Estarei presente", acompanhantes: 0 },
        { situacao: "Não poderei ir", acompanhantes: 3 },
      ]),
    ).toEqual({ respostas: 3, confirmados: 2, ausentes: 1, pessoas: 4 });
  });
});
