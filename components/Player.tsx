"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import { buildSegments, type Exercise } from "@/lib/program";
import { back, useFrame, useWakeLock } from "@/lib/hooks";
import { finish, hush, say, start, tick, unlockSound } from "@/lib/sound";
import { holdTarget, markDone, streak, update, type State } from "@/lib/store";
import { ALPHABET } from "./letters";
import { Scene } from "./Scene";
import { clock, Icon, PainRule } from "./ui";

type Stage = "before" | "run" | "pain" | "end";

export function Player({ list, state }: { list: Exercise[]; state: State }) {
  // Fixed when the session opens, so nothing shifts under her mid-exercise.
  const [segments] = useState(() => buildSegments(list, (id) => holdTarget(state, id)));
  const [stage, setStage] = useState<Stage>("before");
  const [playing, setPlaying] = useState(false);
  const [pos, setPos] = useState({ i: 0, t: 0 });
  const [doneCount, setDoneCount] = useState(0);
  const cur = useRef(pos);
  const voice = state.voice;

  const seg = segments[pos.i];
  const { ex } = seg;
  const left = seg.seconds - pos.t;
  const minutes = useMemo(() => Math.round(segments.reduce((s, g) => s + g.seconds, 0) / 60), [segments]);

  useWakeLock(stage === "run");
  useEffect(() => hush, []);

  const announce = (i: number) => {
    const g = segments[i];
    if (!voice) return;
    if (g.kind === "prep") say(`${g.ex.name}. ${g.ex.cue}`);
    else if (g.kind === "rest") say(g.ex.mode.kind === "hold" ? "Repose le pied." : "Repos.");
    else if (g.ex.mode.kind === "hold") say("Tiens.");
    else start();
  };

  const moveTo = (i: number) => {
    if (i >= segments.length) {
      setPlaying(false);
      setStage("end");
      if (voice) {
        finish();
        say("C’est terminé. Bravo.");
      }
      return;
    }
    cur.current = { i, t: 0 };
    setPos(cur.current);
    announce(i);
  };

  useFrame(playing, (dt) => {
    const { i, t } = cur.current;
    const g = segments[i];
    const nt = t + dt;
    if (nt >= g.seconds) {
      if (g.last) {
        markDone(g.ex.id);
        setDoneCount((c) => c + 1);
      }
      // One segment at most per frame: a locked phone never skips ahead.
      moveTo(i + 1);
      return;
    }
    const a = Math.ceil(g.seconds - t), b = Math.ceil(g.seconds - nt);
    if (voice && a !== b && b <= 3 && (g.kind !== "work" || g.ex.mode.kind === "hold")) tick();
    cur.current = { i, t: nt };
    setPos(cur.current);
  });

  const begin = () => {
    unlockSound();
    setStage("run");
    setPlaying(true);
    announce(cur.current.i);
  };
  const pause = () => {
    if (playing) hush();
    setPlaying(!playing);
  };
  /** Skips to the next exercise's preparation, or back to the current one's. */
  const jump = (dir: 1 | -1) => {
    const { i, t } = cur.current;
    const starts = segments.flatMap((g, k) => (g.kind === "prep" ? [k] : []));
    const here = starts.filter((k) => k <= i).length - 1;
    if (dir === 1) return moveTo(starts[here + 1] ?? segments.length);
    const restart = i > starts[here] || t > 3;
    moveTo(starts[restart ? here : Math.max(0, here - 1)]);
  };

  if (stage === "before")
    return (
      <main className="player calm">
        <header className="bar"><button className="round" onClick={back} aria-label="Fermer"><Icon name="close" /></button></header>
        <div className="calm-body">
          <h1>Avant de commencer</h1>
          <PainRule />
          <p className="soft">
            {list[0].phase === 3
              ? "Garde un mur à portée de main et dégage le sol autour de toi."
              : "Fais l’exercice sans la botte seulement si ton médecin ou ton kiné t’a dit que tu pouvais l’enlever."}
          </p>
          <p className="soft">{list.length > 1 ? `${list.length} exercices, environ ${minutes} minutes. ` : ""}Pose ton téléphone devant toi : tout s’enchaîne tout seul.</p>
        </div>
        <button className="cta" onClick={begin}>C’est compris, on commence</button>
      </main>
    );

  if (stage === "pain")
    return (
      <main className="player calm">
        <div className="calm-body">
          <h1>On s’arrête là</h1>
          <p>Assieds-toi et surélève ta jambe quelques minutes.</p>
          <p>Si la douleur reste ou revient, n’insiste pas : parles-en à ton kiné avant de refaire cet exercice.</p>
          <p className="soft">Mollet gonflé, chaud ou douloureux, ou du mal à respirer ? Consulte tout de suite.</p>
        </div>
        <button className="cta" onClick={back}>Terminer la séance</button>
        <button className="quiet" onClick={() => { setStage("run"); setPlaying(true); jump(1); }}>
          C’est passé, continuer avec la suite
        </button>
      </main>
    );

  if (stage === "end") {
    const days = streak(state);
    return (
      <main className="player calm">
        <div className="calm-body">
          <h1>{doneCount ? "C’est fait, bravo" : "Séance terminée"}</h1>
          <p>
            {doneCount === 0 ? "Aucun exercice complet cette fois. Ce n’est pas grave, tu reprendras quand tu veux." : `${doneCount} exercice${doneCount > 1 ? "s" : ""} terminé${doneCount > 1 ? "s" : ""}.`}
            {doneCount > 0 && days > 1 && ` ${days} jours de suite.`}
          </p>
          {doneCount > 0 && <p className="soft">Si ta cheville est un peu gonflée, repose-la en hauteur.</p>}
        </div>
        <button className="cta" onClick={back}>Revenir</button>
      </main>
    );
  }

  const m = ex.mode;
  const rep = Math.min(m.kind === "reps" ? m.reps : 0, Math.floor(pos.t / ex.cycle) + 1);
  const working = seg.kind === "work";
  const pose = !working ? (seg.kind === "prep" ? "loop" : "idle") : m.kind === "hold" || ex.id === "elevation" ? "hold" : "loop";
  const big = !working ? String(Math.ceil(left)) : m.kind === "reps" ? (ex.id === "alphabet" ? ALPHABET[rep - 1] : String(rep)) : m.kind === "hold" ? String(Math.ceil(left)) : clock(left);
  const small = seg.kind === "prep" ? "Installe-toi" : seg.kind === "rest" ? "Repos"
    : m.kind === "hold" ? "Tiens" : m.kind === "time" ? "" : ex.id === "alphabet" ? "" : `sur ${m.reps}`;
  const setName = m.kind === "hold" ? "Essai" : "Série";

  return (
    <main className="player" data-kind={seg.kind}>
      <header className="bar">
        <button className="round" onClick={back} aria-label="Quitter la séance"><Icon name="close" /></button>
        <div className="steps" aria-label={`Exercice ${list.indexOf(ex) + 1} sur ${list.length}`}>
          {list.map((e) => {
            const own = segments.map((g, k) => ({ g, k })).filter((o) => o.g.ex === e);
            const total = own.reduce((s, o) => s + o.g.seconds, 0);
            const past = own.reduce((s, o) => s + (o.k < pos.i ? o.g.seconds : o.k === pos.i ? pos.t : 0), 0);
            return <span key={e.id}><i style={{ transform: `scaleX(${past / total})` }} /></span>;
          })}
        </div>
        <button className="round" onClick={() => { if (voice) hush(); update((s) => ({ voice: !s.voice })); }} aria-label={voice ? "Couper le son" : "Remettre le son"}>
          <Icon name={voice ? "sound" : "mute"} />
        </button>
      </header>

      <div className="stage"><Scene id={ex.id} t={pos.t} pose={pose} /></div>

      <div className="now">
        <h1>{ex.name}</h1>
        <p className="count" aria-live="off"><b>{big}</b>{small && <span>{small}</span>}</p>
        <p className="soft">
          {seg.sets > 1 ? `${setName} ${seg.set} sur ${seg.sets}` : ex.cue}
        </p>
        {ex.caution && <p className="caution slim">{ex.caution}</p>}
      </div>

      <div className="controls">
        <button className="round big" onClick={() => jump(-1)} aria-label="Recommencer l’exercice"><Icon name="back" size={28} /></button>
        <button className="play" onClick={pause} aria-label={playing ? "Pause" : "Reprendre"}><Icon name={playing ? "pause" : "play"} size={40} /></button>
        <button className="round big" onClick={() => jump(1)} aria-label="Exercice suivant"><Icon name="next" size={28} /></button>
      </div>
      <button className="hurts" onClick={() => { setPlaying(false); hush(); setStage("pain"); }}>J’ai mal, j’arrête</button>
    </main>
  );
}

/** Free single-leg hold: a stopwatch against her own best. */
export function HoldTimer({ ex, state }: { ex: Exercise; state: State }) {
  const [t, setT] = useState(0);
  const [mode, setMode] = useState<"ready" | "count" | "hold" | "result">("ready");
  const [record, setRecord] = useState(false);
  const best = state.best[ex.id] ?? 0;
  useWakeLock(mode === "count" || mode === "hold");
  useFrame(mode === "count" || mode === "hold", (dt) => {
    const nt = t + dt;
    if (mode === "count" && nt >= 5) {
      if (state.voice) start();
      setMode("hold");
      setT(0);
      return;
    }
    if (mode === "count" && state.voice && Math.floor(nt) !== Math.floor(t) && nt >= 2) tick();
    setT(nt);
  });
  const press = () => {
    if (mode === "ready" || mode === "result") {
      unlockSound();
      setRecord(false);
      setT(0);
      setMode("count");
    } else if (mode === "count") {
      setT(0);
      setMode("ready");
    } else {
      const secs = Math.floor(t * 10) / 10;
      if (secs > best) {
        setRecord(true);
        update((s) => ({ best: { ...s.best, [ex.id]: secs } }));
        if (state.voice) finish();
      }
      if (secs >= 1) markDone(ex.id);
      setMode("result");
    }
  };
  const fmt = (v: number) => v.toFixed(1).replace(".", ",");
  return (
    <main className="player">
      <header className="bar"><button className="round" onClick={back} aria-label="Fermer"><Icon name="close" /></button><span className="bar-title">{ex.name}</span></header>
      <div className="stage"><Scene id={ex.id} t={t} pose={mode === "hold" ? "hold" : "idle"} /></div>
      <div className="now">
        <p className="count"><b>{mode === "count" ? Math.ceil(5 - t) : fmt(t)}</b><span>{mode === "count" ? "Place-toi" : "secondes"}</span></p>
        <p className="soft" aria-live="polite">
          {mode === "result" && record ? "Ton nouveau record !" : best ? `Ton record : ${fmt(best)} secondes` : "Tiens aussi longtemps que tu es stable."}
        </p>
        <p className="soft">Un léger tiraillement, c’est normal. Une vraie douleur, on arrête.</p>
      </div>
      <button className="cta tall" onClick={press}>
        {mode === "ready" ? "Commencer" : mode === "count" ? "Annuler" : mode === "hold" ? "J’ai posé le pied" : "Recommencer"}
      </button>
    </main>
  );
}
