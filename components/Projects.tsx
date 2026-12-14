"use client";

import Vortex from "./Vortex";
import Image from "next/image";
import { useEffect, useState, useRef, type PointerEvent } from "react";

import {projects} from "./projectData";

type Project = (typeof projects)[number];

function tilt(event: PointerEvent<HTMLAnchorElement>) {
  if (event.pointerType !== "mouse" || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const button = event.currentTarget;
  const rect = button.getBoundingClientRect();
  const x = (event.clientX - rect.left) / rect.width;
  const y = (event.clientY - rect.top) / rect.height;
  button.style.setProperty("--pitch", (0.5 - y) * 10 + "deg");
  button.style.setProperty("--yaw", (x - 0.5) * 13 + "deg");
  button.style.setProperty("--light", x * 100 + "% " + y * 100 + "%");
}

function Source({ project }: { project: Project }) {
  return project.repo && (
    <a className="source" href={"https://github.com/Atharva-Sarnaik/" + project.repo}
      target="_blank" rel="noopener noreferrer" aria-label={"View " + project.name + " on GitHub"}>
      GitHub &#8599;
    </a>
  );
}

function ProjectCard({ project, index }: { project: Project; index: number }) {
  const {name, description, image, stack, slug} = project;
  return (
    <article className="case">
      <a id={"project-"+index} className="case-open" href={"/projects/"+slug} onPointerMove={tilt}>
        <span className="stage">
          <span className="screen">
            <Image src={image} alt="" fill sizes="(min-width:1024px) 39vw, 80vw" />
          </span>
          <span className="case-arrow">&#8599;</span>
        </span>
        <span className="case-title">{name}</span>
        <span className="folio-label">{stack}</span>
        <span className="case-copy">{description}</span>
        <span className="read">View project <span>&#8594;</span></span>
      </a>
      <Source project={project} />
    </article>
  );
}

function Preview({project}:{project:Project}){
  const ref=useRef<HTMLVideoElement>(null);
  useEffect(()=>{
    const video=ref.current;
    if(!video)return;
    const reduced=matchMedia("(prefers-reduced-motion: reduce)");
    let visible=false;
    function sync(){
      if(!visible || document.hidden || reduced.matches)video!.pause();
      else void video!.play().catch(()=>{});
    }
    const watch=new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;sync()});
    watch.observe(video);
    reduced.addEventListener("change",sync);

    document.addEventListener("visibilitychange",sync);
    return ()=>{
      watch.disconnect();
      reduced.removeEventListener("change",sync);

      document.removeEventListener("visibilitychange",sync);
    };
  },[]);
  return project.video ? <video ref={ref} muted loop playsInline preload="metadata" poster={project.image} src={"/projects/"+project.slug+".mp4"}/> :
    <Image src={project.image} alt={project.name} width={1440} height={810} sizes="75vw" unoptimized/>;
}

function PixelTitle({name}:{name:string}){
  const ref=useRef<HTMLCanvasElement>(null);
  useEffect(()=>{
    const canvas=ref.current!,title=canvas.parentElement!;
    const ctx=canvas.getContext("2d");
    if(!ctx||matchMedia("(prefers-reduced-motion:reduce)").matches)return;
    const font=getComputedStyle(title);
    const temp=document.createElement("canvas");
    const pen=temp.getContext("2d")!;
    const width=canvas.width=Math.ceil(title.clientWidth*2);
    const height=canvas.height=Math.ceil(title.clientHeight*2);
    if(!width||!height)return;
    const begin=performance.now();
    let frame=0;
    function render(now:number){
      const t=Math.max(0,(now-begin)/620);
      if(t>=1){
        title.classList.remove("decoding");return;
      }
      const step=1+Math.round(14*(1-t)**2);
      temp.width=Math.ceil(width/step);temp.height=Math.ceil(height/step);
      pen.scale(2/step,2/step);
      pen.font=font.fontWeight+" "+font.fontSize+" "+font.fontFamily;
      pen.letterSpacing=font.letterSpacing;
      pen.fillStyle="white";pen.textBaseline="middle";
      pen.fillText(name,0,height/4,title.clientWidth);
      ctx!.imageSmoothingEnabled=false;
      ctx!.clearRect(0,0,width,height);ctx!.drawImage(temp,0,0,width,height);
      title.classList.add("decoding");
      frame=requestAnimationFrame(render);
    }
    frame=requestAnimationFrame(render);
    return ()=>{cancelAnimationFrame(frame);title.classList.remove("decoding")};
  },[name]);
  return <h2 className="pixel-title">{name}<canvas aria-hidden="true" ref={ref}/></h2>;
}

export default function Projects() {
  const [all,setAll]=useState(false);
  const [index,setIndex]=useState(-1);
  const root=useRef<HTMLElement>(null);
  const pin=useRef<HTMLDivElement>(null);
  const progress=useRef(0);
  const count=projects.length;
  const active=projects[Math.max(index,0)];

  useEffect(()=>{
    const section=root.current!,stage=pin.current!;
    if(all)return;
    let frame=0;
    const still=matchMedia("(prefers-reduced-motion: reduce)");
    const warp=stage.querySelector("feDisplacementMap")!;
    const update=()=>{
      frame=0;
      const box=section.getBoundingClientRect();
      const length=box.height-stage.clientHeight;
      const t=Math.min(count,Math.max(0,-box.top/Math.max(1,length)*count));
      progress.current=t;
      const pos=Math.round(t);
      setIndex(pos-1);
      const calm=still.matches;
      const distance=calm?0:(t-pos);
      const phase=Math.min(1,Math.max(0,(Math.abs(distance)-.16)/.34));
      const bend=phase*phase*(3-2*phase);
      const enter=calm?Math.min(1,pos):Math.min(1,t*1.9);
      const set=(key:string,v:string|number)=>stage.style.setProperty("--"+key,String(v));
      set("wheel",1-enter*.84+enter*bend*.24);
      set("wheel-angle",calm?"0deg":t*60+"deg");
      set("dial",1-enter*.33);
      set("enter",enter);
      set("turn",(-Math.sign(distance)*bend*225)+"deg");
      set("suction",calm?"0deg":(-t*125-Math.sign(distance)*bend*125)+"deg");
      set("size",1-bend*.96);
      set("visibility",1-bend**5);
      set("smear",calm?0:bend);
      const distortion=bend*(distance>0?230:80);
      set("distortion",distortion?"url(#liquid)":"none");
      warp.setAttribute("scale",String(distortion));
    };
    const request=()=>{if(!frame)frame=requestAnimationFrame(update)};
    update();
    window.addEventListener("scroll",request,{passive:true});
    window.addEventListener("resize",request);

    still.addEventListener("change",request);
    return ()=>{
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll",request);
      window.removeEventListener("resize",request);

      still.removeEventListener("change",request);
    };
  },[all,count]);

  function jump(position:number){
    const section=root.current!;
    const top=scrollY+section.getBoundingClientRect().top;
    scrollTo({top:top+position*(section.offsetHeight-pin.current!.clientHeight)/count});
  }
  function switchMode(){
    const top=scrollY+root.current!.getBoundingClientRect().top;
    const saved=Math.round(progress.current);
    setAll(!all);
    requestAnimationFrame(()=>{
      if(all)scrollTo({top:top+saved*(root.current!.offsetHeight-pin.current!.clientHeight)/count,behavior:"instant"});
      else scrollTo({top,behavior:"instant"});
      root.current?.querySelector<HTMLElement>(".switch")?.focus({preventScroll:true});
    });
  }
  function open(){
    if(index<0)jump(1);
    else window.location.assign("/projects/"+active.slug);
  }
  return <section ref={root} id="projects-section" className={all?"work listing":"work portal"} aria-label="Selected projects">
    {!all&&<div ref={pin} className="portal-pin">
      <svg width="0" height="0" aria-hidden="true"><defs>
        <filter id="liquid" x="-35%" y="-35%" width="170%" height="170%">
          <feTurbulence type="fractalNoise" baseFrequency=".009 .013" numOctaves="3" seed="12" result="noise"/>
          <feDisplacementMap in="SourceGraphic" in2="noise" scale="0" xChannelSelector="R" yChannelSelector="G"/>
        </filter>
      </defs></svg>
      <div className="spectrum" style={{backgroundImage:"url("+active.image+")"}}/>
      <Vortex position={progress}/>
      <div className="wheel" aria-hidden="true">{projects.map((item,i)=>
        <div key={item.name} className="slice" style={{transform:"rotate("+i*360/count+"deg)"}}>
          <div style={{backgroundImage:"url("+item.image+")"}}/>
        </div>)}</div>
      <svg className="spiral" viewBox="-500 -500 1000 1000" aria-hidden="true">
        {Array.from({length:12},(_,i)=><path key={i} transform={"rotate("+i*30+")"} d="M 0 0 C 94 38 205 -52 205 -146 S 182 -386 410 -512 Q 142 -412 188 -143 C 216 -27 69 34 0 0" />)}
      </svg>
      <div className="tunnel" aria-hidden="true"/>
      <div className="hub" aria-hidden="true"/>
      <div className="portal-top"><span>Work &nbsp; / &nbsp; Projects</span><span>0{Math.max(1,index+1)} &mdash; 0{count}</span></div>
      <button className="focus-project" aria-label={index<0?"Enter selected work":"Open "+active.name} onClick={open}>
        {index<0?<span className="invitation">Selected work<small>6 projects · Scroll to enter</small></span>:
          <span className="artifact"><Preview key={active.slug} project={active}/></span>}
      </button>
      <div className="portal-bottom">
        <div className="caption" aria-live="polite">{index>=0&&<><PixelTitle key={active.name} name={active.name}/><span>{active.stack}</span></>}</div>
        <div className="portal-actions">
          <button onClick={open}>{index<0?"Enter gallery":"View project"} &#8599;</button>
          <button className="switch" onClick={switchMode}>Show all projects ({count})</button>
        </div>
      </div>
      <div className="portal-steps">
        <button aria-label="Previous project" onClick={()=>jump(index<=0?count:index)}>&#8592;</button>
        <button aria-label="Next project" onClick={()=>jump(index===count-1?1:index+2)}>&#8594;</button>
      </div>
    </div>}
    {all&&<div className="work-head"><h2>Selected work</h2><button className="switch" onClick={switchMode}>View gallery</button></div>}
    {all&&<div className="collection">
      {projects.map((project,i)=><ProjectCard key={project.name} project={project} index={i}/>)}
    </div>}
  </section>;
}
