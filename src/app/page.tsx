"use client";

import SplitText from "@/components/SplitText";

export default function Home() {
  return (
    <main className="h-screen mt-20 bg-slate-50">
      <section className="flex mt-10 justify-center flex-col items-center">
        <SplitText text="Cari Kosan di Jember Tanpa Ribet." className="text-4xl font-semibold text-center" delay={150} duration={1.8} ease="power3.out(1, 0.3)" splitType="words" from={{ opacity: 0, y: 40 }} to={{ opacity: 1, y: 0 }} threshold={0.1} rootMargin="-100px" textAlign="center"/>
        <SplitText text="Temukan kos impian dekat kampusmu!" className="text-md font-light tracking-widest text-center " delay={150} duration={1.8} ease="power3.out(1, 0.3)" splitType="lines" from={{ opacity: 0, y: 40 }} to={{ opacity: 1, y: 0 }} threshold={0.1} rootMargin="-100px" textAlign="center"/>
        <input type="text" />
      </section>
    </main>
  );
}
