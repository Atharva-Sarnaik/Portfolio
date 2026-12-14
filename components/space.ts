const {sin,cos,PI,pow,exp}=Math;
const tau=PI*2;
const clamp=(n:number)=>Math.min(1,Math.max(0,n));
const smooth=(v:number)=>clamp(v)**2*(3-2*clamp(v));
function randomSequence(){
  let n=563;
  return ()=>((n=Math.imul(n,1664525)+1013904223>>>0)/4294967296);
}

// The lens is rendered once. Each band traces a different orbit behind the shadow.
function lens(){
  const buffer=document.createElement("canvas");
  buffer.width=2400;buffer.height=1320;
  const c=buffer.getContext("2d")!, random=randomSequence();
  c.translate(1200,660);
  c.scale(3,3);
  c.globalCompositeOperation="lighter";
  const halo=c.createRadialGradient(0,0,84,0,0,219);
  halo.addColorStop(0,"#ffffff42");halo.addColorStop(.43,"#f9f9ff11");halo.addColorStop(1,"#fff0");
  c.fillStyle=halo;c.fillRect(-240,-220,480,440);
  for(const sign of [-1,1]){
    for(let i=0;i<580;i++){
      const t=random()**1.6, radius=100+75*t, edge=218+t*175;
      const intensity=(.032+.16*random())*exp(-3*t)*(.65+.35*cos(t*115))*(sign===1?.65:1);
      c.lineWidth=.35+random()*1.6;
      const g=c.createLinearGradient(-edge,0,edge,0);
      for(const [x,k] of [[0,0],[.18,.5],[.3,2.4],[.52,.84],[.82,.22],[1,0]])
        g.addColorStop(x,'rgba(246,248,255,'+k*intensity+')');
      c.strokeStyle=g;c.beginPath();
      for(let j=-120;j<=120;j++){
        const x=j*edge/120, arc=exp(-.52*pow(x/radius,2)-.37*pow(x/radius,4)-.14*pow(x/radius,6));
        const y=sign*((radius-4)*arc+(.1+t)*12*Math.sqrt(1-(j/120)**2))*(sign>0?.87:1);
        c.lineTo(x,y+sin(x*.045+i)*.38);
      }
      c.stroke();
    }
  }
  c.globalCompositeOperation="source-over";
  c.fillStyle="#020203";c.beginPath();c.arc(0,0,90,0,tau);c.fill();
  c.strokeStyle="#ffffffab";c.lineWidth=.8;c.stroke();
  c.globalCompositeOperation="lighter";
  for(let j=0;j<650;j++){
    const t=random(),r=160+235*t;
    const g=c.createLinearGradient(-r,0,r,0);
    for(const [x,k] of [[0,0],[.19,.86],[.35,1],[.55,.15],[.85,.28],[1,0]])
      g.addColorStop(x,'rgba(255,255,255,'+(.036+random()*.19)*k*exp(-2.4*t)+')');
    c.strokeStyle=g;c.lineWidth=random()*1.1+.24;c.beginPath();
    c.moveTo(-r,0);c.bezierCurveTo(-r*.32,8+t*64,r*.35,8+t*64,r,0);c.stroke();
  }
  // Film grain and hot dust are cached with the lens.
  for(let i=0;i<42000;i++){
    const a=random()*tau,r=90+random()**2*76;
    c.fillStyle="rgba(255,255,255,"+random()*.26+")";
    c.fillRect(r*cos(a),r*sin(a),.46,.46);
  }
  return buffer;
}

// Sample the surface of a leaping rabbit in local coordinates.
function rabbit(){
  const rnd=randomSequence(), points:number[][]=[];
  function body(x:number,y:number,z:number,rx:number,ry:number,rz:number,tilt:number,n:number,ear=false){
    for(let i=0;i<n;i++){
      const a=rnd()*tau,b=rnd()*2-1,r=Math.sqrt(1-b*b);
      const u=rx*r*cos(a),v=ry*b,depth=rz*r*sin(a);
      const X=x+u*cos(tilt)-v*sin(tilt),Y=y+u*sin(tilt)+v*cos(tilt);
      if((X-41)**2+(Y+23)**2<7)continue;
      const l=ear&&Math.abs(u)<rx*.55&&Math.abs(b)<.85?.16:.34+rnd()*.5;
      points.push([X,Y,z+depth,l,rnd(),rnd()*tau]);
    }
  }
  body(-6,1,0,38,19,17,-.17,2800);
  body(-25,4,0,22,21,18,0,1800);
  body(20,-6,0,17,18,14,.3,1100);
  body(38,-20,0,17,15,14,.1,1700);
  body(50,-15,0,11,8,9,.28,550);
  body(59,-16,0,3,2,3,0,90);
  body(-50,-1,0,9,9,9,0,580);
  for(const side of [-1,1]){
    body(19+side*5,-49,side*6,6,29,4,-.60+side*.23,1150,true);
    body(33,9,side*9,19,5,5,.62+side*.14,500);
    body(54,20+side*4,side*9,12,4,4,.14+side*.15,350);
    body(-28,11,side*11,14,13,9,-.45,620);
    body(-47,20+side*3,side*11,22,5,5,-.22,455);
    body(-68,25+side*5,side*11,12,4,4,-.14,300);
  }
  return points;
}

export function cosmos(){
  const disk=lens(),points=rabbit(),rnd=randomSequence();
  const stars=Array.from({length:1050},()=>[rnd(),rnd(),rnd()]);
  return (c:CanvasRenderingContext2D,w:number,h:number,p:number,time:number,mx:number,my:number)=>{
    const narrow=w<h*.95, zoom=smooth((p-.11)/.56);
    const x=w*((narrow?.57:.69)-zoom*(narrow?.07:.19))+mx*12;
    const y=h*((narrow?.39:.44)-zoom*.055)+my*10;
    const unit=Math.min(w/(narrow?395:730),h/480);
    c.fillStyle="#020203";c.fillRect(0,0,w,h);
    c.fillStyle="#fff";
    for(const [u,v,d] of stars){
      const depth=1+(p*5+d+time*.012)%1;
      c.globalAlpha=.65*(2-depth)*d;
      c.fillRect(w*(.5+(u-.5)*depth)+mx*25*d,h*(.5+(v-.5)*depth)+my*25*d,1.6*d+.4,1.6*d+.4);
    }
    c.save();c.translate(x,y);c.rotate(-.045+my*.09+zoom*.36+sin(time*.24)*.025);
    const scale=unit*(1+zoom*.43+zoom**4*4);
    c.globalAlpha=1-smooth((zoom-.6)*2.5);
    if(c.globalAlpha>.001)c.drawImage(disk,-400*scale,-220*scale,800*scale,440*scale);
    if(zoom<.9){
      c.lineWidth=.65;
      for(const radius of [86,196,246]){
        const start=time*(radius===196?.14:-.1)+radius;
        c.beginPath();c.arc(0,0,radius*scale,start,start+(radius===86?tau:1.25));
        c.strokeStyle=radius===86?"#ffffffbc":"#ffffff38";c.stroke();
      }
      c.fillStyle="#fff";
      for(let i=0;i<480;i++){
        const a=i*2.4+time*(.11+i%9*.009),r=scale*(152+i%191);
        c.globalAlpha=.1+(i%7)*.066;
        c.fillRect(cos(a)*r,sin(a)*r,(1+i%3)*unit*.64,.85);
      }
    }
    c.restore();
    const fall=smooth(p/.68),spin=.26*sin(time*.55)+p*2.9+mx*.4;
    const angle=.54+fall*3.4+my*.2;
    const ox=(narrow?-.22:-.31)*w*(1-fall),oy=h*-.16*(1-fall)+h*.09*sin(fall*PI)+sin(time*.75)*5;
    const size=unit*(narrow?1:1.2)*(1-fall);
    if(p>.69){c.globalAlpha=1;return;}
    const ca=cos(angle),sa=sin(angle),cs=cos(spin),ss=sin(spin);
    const stride=w<600?2:1;
    for(let i=0;i<points.length;i+=stride){
      const [a,b,z,l,d,r]=points[i];
      const sy=b*cs+z*ss,sz=z*cs-b*ss;
      const k=size*310/(310-sz);
      const pull=smooth((p-.19-d*.19)/.31);
      const drift=unit*pull*(1-fall)*d*110;
      const th=r+p*(8+4*d);
      const px=(ox+k*(a*ca-sy*sa))*(1-pull*.8)+drift*cos(th);
      const py=(oy+k*(a*sa+sy*ca))*(1-pull*.8)+drift*sin(th)*.55;
      c.globalAlpha=l*(1-smooth((p-.54)/.14));
      const s=Math.max(.72,unit*(.38+d*.72));
      c.fillRect(x+px,y+py,s,s);
    }
    c.globalAlpha=1;
  };
}

// Sort the cells by camera depth before drawing their three exposed faces.
export function voxels(c:CanvasRenderingContext2D,w:number,h:number,p:number,t:number,mx:number,my:number){
  c.clearRect(0,0,w,h);
  const yaw=.6+t*.15+p*4+mx*.45, tilt=.44+my*.3+sin(p*tau)*.27;
  const cells:number[][]=[];
  const project=(x:number,y:number,z:number)=>{
    const a=x*cos(yaw)+z*sin(yaw),b=z*cos(yaw)-x*sin(yaw);
    return [a,y*cos(tilt)+b*sin(tilt),b*cos(tilt)-y*sin(tilt)];
  };
  const build=smooth((p-.22)/.18),code=smooth((p-.59)/.18);
  const size=Math.min(w,h)/11;
  c.save();c.translate(w/2,h/2);c.scale(size,size);c.lineWidth=.02;c.strokeStyle="#161616";
  if(build<1){
    c.globalAlpha=.7*(1-build);
    for(let i=1;i<=23;i++){
      c.beginPath();
      for(let j=0;j<=40;j++){
        const a=i<=11?i*PI/12:j*tau/40,b=i<=11?j*tau/40:i*PI/12;
        const [x,y]=project(4.5*sin(a)*cos(b),4.5*cos(a),4.5*sin(a)*sin(b));
        c.lineTo(x,y);
      }
      c.stroke();
    }
  }
  if(!build){c.restore();return}
  for(let i=-4;i<=4;i++)for(let j=-4;j<=4;j++)for(let k=-4;k<=4;k++){
    const r=Math.hypot(i,j,k);
    if(r<3.1||r>4.55)continue;
    const s=1+code*(4.35/r-1);
    cells.push([...project(i*s,j*s,k*s),cells.length]);
  }
  const d=.46*build*(1-code);
  const corners=Array.from({length:8},(_,i)=>project(i&1?d:-d,i&2?d:-d,i&4?d:-d));
  c.textAlign="center";c.textBaseline="middle";c.font="bold 1px Satoshi";
  for(const [x,y,z,i] of cells.sort((a,b)=>a[2]-b[2])){
    if(code){
      c.globalAlpha=code*clamp(.52+.09*z+.045*x);c.fillStyle="#080808";
      c.fillText("0123456789<>/{};"[i%16],x,y);
    }
    if(d<.015)continue;
    c.globalAlpha=build*(1-code);
    for(const [axis,second,third] of [[1,2,4],[2,4,1],[4,1,2]]){
      const start=corners[axis][2]>corners[0][2]?axis:0;
      c.beginPath();
      for(const idx of [start,start+second,start+second+third,start+third]){
        const q=corners[idx];c.lineTo(x+q[0],y+q[1]);
      }
      const light=axis===2?88:axis===1?33:55;
      c.fillStyle='hsl(0 0% '+(light+z*2)+'%)';c.closePath();c.fill();c.stroke();
    }
  }
  c.restore();
}
