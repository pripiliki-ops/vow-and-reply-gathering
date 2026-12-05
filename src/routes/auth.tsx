import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";

import { lovable } from "@/integrations/lovable";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/auth")({
  head: () => ({
    meta: [
      { title: "Entrar · Painel dos noivos" },
      { name: "description", content: "Acesso dos noivos ao painel do convite." },
      { name: "robots", content: "noindex" },
      { property: "og:title", content: "Entrar · Painel dos noivos" },
      { property: "og:description", content: "Acesso dos noivos ao painel do convite." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: AuthPage,
});

function AuthPage() {
  const navigate = useNavigate();
  const [erro, setErro] = useState("");
  const [entrando, setEntrando] = useState(false);

  // Already signed in (or just back from Google): go straight to the panel.
  useEffect(() => {
    void supabase.auth.getSession().then(({ data }) => {
      if (data.session) void navigate({ to: "/painel", replace: true });
    });
  }, [navigate]);

  async function entrarComGoogle() {
    setErro("");
    setEntrando(true);
    const result = await lovable.auth.signInWithOAuth("google", {
      redirect_uri: `${window.location.origin}/auth`,
      extraParams: { prompt: "select_account" },
    });
    if (result.redirected) return;
    setEntrando(false);
    if (result.error) {
      setErro("Não foi possível entrar. Tente novamente.");
      return;
    }
    void navigate({ to: "/painel", replace: true });
  }

  return (
    <main className="flex min-h-screen flex-col justify-between bg-background px-[22px] py-7 text-foreground">
      <div className="mx-auto flex w-full max-w-[560px] justify-between border-b border-border pb-2 font-sans text-[13px] text-muted-foreground">
        <span>Edição Nº 1</span>
        <span>Andrade Ribeiro</span>
      </div>

      <div className="mx-auto w-full max-w-[560px]">
        <h1 className="text-[clamp(46px,13vw,68px)] leading-[0.95] font-medium tracking-[-0.035em]">
          Painel dos noivos
        </h1>
        <p className="mt-6 max-w-[26ch] text-[22px] leading-[1.3]">
          Recados e lista de presença enviados pelo convite.
        </p>

        <button
          type="button"
          onClick={entrarComGoogle}
          disabled={entrando}
          className="mt-9 flex h-12 w-full items-center justify-center gap-[10px] border border-[#747775] bg-white px-3 font-sans text-sm font-medium text-[#1F1F1F] disabled:opacity-60"
        >
          <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24">
            <path
              fill="#4285F4"
              d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58v3h3.86c2.26-2.09 3.56-5.17 3.56-8.82z"
            />
            <path
              fill="#34A853"
              d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96H1.29v3.09C3.26 21.3 7.31 24 12 24z"
            />
            <path
              fill="#FBBC05"
              d="M5.27 14.29c-.25-.72-.38-1.49-.38-2.29s.14-1.57.38-2.29V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.98-3.09z"
            />
            <path
              fill="#EA4335"
              d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.98 3.09c.95-2.85 3.6-4.96 6.73-4.96z"
            />
          </svg>
          Continuar com Google
        </button>
        <p role="alert" className="mt-3 min-h-5 font-sans text-[15px] font-medium text-destructive">
          {erro}
        </p>
      </div>

      <p className="mx-auto w-full max-w-[560px] font-sans text-[13px] text-muted-foreground">
        Acesso reservado aos noivos.
      </p>
    </main>
  );
}
