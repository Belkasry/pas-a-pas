"use client";
import Image from "next/image";
import { useEffect, useState } from "react";
import { EXERCISES, inPhase, PHASES, type Exercise, type Phase } from "@/lib/program";
import { back, go, useRoute } from "@/lib/hooks";
import { countToday, dayKey, holdTarget, lastDays, streak, toggleDone, update, useStore, type State } from "@/lib/store";
import { HoldTimer, Player } from "./Player";
import { Settings } from "./Settings";
import { Demo, Icon, Sheet } from "./ui";

export function App() {
  const state = useStore();
  const route = useRoute();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [route]);

  const theme = state?.theme ?? "auto";
  useEffect(() => {
    if (theme === "auto") delete document.documentElement.dataset.theme;
    else document.documentElement.dataset.theme = theme;
  }, [theme]);

  if (!state) return <main className="page" aria-busy="true" />;

  const [view, id] = route.split("/");
  const ex = EXERCISES.find((e) => e.id === id && e.phase <= state.phase);
  if (view === "seance") return <Player key="all" list={inPhase(state.phase)} state={state} />;
  if (ex && view === "faire") return <Player key={ex.id} list={[ex]} state={state} />;
  if (ex && view === "record" && ex.mode.kind === "hold") return <HoldTimer key={ex.id} ex={ex} state={state} />;
  if (ex && view === "exercice") return <ExercisePage ex={ex} state={state} />;

  if (view === "reglages") return <Settings state={state} />;

  const tab = view === "programme" || view === "suivi" ? view : "";
  return (
    <>
      {tab === "" && <Today state={state} />}
      {tab === "programme" && <Programme state={state} />}
      {tab === "suivi" && <Tracking state={state} />}
      <nav className="tabs">
        {([["", "home", "Aujourd’hui"], ["programme", "list", "Programme"], ["suivi", "chart", "Suivi"]] as const).map(([path, icon, label]) => (
          <button key={path} aria-current={tab === path ? "page" : undefined} onClick={() => go(path, true)}>
            <Icon name={icon} />{label}
          </button>
        ))}
      </nav>
    </>
  );
}

/* ---------- Aujourd'hui ---------- */

function Today({ state }: { state: State }) {
  const [alert, setAlert] = useState(false);
  const list = inPhase(state.phase);
  const done = list.filter((e) => countToday(state, e.id) > 0).length;
  const days = streak(state);
  const hour = new Date().getHours();
  return (
    <main className="page home">
      <header className="hero">
        <Image src="/illustrations/accueil.webp" alt="" fill preload sizes="(max-width: 520px) 100vw, 520px" />
        <svg className="steam" viewBox="0 0 40 80" aria-hidden><path d="M14 76C4 60 26 50 16 34C8 20 22 14 18 4" /><path d="M26 76C18 62 36 52 27 38C20 26 32 18 28 10" /></svg>
        <div>
          <h1>{hour < 5 || hour >= 18 ? "Bonsoir" : "Bonjour"}</h1>
          <p>{days > 1 ? `${days} jours de suite` : done ? "Bien joué pour aujourd’hui" : "On y va doucement"}</p>
        </div>
        <button className="round" onClick={() => go("reglages")} aria-label="Réglages"><Icon name="gear" /></button>
      </header>

      <button className="cta session" onClick={() => go("seance")}>
        <span className="cta-icon"><Icon name="play" size={30} /></span>
        <span>Séance du jour<small>{list.length} exercices guidés à la suite</small></span>
      </button>

      <section>
        <div className="row-head"><h2>Aujourd’hui</h2><span>{done} sur {list.length}</span></div>
        <ExerciseList list={list} state={state} />
      </section>

      <button className="flag" onClick={() => setAlert(true)}>
        <Icon name="alert" size={28} /><span><b>Les signes qui doivent alerter</b>Mollet gonflé, essoufflement…</span><Icon name="next" />
      </button>

      <p className="disclaimer">Cette application accompagne tes séances de kiné, elle ne les remplace pas. En cas de doute, c’est l’avis de ton kiné ou de ton médecin qui compte.</p>

      <Sheet open={alert} onClose={() => setAlert(false)} label="Les signes qui doivent alerter">
        <h2>Consulte tout de suite si</h2>
        <ul className="signs">
          <li>ton mollet devient <b>gonflé, chaud ou douloureux</b></li>
          <li>tu as <b>du mal à respirer</b></li>
        </ul>
        <p>Après plusieurs semaines de plâtre, un caillot peut se former dans la jambe. C’est rare, mais ça ne peut pas attendre le prochain rendez-vous.</p>
        <p><b>Si tu respires mal, appelle les urgences immédiatement.</b></p>
        <button className="cta" onClick={() => setAlert(false)}>J’ai compris</button>
      </Sheet>
    </main>
  );
}

function ExerciseList({ list, state }: { list: Exercise[]; state: State }) {
  return (
    <ul className="list">
      {list.map((e) => {
        const c = countToday(state, e.id);
        return (
          <li key={e.id}>
            <button className={c ? "tick on" : "tick"} aria-pressed={c > 0} aria-label={`${e.name} : ${c ? "fait aujourd’hui" : "marquer comme fait"}`} onClick={() => toggleDone(e.id)}>
              {c > 0 && <Icon name="check" size={34} />}
            </button>
            <button className="item" onClick={() => go(`exercice/${e.id}`)}>
              <span><b>{e.name}</b><small>{e.key ? "Le plus important. " : ""}{e.dose}{c > 1 ? ` · fait ${c} fois` : ""}</small></span>
              <Icon name="next" />
            </button>
          </li>
        );
      })}
    </ul>
  );
}

/* ---------- Un exercice ---------- */

function ExercisePage({ ex, state }: { ex: Exercise; state: State }) {
  const target = holdTarget(state, ex.id);
  const best = state.best[ex.id];
  const setTarget = (v: number) => update((s) => ({ target: { ...s.target, [ex.id]: Math.min(60, Math.max(5, v)) } }));
  const hold = ex.mode.kind === "hold";
  return (
    <main className="page detail">
      <header className="bar"><button className="round" onClick={back} aria-label="Retour"><Icon name="back" /></button></header>
      <Demo id={ex.id} />
      {ex.key && <p className="key">L’exercice le plus important</p>}
      <h1>{ex.name}</h1>
      <p className="why">{ex.why}</p>
      {ex.caution && <p className="caution"><Icon name="alert" /><span>{ex.caution}</span></p>}
      <ol className="how">{ex.steps.map((s) => <li key={s}>{s}</li>)}</ol>
      <p className="dose"><b>{ex.dose}</b></p>
      {hold && (
        <div className="target">
          <span>Durée à tenir<b>{target} secondes</b></span>
          <button className="round big" onClick={() => setTarget(target - 5)} disabled={target <= 5} aria-label="5 secondes de moins">−</button>
          <button className="round big" onClick={() => setTarget(target + 5)} disabled={target >= 60} aria-label="5 secondes de plus">+</button>
        </div>
      )}
      <div className="dock">
        {hold && <button className="cta second" onClick={() => go(`record/${ex.id}`)}>{best ? "Battre mon record" : "Chronomètre"}{best && <small>{String(best).replace(".", ",")} s</small>}</button>}
        <button className="cta" onClick={() => go(`faire/${ex.id}`)}>Commencer</button>
      </div>
    </main>
  );
}

/* ---------- Programme ---------- */

function Programme({ state }: { state: State }) {
  const [ask, setAsk] = useState<Phase | null>(null);
  const setPhase = (phase: Phase) => update(() => ({ phase }));
  return (
    <main className="page">
      <h1>Programme</h1>
      <p className="soft">C’est ton kiné qui décide quand passer à la suite, pas le calendrier.</p>
      {([1, 2, 3] as const).map((p) => {
        const open = p <= state.phase;
        const info = PHASES[p];
        return (
          <section key={p} className={open ? "phase" : "phase locked"}>
            <div className="phase-pic"><Image src={`/illustrations/phase-${p}.webp`} alt="" fill sizes="(max-width: 520px) 100vw, 520px" />{!open && <span><Icon name="lock" size={30} /></span>}</div>
            <h2>{p}. {info.title}</h2>
            <p className="when">{p === state.phase ? "Ta phase en ce moment" : open ? "Phase terminée, toujours accessible" : info.when}</p>
            <p>{info.goal}</p>
            {open ? <ExerciseList list={inPhase(p)} state={state} /> : <p className="soft">{inPhase(p).map((e) => e.name).join(", ")}.</p>}
            {p === state.phase + 1 && <button className="cta second" onClick={() => setAsk(p)}>Mon kiné m’a donné le feu vert</button>}
            {p === state.phase && p > 1 && <button className="quiet" onClick={() => setPhase((p - 1) as Phase)}>Revenir à la phase {p - 1}</button>}
          </section>
        );
      })}
      <Sheet open={ask !== null} onClose={() => setAsk(null)} label="Passer à la phase suivante">
        <h2>Ton kiné est d’accord ?</h2>
        <p>Passe à la phase {ask} seulement s’il te l’a dit clairement. Tu pourras revenir en arrière à tout moment.</p>
        <button className="cta" onClick={() => { if (ask) setPhase(ask); setAsk(null); }}>Oui, il m’a dit d’y aller</button>
        <button className="quiet" onClick={() => setAsk(null)}>Pas encore</button>
      </Sheet>
    </main>
  );
}

/* ---------- Suivi ---------- */

function Tracking({ state }: { state: State }) {
  const days = streak(state);
  const week = lastDays(state, 14);
  const visits = state.kine.filter(Boolean).length;
  const holds = EXERCISES.filter((e) => e.mode.kind === "hold");
  const toggle = (i: number) => update((s) => ({ kine: s.kine.map((d, k) => (k === i ? (d ? null : dayKey()) : d)) }));
  const short = (d: string) => d.split("-").reverse().slice(0, 2).join("/");
  return (
    <main className="page">
      <h1>Suivi</h1>
      <section className="streak">
        <p className="count"><b>{days}</b><span>{days > 1 ? "jours de suite" : days ? "jour, beau début" : "jour pour l’instant"}</span></p>
        <div className="days" role="img" aria-label={`${week.filter((d) => d.active).length} jours actifs sur les 14 derniers`}>
          {week.map((d) => <span key={+d.date} className={d.active ? "on" : ""}><i />{d.date.toLocaleDateString("fr-FR", { weekday: "narrow" })}</span>)}
        </div>
        <p className="soft">Un seul exercice dans la journée suffit pour continuer la série.</p>
      </section>
      <section>
        <div className="row-head"><h2>Mes séances de kiné</h2><span>{visits} sur 10</span></div>
        <div className="visits">
          {state.kine.map((d, i) => (
            <button key={i} className={d ? "on" : ""} aria-pressed={!!d} onClick={() => toggle(i)} aria-label={`Séance ${i + 1}${d ? `, faite le ${short(d)}` : ""}`}>
              {d ? <Icon name="check" /> : <b>{i + 1}</b>}<small>{d ? short(d) : "\u00a0"}</small>
            </button>
          ))}
        </div>
        <p className="soft">Touche un numéro après chaque séance.</p>
      </section>
      <section>
        <h2>Mes records d’équilibre</h2>
        {state.phase < 3 ? <p className="soft">Ils arriveront avec la phase 3.</p> : (
          <ul className="records">
            {holds.map((e) => <li key={e.id}><button onClick={() => go(`record/${e.id}`)}><span>{e.name}</span><b>{state.best[e.id] ? `${String(state.best[e.id]).replace(".", ",")} s` : "À essayer"}</b></button></li>)}
          </ul>
        )}
      </section>
    </main>
  );
}
