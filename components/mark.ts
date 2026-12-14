type Point = number[];
// Closed outlines in model space. Both letters share a forward shear.
const outlines = [
  [[-119,56],[-78,-56],[-43,-56],[-2,56],[-34,56],[-42,32],[-78,32],[-68,7],[-50,7],[-61,-27],[-89,56]],
  [[113,-56],[110,-29],[35,-29],[35,-16],[94,-12],[110,4],[110,39],[93,56],[3,56],[5,29],[80,29],[80,15],[22,11],[5,-6],[5,-39],[22,-56]]
];

export function renderMark(c: CanvasRenderingContext2D, turn:number, pitch:number, split:number) {
  const size=c.canvas.width;
  c.setTransform(size/340,0,0,size/340,size/2,size/2);
  c.clearRect(-170,-170,340,340);
  const sin=Math.sin(turn), cos=Math.cos(turn), sx=Math.sin(pitch), cx=Math.cos(pitch);
  const faces:{points:Point[],depth:number,front:boolean,metal:number,shade:number}[]=[];
  outlines.forEach((outline,metal)=>{
    function layer(z:number) {
      return outline.map(([x,y])=>{
        x+= (metal?1:-1)*split-y*.18;
        const u=x*cos+z*sin, v=z*cos-x*sin;
        const d=v*cx+y*sx, scale=570/(570-d);
        return [u*scale,(y*cx-v*sx)*scale,d];
      });
    }
    const a=layer(13),b=layer(-13);
    function face(points:Point[],front=false) {
      const [p,q,r]=points;
      const x=q[0]-p[0],y=q[1]-p[1];
      if(x*(r[1]-p[1])-y*(r[0]-p[0])<=0 && !front) return;
      faces.push({points,metal,front,depth:points.reduce((s,p)=>s+p[2],0)/points.length,shade:Math.atan2(y,x)});
    }
    a.forEach((p,i)=>{
      const j=(i+1)%a.length;
      face([a[j],p,b[i],b[j]]);
    });
    // Orthogonal face normals projected toward the camera.
    face(cos*cx>0?a:b,true);
  });
  faces.sort((a,b)=>Number(a.front)-Number(b.front)||a.depth-b.depth);
  for(const {points,front,metal,shade} of faces) {
    c.beginPath();
    points.forEach(([x,y])=>c.lineTo(x,y));
    c.closePath();
    const light=sin*60;
    const g=c.createLinearGradient(-45,light-95,30,light+90);
    const colors=metal?['#ffceb0','#ff733a','#ffac67','#ec4b12','#ff884b','#ff5215']:
      ['#566371','#f6fafc','#a7b1be','#eef3ff','#727e91','#e7eef3'];
    colors.forEach((v,i)=>g.addColorStop(i/5,v));
    const l=18+20*(1+Math.cos(shade+turn*.4));
    c.fillStyle=front?g:metal?'hsl(14,89%,'+l*.73+'%)':'hsl(215,15%,'+l+'%)';
    c.fill();
    c.lineWidth=front?.75:.35;
    c.strokeStyle=front?'#ffffffbb':'#ffffff44';
    c.stroke();
    if(front){
      c.save();c.clip();c.lineWidth=3;c.strokeStyle='#ffffff40';c.stroke();c.restore();
    }
  }
}
