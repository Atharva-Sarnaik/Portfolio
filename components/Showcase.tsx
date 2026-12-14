"use client";
import { useEffect, useRef, useState } from "react";
import { observer, bust } from "./sculptures";
import { cosmos, voxels } from "./space";

export function Header() {
  const [menu, setMenu] = useState(false);
  useEffect(() => {
    const mast = document.querySelector<HTMLElement>(".mast")!;
    const sections = ["hero", "observer", "skills", "projects-section", "education"].map(id => document.getElementById(id)!);
    const words = document.querySelectorAll<HTMLElement>(".approach span");
    const approach = document.querySelector(".approach")!;
    let frame = 0;
    function update() {
      frame = 0;
      const current = sections.find(node => {
        const box = node.getBoundingClientRect();
        return box.top <= 40 && box.bottom > 40;
      });
      mast.dataset.tone = current?.id === "skills" || current?.id === "education" ? "light" : "dark";
      mast.classList.toggle("cinematic", !!current?.matches("#hero,#observer,.portal") && current.getBoundingClientRect().top < -60);
      const box = approach.getBoundingClientRect();
      const progress = (innerHeight * .7 - box.top) / Math.max(1, box.height - innerHeight * .42);
      words.forEach((word, i) => word.style.opacity = String(Math.min(1, Math.max(.17, progress * words.length - i))));
    }
    function schedule() { if (!frame) frame = requestAnimationFrame(update) }
    update();
    window.addEventListener("scroll", schedule, { passive: true });
    const resize = new ResizeObserver(schedule); resize.observe(document.body);
    return () => {
      cancelAnimationFrame(frame); resize.disconnect(); window.removeEventListener("scroll", schedule);
    };
  }, []);
  return <header className="mast" onKeyDown={e => { if (e.key === "Escape") setMenu(false) }}>
    <a className="mark" href="#hero" onClick={() => setMenu(false)}>atharva<span> sarnaik</span></a>
    <button className="nav-toggle" aria-expanded={menu} aria-controls="site-links" onClick={() => setMenu(!menu)}>{menu ? "Close" : "Menu"}</button>
    <nav id="site-links" data-open={menu} aria-label="Main" onClick={() => setMenu(false)}><a href="#skills">Skills</a><a href="#projects-section">Work</a><a href="#about">About</a><a href="#education">Education</a></nav>
    <a href="#contact" className="talk" onClick={() => setMenu(false)}>Contact</a>
  </header>
}

export function Scene({ cube = false, kind = "hero" }: { cube?: boolean; kind?: "eye" | "portrait" | "hero" }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const node = ref.current!, root = node.closest("section")!, ctx = node.getContext("2d");
    if (!ctx) return;
    const render = cube ? voxels : kind === "eye" ? observer() : kind === "portrait" ? bust(schedule) : cosmos(), reduce = matchMedia("(prefers-reduced-motion: reduce)");
    let frame = 0, last = 0, time = 0, mx = 0, my = 0, x = 0, y = 0, visible = false;
    const options = Array.from(root.querySelectorAll<HTMLButtonElement>(".skill-options button"));
    const events = new AbortController();
    const listen = { signal: events.signal };
    let preview: number | null = null, visual = 0, active = -1;
    function select(index: number | null) {
      preview = index;
      schedule();
    }
    if (cube) {
      options.forEach((button, i) => {
        button.addEventListener("pointermove", e => {
          if (e.pointerType === "mouse" && preview !== i) select(i);
        }, listen);
        button.addEventListener("pointerleave", e => {
          if (e.pointerType === "mouse" && !button.matches(":focus-visible")) select(null);
        }, listen);
        button.addEventListener("focus", () => select(i), listen);
        button.addEventListener("blur", () => select(null), listen);
        button.addEventListener("click", () => select(i), listen);
      });
      window.addEventListener("scroll", () => { if (preview !== null && root.clientHeight > node.parentElement!.clientHeight + 1) select(null) }, listen);
    }
    function schedule() { if (!frame && visible && !document.hidden) frame = requestAnimationFrame(draw) }
    function draw(now: number) {
      frame = 0;
      const still = reduce.matches;
      const w = node.clientWidth, h = node.clientHeight;
      if (!w || !h) return;
      const bounds = root.getBoundingClientRect();
      const compact = cube && bounds.height <= node.parentElement!.clientHeight + 1;
      const p = compact ? 0 : Math.max(0, Math.min(1, kind === "portrait" ? (innerHeight - bounds.top) / (innerHeight + bounds.height) : -bounds.top / Math.max(1, bounds.height - (cube ? node.parentElement!.clientHeight : h))));
      const ratio = Math.min(1.75, devicePixelRatio, 1900 / w);
      if (node.width !== Math.round(w * ratio) || node.height !== Math.round(h * ratio)) {
        node.width = Math.round(w * ratio); node.height = Math.round(h * ratio);
      }
      if (!still) { time += Math.min(50, now - last) / 1000; x += (mx - x) * .065; y += (my - y) * .065 }
      last = now;
      ctx!.setTransform(ratio, 0, 0, ratio, 0, 0);
      const target = preview === null ? (still ? 0 : p) : [.1, .5, .9][preview];
      if (cube) {
        visual = still || active < 0 ? target : visual + (target - visual) * .18;
      }
      render(ctx!, w, h, cube ? visual : still ? 0 : p, time, x, y);
      if (cube) {
        const step = target < .31 ? 0 : target < .68 ? 1 : 2;
        if (active !== step) {
          active = step;
          root.dataset.step = String(step);
          options.forEach((button, index) => button.setAttribute("aria-pressed", String(index === step)));
        }
      } else if (kind === "eye") {
        const phase = still ? 0 : p < .34 ? 0 : p < .61 ? 1 : p < .85 ? 2 : 3;
        if (root.dataset.phase !== String(phase)) root.dataset.phase = String(phase);
      } else if (kind === "hero") {
        root.style.setProperty("--fade", String(still ? 1 : Math.max(0, 1 - p * 6)));
        root.style.setProperty("--end", String(still ? 0 : Math.min(1, Math.max(0, p * 7 - 4.85))));
        root.style.setProperty("--mid", String(still ? 0 : Math.max(0, Math.min(1, (p - .17) * 9, (.63 - p) * 6))));
      }
      if (!still) schedule();
    }
    function pointer(e: PointerEvent) { mx = e.clientX / innerWidth - .5; my = e.clientY / innerHeight - .5 }
    const watch = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; schedule() });
    watch.observe(cube ? root : node);
    const resize = new ResizeObserver(schedule); resize.observe(node);
    window.addEventListener("pointermove", pointer);

    document.addEventListener("visibilitychange", schedule); reduce.addEventListener("change", schedule);
    return () => {
      events.abort(); cancelAnimationFrame(frame); watch.disconnect(); resize.disconnect();
      window.removeEventListener("pointermove", pointer);
      document.removeEventListener("visibilitychange", schedule); reduce.removeEventListener("change", schedule);
    };
  }, [cube, kind]);
  return <canvas ref={ref} aria-hidden="true" className={cube ? "voxel" : kind === "hero" ? "space" : kind} />;
}

export default function Showcase() {
  return <><section id="hero">
    <div className="pin">
      <Scene />
      <div className="intro">
        <div className="byline">Atharva Sarnaik &mdash; AI &amp; Data Science Developer</div>
        <h1>observe.<br />build. test.</h1>
        <p>Building intelligent AI-powered apps, exploring Machine Learning & Generative AI.</p>
      </div>
      <p className="mid">Follow the white rabbit.</p>
      <p className="end">Beyond the horizon, ideas become code.</p>
      <div className="edge">
        <a href="#projects-section">Selected work &darr;</a>
        <a href="/Atharva_Sarnaik_Resume.pdf" target="_blank" rel="noopener">Résumé ↗</a>
      </div>
    </div>
  </section>
    <section className="approach"><div>
      <h2>Approach</h2>
      <p>{"One idea, the whole project. Graphics, development and AI in the same head: no fourteen meetings to move a button, no demo that only works in the slides.".split(" ").map((word, i) => <span key={i}>{word} </span>)}</p>
    </div></section></>
}
