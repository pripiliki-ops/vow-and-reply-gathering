import { useQueryClient, useSuspenseQuery } from "@tanstack/react-query";
import {
  createFileRoute,
  useNavigate,
  useRouter,
  type ErrorComponentProps,
} from "@tanstack/react-router";

import { supabase } from "@/integrations/supabase/client";
import { painelQuery } from "@/lib/painel";
import { SITUACAO_PRESENTE, resumirConfirmacoes } from "@/lib/rsvp";

export const Route = createFileRoute("/_authenticated/painel")({
  head: () => ({
    meta: [
      { title: "Painel dos noivos · Andrade Ribeiro" },
      { name: "description", content: "Recados e lista de presença do convite." },
      { name: "robots", content: "noindex" },
      { property: "og:title", content: "Painel dos noivos · Andrade Ribeiro" },
      { property: "og:description", content: "Recados e lista de presença do convite." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  loader: ({ context }) => context.queryClient.ensureQueryData(painelQuery),
  component: Painel,
  errorComponent: PainelErro,
  notFoundComponent: () => <Aviso titulo="Página não encontrada" />,
});

const dataHora = new Intl.DateTimeFormat("pt-BR", {
  day: "2-digit",
  month: "2-digit",
  year: "numeric",
  hour: "2-digit",
  minute: "2-digit",
});

const meta = "font-sans text-[13px] leading-[1.35] text-muted-foreground tabular-nums";
const botao =
  "border border-border px-3 py-2 font-sans text-sm font-medium transition-colors hover:bg-primary hover:text-primary-foreground disabled:opacity-50";

function useSair() {
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  return async () => {
    await queryClient.cancelQueries();
    queryClient.clear();
    await supabase.auth.signOut();
    void navigate({ to: "/auth", replace: true });
  };
}

function Aviso({ titulo, children }: { titulo: string; children?: React.ReactNode }) {
  return (
    <main className="flex min-h-screen items-center bg-background px-[22px] text-foreground">
      <div className="mx-auto w-full max-w-[560px]">
        <h1 className="text-[46px] leading-[0.95] font-medium tracking-[-0.035em]">{titulo}</h1>
        {children}
      </div>
    </main>
  );
}

function PainelErro({ reset }: ErrorComponentProps) {
  const router = useRouter();
  return (
    <Aviso titulo="O painel não carregou">
      <p className="mt-5 text-xl">Tente novamente em instantes.</p>
      <button
        type="button"
        className={`${botao} mt-6`}
        onClick={() => {
          void router.invalidate();
          reset();
        }}
      >
        Tentar de novo
      </button>
    </Aviso>
  );
}

function Painel() {
  const { data, refetch, isFetching } = useSuspenseQuery(painelQuery);
  const sair = useSair();

  if (!data.temAcesso) {
    return (
      <Aviso titulo="Esta conta não tem acesso">
        <p className="mt-5 text-xl leading-[1.35]">
          Você entrou como {data.email}. O painel é reservado ao e-mail dos noivos.
        </p>
        <button type="button" className={`${botao} mt-6`} onClick={sair}>
          Sair e entrar com outra conta
        </button>
      </Aviso>
    );
  }

  const lista = data.confirmacoes;
  const resumo = resumirConfirmacoes(lista);
  const recados = lista.filter((c) => c.recado !== "");
  const numeros: [string, number][] = [
    ["Respostas", resumo.respostas],
    ["Confirmados", resumo.confirmados],
    ["Não poderão ir", resumo.ausentes],
    ["Pessoas esperadas", resumo.pessoas],
  ];

  return (
    <div className="min-h-screen bg-background text-foreground">
      <header className="sticky top-0 z-10 border-b border-border bg-background">
        <div className="mx-auto grid max-w-[1040px] grid-cols-[minmax(0,1fr)_auto] items-center gap-3 px-[22px] py-2">
          <div className="min-w-0">
            <b className="block font-sans text-sm font-semibold">Edição Nº 1 · Painel dos noivos</b>
            <span className={`${meta} block truncate`}>{data.email}</span>
          </div>
          <div className="flex shrink-0 gap-2">
            {/* Plain link on purpose: "/" is the invitation document, outside the React app. */}
            <a href="/" className={`${botao} hidden sm:block`}>
              Ver convite
            </a>
            <button type="button" className={botao} onClick={sair}>
              Sair
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-[1040px] px-[22px] pt-12 pb-24">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <h1 className="text-[clamp(46px,9vw,68px)] leading-[0.95] font-medium tracking-[-0.035em]">
            Assinaturas
          </h1>
          <button
            type="button"
            className={botao}
            disabled={isFetching}
            onClick={() => void refetch()}
          >
            {isFetching ? "Atualizando…" : "Atualizar"}
          </button>
        </div>

        <dl className="mt-8 grid grid-cols-2 border-t border-l border-border lg:grid-cols-4">
          {numeros.map(([rotulo, valor], i) => (
            <div
              key={rotulo}
              className={`flex min-h-[130px] flex-col justify-between border-r border-b border-border p-[14px] ${
                i === 3 ? "bg-accent text-accent-foreground" : ""
              }`}
            >
              <dt className={i === 3 ? "font-sans text-[13px] text-white/85" : meta}>{rotulo}</dt>
              <dd className="text-[56px] leading-[0.9] font-medium tracking-[-0.04em] tabular-nums">
                {valor}
              </dd>
            </div>
          ))}
        </dl>

        <section className="mt-16" aria-labelledby="presenca">
          <div className="flex items-baseline justify-between border-b border-border pb-2">
            <h2 id="presenca" className="text-[30px] font-medium tracking-[-0.02em]">
              Lista de presença
            </h2>
            <span className={meta}>{lista.length}</span>
          </div>
          {lista.length === 0 ? (
            <p className="py-8 text-xl text-muted-foreground">
              Nenhuma resposta ainda. Elas aparecem aqui assim que um convidado confirmar pelo
              convite.
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[720px] border-collapse text-left text-[18px]">
                <thead>
                  <tr className={meta}>
                    {["Nº", "Nome", "E-mail", "Situação", "Acomp.", "Recebido em"].map((h) => (
                      <th key={h} scope="col" className="py-3 pr-4 font-normal">
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {lista.map((c) => (
                    <tr key={c.id} className="border-t border-border align-baseline">
                      <td className={`${meta} py-3 pr-4`}>{c.numero}</td>
                      <td className="py-3 pr-4 font-medium">{c.nome}</td>
                      <td className="py-3 pr-4 font-sans text-[15px] break-all">{c.email}</td>
                      <td
                        className={`py-3 pr-4 ${
                          c.situacao === SITUACAO_PRESENTE ? "" : "text-muted-foreground"
                        }`}
                      >
                        {c.situacao}
                      </td>
                      <td className="py-3 pr-4 tabular-nums">{c.acompanhantes}</td>
                      <td className={`${meta} py-3 whitespace-nowrap`}>
                        {dataHora.format(new Date(c.created_at))}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        <section className="mt-16" aria-labelledby="recados">
          <div className="flex items-baseline justify-between border-b border-border pb-2">
            <h2 id="recados" className="text-[30px] font-medium tracking-[-0.02em]">
              Recados
            </h2>
            <span className={meta}>{recados.length}</span>
          </div>
          {recados.length === 0 ? (
            <p className="py-8 text-xl text-muted-foreground">Nenhum recado ainda.</p>
          ) : (
            <ul>
              {recados.map((c) => (
                <li key={c.id} className="border-b border-border py-5">
                  <p className="text-[22px] leading-[1.35] whitespace-pre-wrap">{c.recado}</p>
                  <p className={`${meta} mt-2`}>
                    {c.nome} · {dataHora.format(new Date(c.created_at))}
                  </p>
                </li>
              ))}
            </ul>
          )}
        </section>
      </main>
    </div>
  );
}
