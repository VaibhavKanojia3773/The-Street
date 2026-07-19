import type { Metadata } from "next";
import { CardLanding } from "./CardLanding";

type SP = Promise<Record<string, string | string[] | undefined>>;

function str(v: string | string[] | undefined, d = ""): string {
  return (Array.isArray(v) ? v[0] : v) ?? d;
}

export async function generateMetadata({ searchParams }: { searchParams: SP }): Promise<Metadata> {
  const sp = await searchParams;
  const qs = new URLSearchParams();
  for (const k of ["n", "h", "s", "t", "r", "w", "l", "rk"]) qs.set(k, str(sp[k]));
  const ogUrl = `/api/og?${qs.toString()}`;
  const name = str(sp.n, "A trader");
  const school = str(sp.s, "The Street");
  const title = `${name} on The Street`;
  const description = `${school} · can you beat them? Trade mock money and duel your friends.`;
  return {
    title,
    description,
    openGraph: { title, description, images: [{ url: ogUrl, width: 1200, height: 630 }], type: "website" },
    twitter: { card: "summary_large_image", title, description, images: [ogUrl] },
  };
}

export default async function CardPage({ searchParams }: { searchParams: SP }) {
  const sp = await searchParams;
  return (
    <CardLanding
      name={str(sp.n, "A Trader")}
      handle={str(sp.h, "@trader")}
      school={str(sp.s, "The Street")}
      tier={str(sp.t, "paper")}
      weekReturn={parseFloat(str(sp.r, "0"))}
      wins={parseInt(str(sp.w, "0"))}
      losses={parseInt(str(sp.l, "0"))}
      rank={parseInt(str(sp.rk, "0"))}
    />
  );
}
