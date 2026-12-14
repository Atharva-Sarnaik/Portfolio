type Pen=CanvasRenderingContext2D;
const {sin,cos,PI,sqrt}=Math;
const tau=PI*2;
function ease(x:number){
  x=Math.max(0,Math.min(1,x));
  return x*x*(3-2*x);
}
function circle(c:Pen,x:number,y:number,r:number){
  c.beginPath();c.arc(x,y,r,0,tau);c.fill();
}
function gradient(c:Pen,x:number,y:number,r:number,colors:string[]){
  const g=c.createRadialGradient(x,y,0,x,y,r);
  colors.forEach((color,i)=>g.addColorStop(i/(colors.length-1),color));
  return g;
}

// Build a stable iris texture once so individual fibres stay fixed during the dive.
function iris(){
  const map=document.createElement("canvas");
  map.width=map.height=960;
  const c=map.getContext("2d")!;
  c.translate(480,480);
  c.fillStyle=gradient(c,0,0,480,["black","#1c1c1c","#787878","#bbb","#222"]);
  circle(c,0,0,480);
  for(let i=0;i<3500;i++){
    const a=i*2.399963,b=150+Math.random()*130,r=410+Math.random()*69;
    c.strokeStyle=i%2?"#ffffff18":"#00000024";
    c.lineWidth=1+Math.random()*4;
    c.beginPath();c.moveTo(b*cos(a),b*sin(a));
    c.quadraticCurveTo(310*cos(a+.035*sin(a*28)),310*sin(a+.035*sin(a*28)),r*cos(a),r*sin(a));c.stroke();
  }
  c.fillStyle=gradient(c,0,0,480,["#000","#000c","#0003","#0000","#0000","#0000","#0000","#0000","#000a"]);
  circle(c,0,0,480);
  return map;
}

// Rotate one mesh of adjacent cells, drawing only the three visible sides of each.
function block(c:Pen,x:number,y:number,size:number,angle:number,n:number,explode:number,lightX:number,lightY:number){
  const yaw=angle,tilt=.53+sin(angle)*.29;
  function project(a:number,b:number,d:number){
    const u=a*cos(yaw)+d*sin(yaw),v=d*cos(yaw)-a*sin(yaw);
    return [u,b*cos(tilt)-v*sin(tilt),v*cos(tilt)+b*sin(tilt)];
  }
  const cells:number[][]=[];
  for(let i=0;i<n;i++)for(let j=0;j<n;j++)for(let k=0;k<n;k++){
    if(Math.min(i,j,k)>0&&Math.max(i,j,k)<n-1)continue;
    const mid=(n-1)/2,spread=1+explode*(.5+.32*sin(i*17+j*31+k*9));
    cells.push(project((i-mid)*spread,(j-mid)*spread,(k-mid)*spread));
  }
  const step=size/n;
  const corners=Array.from({length:8},(_,i)=>project(i&1?.49:-.49,i&2?.49:-.49,i&4?.49:-.49));
  for(const [u,v,z] of cells.sort((a,b)=>a[2]-b[2])){
    const X=x+step*u,Y=y+step*v;
    const lx=(lightX-X)/size,ly=(lightY-Y)/size;
    for(const [a,b,d] of [[1,2,4],[2,1,4],[4,1,2]]){
      const normal=corners[a].map((value,i)=>value-corners[0][i]);
      const side=normal[2]>0?a:0;
      const light=(normal[0]*lx+normal[1]*ly+normal[2]*1.25)*(side?1:-1)/Math.hypot(lx,ly,1.25);
      const value=Math.round(Math.max(10,36+211*light+z*4));
      c.fillStyle='rgb('+value+','+value+','+value+')';
      c.beginPath();
      for(const index of [side,side+b,side+b+d,side+d]){
        const q=corners[index];c.lineTo(X+step*q[0],Y+step*q[1]);
      }
      c.closePath();c.fill();c.strokeStyle="#0007";c.lineWidth=.7;c.stroke();
    }
  }
}

export function observer(){
  const texture=iris();
  return (c:Pen,w:number,h:number,p:number,t:number,mx:number,my:number)=>{
    c.fillStyle="#020202";c.fillRect(0,0,w,h);
    const d=Math.min(w*.42,h*.75),x=w*.5,y=h*.47;
    const dive=ease((p-.16)/.33);
    const gazeX=d*(mx*.68+.04*sin(t))*(1-dive);
    const gazeY=d*my*.25*(1-dive);
    const scale=1+Math.pow(dive,3)*26;
    c.save();c.translate(x,y);
    if(dive<1){
      c.save();c.scale(scale,scale);
      const open=.52+.48*ease(p/.075);
      c.beginPath();c.moveTo(-d,0);
      c.quadraticCurveTo(0,-.75*d*open,d,0);
      c.quadraticCurveTo(0,.75*d*open,-d,0);
      c.closePath();c.strokeStyle="#aaa";c.lineWidth=2;c.stroke();c.clip();
      c.scale(1,.39);c.fillStyle=gradient(c,0,0,d,["#ddd","#aaa","#777","#535353","#050505"]);
      c.fillRect(-d,-d,2*d,2*d);c.scale(1,1/.39);
      c.translate(gazeX,gazeY);
      const r=d*.272;
      c.drawImage(texture,-r,-r,2*r,2*r);
      c.fillStyle="#030303";circle(c,0,0,r*.36);
      c.fillStyle=gradient(c,-r*.29,-r*.3,r*.145,["#fff","#fffa","#fff0"]);circle(c,-r*.29,-r*.3,r*.145);
      c.restore();
    }
    const pupil=d*.097*scale;
    c.beginPath();c.arc(gazeX*scale,gazeY*scale,pupil,0,tau);c.clip();
    const scene=Math.min(1,pupil/Math.hypot(x,h*.54));
    c.translate(gazeX*scale,gazeY*scale);
    c.scale(scene,scene);
    const lightX=mx*w*.95,lightY=my*h*.92;
    const phase=ease((p-.58)/.37);
    const n=p<.58?1:p<.76?7:4;
    const s=Math.min(w*.33,h*.43);
    c.fillStyle=gradient(c,lightX,lightY,s*2,["#414141","#161616","#010101"]);
    c.fillRect(-w,-h,2*w,2*h);
    c.save();c.scale(1,.21);
    c.fillStyle=gradient(c,lightX,s*3.85,s*1.7,["#bbb","#555","#0000"]);circle(c,lightX,s*3.85,s*1.7);
    c.restore();
    for(const side of [-1,1]){
      const bx=s*side*1.06,by=-s*.33+sin(t+side)*s*.15;
      if(n===1){
        c.fillStyle=gradient(c,bx*.82,by-s*.12,s*.59,["#fff","#777","#080808","#000"]);circle(c,bx,by,s*.35);
      }else block(c,bx,by,s*.46,t*.19+side,4,phase,lightX,lightY);
    }
    block(c,0,0,s*.86,t*.29+p*4,n,phase*1.6,lightX,lightY);
    c.fillStyle=gradient(c,lightX,lightY,s*1.85,["#0000","#0001","#0009","#000f"]);
    c.fillRect(-w,-h,2*w,2*h);
    c.restore();
  };
}

export function bust(invalidate:()=>void){
  const photo=new Image();
  const cloud:number[][]=[];
  photo.onload=()=>{
    const map=document.createElement("canvas");
    map.width=580;map.height=568;
    const ctx=map.getContext("2d")!;
    ctx.drawImage(photo,0,0,580,568);
    const pixels=ctx.getImageData(0,0,580,568).data;
    // Reject the blue sky. Assign separate curved surfaces to the head and shoulders.
    for(let i=0;i<165000;i++){
      const x=49+Math.random()*186,y=92+Math.random()*162;
      const j=4*(Math.floor(y*2)*580+Math.floor(x*2));
      const r=pixels[j],g=pixels[j+1],b=pixels[j+2];
      if(b>r*1.22+14&&b>g+4)continue;
      const light=(r*.35+g*.55+b*.1)/255;
      const face=y<187;
      const density=face?.06+light*.92:.13+light*.58+.16*Math.cos(y*1.85);
      if(Math.random()>density)continue;
      const u=x-130,v=y-141;
      const z=face?36*sqrt(Math.max(0,1-(u/38)**2-(v/61)**2))+7*light:16-((x-140)/23)**2;
      cloud.push([x-140,y-176,z,.35+.65*Math.random()]);
    }
    invalidate();
  };
  photo.src="/images/atharva.png";
  return (c:Pen,w:number,h:number,p:number,t:number,mx:number,my:number)=>{
    c.clearRect(0,0,w,h);
    c.save();c.translate(w/2,h*.46);
    const unit=Math.min(w/318,h/246);
    c.scale(unit,unit);
    const angle=mx*.53+.13*sin(t*.65)+(p-.5)*.6;
    c.strokeStyle="#ffffff26";c.lineWidth=.45;
    for(let i=0;i<9;i++){
      const k=1/(1-i*.074);
      c.strokeRect(-106*k,-86*k,212*k,172*k);
      for(const side of [-1,1]){
        c.beginPath();c.moveTo(side*106,i*21.5-86);c.lineTo(side*265,(i*21.5-86)*2.5);c.stroke();
        c.beginPath();c.moveTo(i*26.5-106,side*86);c.lineTo((i*26.5-106)*2.5,side*215);c.stroke();
      }
    }
    for(const offset of [12,0]){
      c.fillStyle=offset?"#555":"#171717";c.strokeStyle="#888";
      c.beginPath();c.ellipse(0,75+offset,147,28,0,0,tau);c.fill();c.stroke();
    }
    c.fillStyle="#fff";
    for(const [x,y,z,l] of cloud){
      const u=x*cos(angle)+z*sin(angle),depth=z*cos(angle)-x*sin(angle);
      const k=390/(390-depth);
      c.globalAlpha=l;c.fillRect(u*k,(y+depth*my*.19)*k-5,.55,.55);
    }
    c.globalAlpha=1;
    c.font="900 21px Arial";c.textAlign="center";
    Array.from("ATHARVA SARNAIK").forEach((letter,i)=>{
      const a=(i-7)*.142+angle*.34;
      c.save();c.translate(136*sin(a),71+28*cos(a));c.scale(.55+.45*cos(a),1);
      for(let j=6;j>=0;j--){
        c.fillStyle=j?'#747474':'#fff';c.fillText(letter,-sin(a)*j,-j*.56);
      }
      c.restore();
    });
    c.restore();
  };
}
