// Modified for H Rede on 2026-12-15. Based on Rakazo, Apache-2.0.

/** The empty-thread hero from the screen spec. The clock is the viewer's, not the frozen mock time. */
export function HRedeHero() {
  const now = new Date();
  const time = now.toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" });
  return (
    <div className="mx-auto grid justify-items-center px-4 pt-2 pb-4 text-center">
      <img src="/brand/h-orb.svg" alt="" className="h-rede-orb size-32 max-[600px]:size-[104px]" />
      <h1 className="mt-1.5 font-sans text-[28px] leading-[34px] font-bold tracking-[-0.03em] max-[600px]:text-2xl max-[600px]:leading-[30px]">
        Bom dia. Eu sou o H.
      </h1>
      <p className="h-rede-muted mt-1.5 text-[12px] leading-4 font-medium tracking-[0.02em]">
        Hoje, {time}
      </p>
    </div>
  );
}
