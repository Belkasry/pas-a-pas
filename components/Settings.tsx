"use client";
import { useRef, useState } from "react";
import { back } from "@/lib/hooks";
import { exportFile, parseBackup, resetAll, resetToday, restore, update, type State } from "@/lib/store";
import { Icon, Sheet } from "./ui";

type Ask = { kind: "today" } | { kind: "all" } | { kind: "restore"; saved: string; state: State };

const frDate = (d: string) => new Date(`${d}T12:00`).toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric" });

export function Settings({ state }: { state: State }) {
  const [ask, setAsk] = useState<Ask | null>(null);
  const [notice, setNotice] = useState("");
  const input = useRef<HTMLInputElement>(null);

  const save = async () => {
    const file = exportFile(state);
    // On a phone, the share sheet lets her keep it in Files or send it to someone.
    if (window.matchMedia("(pointer: coarse)").matches && navigator.canShare?.({ files: [file] })) {
      try {
        await navigator.share({ files: [file], title: "Pas à pas" });
        setNotice("Copie enregistrée.");
        return;
      } catch (e) {
        if (e instanceof DOMException && e.name === "AbortError") return;
      }
    }
    const url = URL.createObjectURL(file);
    const a = document.createElement("a");
    a.href = url;
    a.download = file.name;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 10_000);
    setNotice("Copie enregistrée dans tes téléchargements.");
  };

  const pick = async (file: File | undefined) => {
    if (!file) return;
    const found = file.size < 2_000_000 ? parseBackup(await file.text()) : null;
    if (found) setAsk({ kind: "restore", ...found });
    else setNotice("Ce fichier n’est pas une copie de Pas à pas. Rien n’a été modifié.");
  };

  const confirm = () => {
    if (ask?.kind === "today") {
      resetToday();
      setNotice("La journée d’aujourd’hui est remise à zéro.");
    } else if (ask?.kind === "all") {
      resetAll();
      setNotice("Tout est effacé. Tu repars de la phase 1.");
    } else if (ask?.kind === "restore") {
      restore(ask.state);
      setNotice("Ta progression est revenue.");
    }
    setAsk(null);
  };

  return (
    <main className="page settings">
      <header className="bar"><button className="round" onClick={back} aria-label="Retour"><Icon name="back" /></button></header>
      <h1>Réglages</h1>

      <section>
        <button className="setting" role="switch" aria-checked={state.voice} onClick={() => update((s) => ({ voice: !s.voice }))}>
          <span>Voix et sons<small>Pour suivre la séance sans regarder l’écran</small></span>
          <span className="switch"><i /></span>
        </button>
        <div>
          <span id="theme">Affichage</span>
          <div className="choice" role="radiogroup" aria-labelledby="theme">
            {([["auto", "Auto"], ["light", "Clair"], ["dark", "Sombre"]] as const).map(([v, label]) => (
              <button key={v} role="radio" aria-checked={state.theme === v} onClick={() => update(() => ({ theme: v }))}>{label}</button>
            ))}
          </div>
        </div>
      </section>

      <section>
        <h2>Ma progression</h2>
        <p className="soft">Tout s’enregistre automatiquement sur ce téléphone. Garde une copie si tu changes de téléphone ou si tu vides ton navigateur.</p>
        <button className="plain" onClick={save}>Enregistrer une copie</button>
        <button className="plain" onClick={() => input.current?.click()}>Restaurer une copie</button>
        <input ref={input} type="file" accept=".json,application/json" hidden onChange={(e) => { void pick(e.target.files?.[0]); e.target.value = ""; }} />
        <p className="notice" role="status">{notice}</p>
      </section>

      <section>
        <h2>Remettre à zéro</h2>
        <button className="plain" onClick={() => setAsk({ kind: "today" })}>Effacer la journée d’aujourd’hui</button>
        <button className="plain danger" onClick={() => setAsk({ kind: "all" })}>Tout effacer</button>
      </section>

      <Sheet open={ask !== null} onClose={() => setAsk(null)} label="Confirmer">
        <h2>{ask?.kind === "restore" ? "Restaurer cette copie ?" : ask?.kind === "all" ? "Tout effacer ?" : "Effacer aujourd’hui ?"}</h2>
        <p>
          {ask?.kind === "restore" ? `Elle date du ${frDate(ask.saved)}. Elle remplacera la progression actuelle de ce téléphone.`
            : ask?.kind === "all" ? "Tes exercices, tes records, tes séances de kiné et ta phase seront effacés. C’est définitif, sauf si tu as enregistré une copie."
            : "Les exercices cochés aujourd’hui seront décochés. Le reste ne change pas."}
        </p>
        <button className={ask?.kind === "all" ? "cta danger" : "cta"} onClick={confirm}>{ask?.kind === "restore" ? "Restaurer" : ask?.kind === "all" ? "Oui, tout effacer" : "Effacer aujourd’hui"}</button>
        <button className="quiet" onClick={() => setAsk(null)}>Annuler</button>
      </Sheet>
    </main>
  );
}
