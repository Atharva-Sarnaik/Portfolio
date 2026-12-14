import {projects} from "@/components/projectData";
import {notFound} from "next/navigation";
import Image from "next/image";
import "../../folio.css";

type Props={params:{slug:string}};
export function generateStaticParams(){return projects.map(({slug})=>({slug}))}
export const dynamicParams=false;
export function generateMetadata({params}:Props){
  const item=projects.find(p=>p.slug===params.slug);
  return {title:item?.name+" | Atharva Sarnaik",description:item?.description};
}

export default function ProjectPage({params}:Props){
  const index=projects.findIndex(p=>p.slug===params.slug);
  if(index<0)notFound();
  const item=projects[index],next=projects[(index+1)%projects.length];
  return <main className="study">
    <nav><a href="/#projects-section">&larr; All projects</a><a href="/#contact">Contact &#8599;</a></nav>
    <header>
      <div className="folio-label">Project 0{index+1} / {item.stack}</div>
      <h1>{item.name}</h1><p>{item.description}</p>
    </header>
    {item.video?<video controls playsInline poster={item.image} preload="metadata" src={"/projects/"+item.slug+".mp4"}/>:
      <a href={item.image}><Image unoptimized priority width={1920} height={1080} src={item.image} alt={item.name+" overview"}/></a>}
    <section>
      <h2>How it works</h2><p>{item.detail}</p>
      <h2>My contribution</h2><p>{item.role}</p>
      {item.results&&<><h2>Evaluation</h2><p>{item.results}</p></>}
      {item.repo&&<a href={"https://github.com/Atharva-Sarnaik/"+item.repo}>View on GitHub &#8599;</a>}
    </section>
    <h2>Project gallery</h2>
    <div className="shots">{Array.from({length:item.screens},(_,i)=>{
      const file="/projects/"+item.slug+"-"+(i+1)+".webp";
      return <a key={file} href={file} target="_blank" rel="noopener"><Image unoptimized width={1920} height={1080} src={file} alt={item.name+" interface "+(i+1)}/><span>0{i+1} / Enlarge &#8599;</span></a>
    })}</div>
    <nav><a href="/#projects-section">All projects</a><a href={"/projects/"+next.slug}>Next / {next.name} &rarr;</a></nav>
  </main>
}
