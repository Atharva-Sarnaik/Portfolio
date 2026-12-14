"use client";
import {useState,type FormEvent} from "react";

const email="sarnaikatharva13@gmail.com";
const key=process.env.NEXT_PUBLIC_WEB3FORMS_KEY;
const enabled=key&&key!=="your_access_key_here";

export default function Contact(){
  const [status,setStatus]=useState("");
  const [copy,setCopy]=useState("Copy email");
  async function submit(e:FormEvent<HTMLFormElement>){
    e.preventDefault();
    const form=e.currentTarget;
    const data=Object.fromEntries(new FormData(form));
    const subject="Portfolio enquiry / "+data.requirement;
    if(!enabled){
      const body=data.message+"\n\n"+data.name+"\n"+data.email+"\n"+data.phone;
      location.href="mailto:"+email+"?subject="+encodeURIComponent(subject)+"&body="+encodeURIComponent(body);
      setStatus("Send the draft in your email app, or use the address shown here.");
      return;
    }
    setStatus("Sending…");
    try{
      const res=await fetch("https://api.web3forms.com/submit",{method:"POST",headers:{"Content-Type":"application/json",Accept:"application/json"},body:JSON.stringify({...data,subject,access_key:key})});
      if(!res.ok||!(await res.json()).success)throw Error();
      form.reset();setStatus("Message sent. Thank you!");
    }catch{setStatus("Couldn’t send your message. Please email me directly.")}
  }
  return <section id="contact">
    <div className="reach">
      <div className="folio-label">05 / Contact</div>
      <h2>Let’s talk<span>.</span></h2>
      <a href={"mailto:"+email}>{email}</a>
      <button onClick={async()=>{
        try{await navigator.clipboard.writeText(email);setCopy("Copied")}catch{setCopy("Select the address to copy")}
        setTimeout(()=>setCopy("Copy email"),2400)
      }}>{copy}</button>
      <a href="tel:+917722027367">+91 77220 27367</a>
      <div className="profiles"><a href="https://github.com/Atharva-Sarnaik">GitHub ↗</a><a href="https://www.linkedin.com/in/atharva-sarnaik-b9a2b627b/">LinkedIn ↗</a><a href="https://x.com/atharva_sarnaik">X ↗</a></div>
    </div>
    <form onSubmit={submit}>
      <label>Your name<input required name="name" autoComplete="name"/></label>
      <label>Email<input required name="email" type="email" autoComplete="email"/></label>
      <label>Phone (optional)<input name="phone" type="tel" autoComplete="tel"/></label>
      <label>Topic<select name="requirement">{["AI/ML project","Web app","API integration","Data analysis","Opportunity","Other"].map(t=><option key={t}>{t}</option>)}</select></label>
      <label>What do you have in mind?<textarea required name="message" rows={4}/></label>
      <button disabled={status==="Sending…"}>{enabled?"Send message":"Open email draft"} ↗</button>
      <p role="status">{status}</p>
    </form>
  </section>
}
