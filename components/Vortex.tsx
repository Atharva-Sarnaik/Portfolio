"use client";

import {useEffect,useRef} from "react";
import {projects} from "./projectData";

// Bake the six crops once. The shader can then twist every pixel, including
// the seams between panels, in a single texture lookup.
function makeWheel(images: HTMLImageElement[], size:number){
  const source=document.createElement("canvas");
  source.width=source.height=size;
  const ctx=source.getContext("2d")!;
  ctx.fillStyle="#111";
  ctx.fillRect(0,0,size,size);
  ctx.translate(size/2,size/2);
  const arc=Math.PI*2/images.length;
  images.forEach((image,i)=>{
    ctx.save();
    ctx.rotate(i*arc);
    ctx.beginPath();
    ctx.moveTo(0,0);
    ctx.arc(0,0,size/2,-Math.PI/2-arc/2+.003,-Math.PI/2+arc/2-.003);
    ctx.closePath();
    ctx.clip();
    const scale=Math.max(.7*size/image.width,.5*size/image.height);
    const w=image.width*scale,h=image.height*scale;
    ctx.drawImage(image,-w/2,-size/2-(h-size/2)/2,w,h);
    ctx.restore();
  });
  return source;
}

const fragment=`
precision highp float;
uniform sampler2D wheel;
uniform vec2 dimensions;
uniform vec2 center;
uniform float phase;
uniform float pull;
uniform float clock;
void main(){
  vec2 pixel=vec2(gl_FragCoord.x,dimensions.y-gl_FragCoord.y);
  vec2 p=(pixel-center)/(1.64*max(dimensions.x,dimensions.y));
  float radius=length(p);
  // Concentrate shear near the rim and leave the outer edges legible.
  float inner=exp(-7.0*radius);
  float angle=phase+clock*.049+inner*(.86+pull*1.65+.085*sin(clock*1.3));
  float contraction=1.0+inner*(.31+pull*.85+.09*sin(clock*1.3));
  float c=cos(angle),s=sin(angle);
  vec2 uv=vec2(.5)+mat2(c,-s,s,c)*p*contraction;
  gl_FragColor=texture2D(wheel,uv);
}`;

export default function Vortex({position}:{position:{current:number}}){
  const ref=useRef<HTMLCanvasElement>(null);
  useEffect(()=>{
    const canvas=ref.current!,stage=canvas.parentElement!;
    const reduced=matchMedia("(prefers-reduced-motion: reduce)");
    let visible=false,disposed=false,frame=0,previous=0,clock=0;
    let render:((time:number)=>void)|undefined;
    let release=()=>{};
    function stop(){
      cancelAnimationFrame(frame);frame=previous=0;
      canvas.removeAttribute("data-ready");
    }
    function draw(now:number){
      frame=0;
      if(!render||!visible||document.hidden)return;
      if(now-previous>=32){
        clock+=Math.min(50,now-previous)*.001;
        previous=now;
        render(clock);
        if(!canvas.hasAttribute("data-ready"))canvas.setAttribute("data-ready","");
      }
      frame=requestAnimationFrame(draw);
    }
    async function init(){
      const images=projects.map(({image})=>{const img=new Image();img.src=image;return img});
      await Promise.all(images.map(img=>img.decode()));
      if(disposed)return;
      const gl=canvas.getContext("webgl",{alpha:false,antialias:false,depth:false});
      if(!gl)return;
      const program=gl.createProgram()!;
      function attach(type:number,source:string){
        const shader=gl!.createShader(type)!;
        gl!.shaderSource(shader,source);gl!.compileShader(shader);
        gl!.attachShader(program,shader);gl!.deleteShader(shader);
      }
      attach(gl.VERTEX_SHADER,"attribute vec2 point;void main(){gl_Position=vec4(point,0.,1.);}");
      attach(gl.FRAGMENT_SHADER,fragment);
      gl.linkProgram(program);
      if(!gl.getProgramParameter(program,gl.LINK_STATUS)){gl.deleteProgram(program);return}
      gl.useProgram(program);
      const buffer=gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER,buffer);
      gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);
      const point=gl.getAttribLocation(program,"point");
      gl.enableVertexAttribArray(point);gl.vertexAttribPointer(point,2,gl.FLOAT,false,0,0);
      const texture=gl.createTexture();
      gl.bindTexture(gl.TEXTURE_2D,texture);
      const size=Math.min(gl.getParameter(gl.MAX_TEXTURE_SIZE),innerWidth<760?1536:2560);
      gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,makeWheel(images,size));
      gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);
      for(const axis of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,axis,gl.CLAMP_TO_EDGE);
      const [dimensions,center,phase,pull,time]=["dimensions","center","phase","pull","clock"].map(k=>gl.getUniformLocation(program,k));
      const hub=stage.querySelector<HTMLElement>(".hub")!;
      const resize=new ResizeObserver(()=>{
        const ratio=Math.min(devicePixelRatio,1920/Math.max(stage.clientWidth,stage.clientHeight));
        canvas.width=Math.round(stage.clientWidth*ratio);canvas.height=Math.round(stage.clientHeight*ratio);
        gl.viewport(0,0,canvas.width,canvas.height);
        gl.uniform2f(dimensions,canvas.width,canvas.height);
        gl.uniform2f(center,canvas.width/2,hub.offsetTop*ratio);
      });
      resize.observe(stage);
      render=seconds=>{
        const t=position.current;
        gl.uniform1f(time,seconds);
        gl.uniform1f(phase,t*2*Math.PI/projects.length);
        gl.uniform1f(pull,Math.sin(Math.PI*t)**4);
        gl.drawArrays(gl.TRIANGLES,0,3);
      };
      release=()=>{resize.disconnect();gl.deleteTexture(texture);gl.deleteProgram(program);gl.deleteBuffer(buffer)};
      sync();
    }
    let started=false;
    function sync(){
      if(!visible||document.hidden||reduced.matches){stop();return}
      if(!started){started=true;void init().catch(stop)}
      if(render&&!frame)frame=requestAnimationFrame(draw);
    }
    const watch=new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;sync()});
    watch.observe(stage);

    reduced.addEventListener("change",sync);
    document.addEventListener("visibilitychange",sync);
    canvas.addEventListener("webglcontextlost",stop);
    return ()=>{
      disposed=true;stop();release();watch.disconnect();

      reduced.removeEventListener("change",sync);
      document.removeEventListener("visibilitychange",sync);
      canvas.removeEventListener("webglcontextlost",stop);
    };
  },[position]);
  return <canvas className="vortex" ref={ref} aria-hidden="true"/>;
}

