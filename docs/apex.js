/* Apex Dispatch | the three pieces of the app icon, milled in five layers.
 * No engine, textures, analytics or remote assets. The poster remains if GL is unavailable.
 */
(()=>{
'use strict';
const canvas=document.querySelector('#sculpture');
if(!canvas)return;
const frame=canvas.parentElement,gl=canvas.getContext('webgl2',{antialias:true,preserveDrawingBuffer:false,alpha:true,premultipliedAlpha:false,powerPreference:'low-power'});
if(!gl)return;
const vert=`#version 300 es
precision highp float;
layout(location=0)in vec3 pos;layout(location=1)in vec3 normal;layout(location=2)in vec3 spec;
uniform vec3 pose;
uniform float aspect;
out vec3 N;out vec3 P;out vec3 local;out vec3 A;
mat3 rx(float a){float c=cos(a),s=sin(a);return mat3(1.,0.,0.,0.,c,s,0.,-s,c);}
mat3 ry(float a){float c=cos(a),s=sin(a);return mat3(c,0.,-s,0.,1.,0.,s,0.,c);}
mat3 rz(float a){float c=cos(a),s=sin(a);return mat3(c,s,0.,-s,c,0.,0.,0.,1.);}
void main(){
 mat3 rot=rz(-0.025+pose.x*.095)*rx(pose.y)*ry(pose.x);
 vec3 p=pos;
 p.z+=spec.x*(.201+pose.z*.186);
 p.x+=spec.x*.013;
 p.y+=.025;
 p.y+=pose.z*spec.x*.045;
 if(spec.y>1.5)p.z+=.18*pose.z;
 vec3 v=rot*p;
 A=spec;local=pos;N=normalize(rot*normal);P=v;
 float d=6.8-v.z;
 float focal=4.47*min(1.,aspect/1.19);
 gl_Position=vec4(v.x*focal/aspect,v.y*focal,(d-6.8)*1.48,d);
}`;
const frag=`#version 300 es
precision highp float;
in vec3 N;in vec3 P;in vec3 local;in vec3 A;
out vec4 color;uniform float sec;uniform vec3 tint;uniform float lamp;
float sq(float a){return a*a;}
float band(float a,float b,float w){return exp(-sq((a-b)/w));}
float strip(float x,float c,float w,float e){return 1.-smoothstep(w,w+e,abs(x-c));}
vec3 env(vec3 R){
 vec3 k=normalize(R);
 float a=k.x*.87+k.y*.505+.09*sin(3.1*k.z+1.6*k.y+sec*.18);
 float b=k.y*.926-.377*k.x+.165*sin(k.z*4.2+k.x*1.6);
 float x=k.x+.225*k.y;float y=k.y;
 vec3 pale=vec3(.815,.881,.962);
 vec3 col=vec3(.028,.040,.058)+pale*(.14+.17*y);
 col+=pale*(.43*band(b,.5,.31)+1.1*strip(b,.59,.06,.08)+.6*strip(b,-.83,.058,.15));
 col+=vec3(.91,.96,1.)*(.7*band(a,-.48,.22)+.7*strip(a,-.585,.055,.06));
 col+=vec3(.58,.64,.72)*.48*band(a,.72,.12);
 col*=1.-.9*strip(b,-.11,.11,.06);
 col+=pale*(1.25*strip(b,-.268,.014,.025)+.86*strip(a,.9,.022,.025));
 col+=vec3(1.,.97,.945)*band(x,.13,.083)*smoothstep(-.1,.23,y);
 col+=tint*(1.17*band(a,.29,.055)+.33*band(a,.32,.22))*smoothstep(-.14,.35,-k.z+.21);
 return col;
}
float hash(vec2 p){vec3 p3=fract(vec3(p.xyx)*vec3(.1031,.103,.0973));p3+=dot(p3,p3.yzx+33.33);return fract((p3.x+p3.y)*p3.z);}
void main(){
 vec3 view=normalize(vec3(0.,0.,6.8)-P), n=normalize(N);
 float part=A.y,layer=A.x;
 float s=part<.5?-1.:1.;
 vec2 along=vec2(-.467*s,.884);
 float h=dot(local.xy,along),w=dot(local.xy,vec2(along.y,-along.x));
 float satin=hash(vec2(floor(w*1350.),floor(h*5.)));
 float f=clamp(A.z,0.,1.);
 float turn=sin(sec*.55);
 n.xy+=f*vec2(.12*sin(2.56*h-w+layer*.12)+.052*cos(local.y*4.),.22*h+.07*cos(4.7*w+.65*h));
 n=normalize(n);
 float fres=pow(max(0.,1.-abs(dot(n,view))),3.);
 vec3 r=reflect(-view,n);
 r.xy+=vec2(-.065*cos(sec*.43)+.076*lamp,.08*turn);
 vec3 m=env(r);
 float plane=pow(f,2.);
 vec3 metal=m*vec3(.925,.96,1.);
 float flow=dot(P.xy,vec2(.4,.89))+.073*sin(2.8*P.x+1.)+.10*turn;
 vec3 iridium=mix(vec3(.038,.055,.078),vec3(.81,.87,.925),.49+.36*sin(flow*4.35+.48)+.12*sin(flow*9.1-1.));
 iridium+=vec3(.42,.46,.5)*band(flow,.58,.1);
 iridium*=.65+.45*sin(w*2.67+.8*h+part*1.1);
 metal=mix(metal,iridium,.58*plane);
 metal+=vec3(.09,.095,.11)*fres;
 metal+=vec3((satin-.5)*.043*plane);
 float polish=strip(flow,-.68,.005,.025)+.18*band(flow,.26,.23);
 metal+=.14*polish;
 float edge=1.-f;
 float litCore=1.-step(.1,abs(layer-1.));
 if(litCore>.5){
   metal=mix(metal,tint*(.92+.15*sin(4.*h+sec))+m*.32,.96);
 }else if(layer>1.8){
   metal=mix(metal,metal*tint*.97,.135);
   metal+=tint*(.52*band(local.z,-.063,.028)*edge);
 }else{
   metal*=.52+.12*(layer+2.);
   metal+=tint*(.14*band(local.z,.075,.036)*edge);
 }
 if(part>1.5&&layer>1.9){
   metal=mix(metal,tint*(.68+.18*sin(local.x*9.+local.y*3.+sec*.5))+m*.31,.79);
 }
 metal+=.082*band(f,.86,.14);
 float rim=pow(1.-abs(dot(view,n)),6.);
 metal+=vec3(.26,.29,.31)*rim;
 float brightest=max(metal.r,max(metal.g,metal.b));
 if(brightest>.68)metal*=(.68+.32*(1.-exp(-(brightest-.68)*2.9)))/brightest;
 color=vec4(clamp(metal+vec3((hash(gl_FragCoord.xy)-.5)*.011),vec3(0.),vec3(1.)),1.);
}`;
function shader(type,src){const sh=gl.createShader(type);gl.shaderSource(sh,src);gl.compileShader(sh);if(!gl.getShaderParameter(sh,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(sh));return sh}
const prog=gl.createProgram();gl.attachShader(prog,shader(gl.VERTEX_SHADER,vert));gl.attachShader(prog,shader(gl.FRAGMENT_SHADER,frag));gl.linkProgram(prog);if(!gl.getProgramParameter(prog,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(prog));gl.useProgram(prog);
const U=Object.fromEntries(['pose','aspect','sec','tint','lamp'].map(k=>[k,gl.getUniformLocation(prog,k)]));
const buf=[];
const outline=[
 [[-1.295,-.877],[-.725,-.877],[.266,1.016],[-.292,1.016]],
 [[.70,-.877],[1.275,-.877],[.433,.783],[.157,.244]],
 [[-.35,-.634],[.278,-.634],[-.034,-.018]]
];
const unit=(a,b)=>{const l=Math.hypot(a,b)||1;return [a/l,b/l]};
function roundedShape(poly,r){
 let polyline=[];
 const n=poly.length;
 for(let i=0;i<n;i++){
  let [x,y]=poly[i],p=poly[(i+n-1)%n],q=poly[(i+1)%n];
  const a=unit(x-p[0],y-p[1]),b=unit(q[0]-x,q[1]-y);
  let n1=[a[1],-a[0]],n2=[b[1],-b[0]];
  let t=Math.atan2(n1[1],n1[0]),f=Math.atan2(n2[1],n2[0]);if(f<t)f+=Math.PI*2;
  const d=r/(1+n1[0]*n2[0]+n1[1]*n2[1]),cx=x-d*(n1[0]+n2[0]),cy=y-d*(n1[1]+n2[1]);
  for(let k=0;k<=14;k++){const angle=t+(f-t)*k/14;polyline.push([cx,cy,Math.cos(angle),Math.sin(angle)])}
 }
 return polyline;
}
function build(poly,part,layer){
 const r=part===2?.053:.078,mid=layer===1,front=layer===2;
 const half=mid?.062:front?.107:.082,bevel=mid?.017:front?.043:.026;
 const points=roundedShape(poly,r), rings=[];
 const center=[poly.reduce((t,p)=>t+p[0],0)/poly.length,poly.reduce((t,p)=>t+p[1],0)/poly.length];
 const line=(z,a)=>points.map(([x,y,u,v])=>{
   let radius=r-bevel+bevel*Math.cos(a);
   return [x+radius*u,y+radius*v,z+bevel*Math.sin(a),u*Math.cos(a),v*Math.cos(a),Math.sin(a),layer,part,Math.abs(Math.sin(a))];
 });
 for(let j=0;j<=8;j++)rings.push(line(-half+bevel,-Math.PI*.5*(1-j/8)));
 for(let j=0;j<=8;j++)rings.push(line(half-bevel,Math.PI*.5*j/8));
 for(let k=0;k<points.length;k++){
  const l=(k+1)%points.length;
  for(let j=1;j<rings.length;j++){
    const a=rings[j-1],b=rings[j];
    buf.push(...a[k],...a[l],...b[l],...a[k],...b[l],...b[k]);
  }
  const frontRing=rings.at(-1),backRing=rings[0];
  buf.push(...center,half,0,0,1,layer,part,1,...frontRing[k],...frontRing[l]);
  buf.push(...center,-half,0,0,-1,layer,part,1,...backRing[l],...backRing[k]);
 }
}
for(let i=-2;i<=2;i++)outline.forEach((p,k)=>build(p,k,i));
gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(buf),gl.STATIC_DRAW);
for(let i=0;i<3;i++){gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,3,gl.FLOAT,false,36,i*12)}
gl.enable(gl.DEPTH_TEST);gl.enable(gl.CULL_FACE);gl.clearColor(0,0,0,0);
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
let auto=!reduced.matches,visible=true,t=1,delta=0,yaw=-.515,pitch=-.207,ux=0,uy=0,open=0,spread=0,drag=false,ox=0,prev=0,job=0,linked=false;
let color=[.35,1.,.777],target=[...color];
function schedule(){if(!job&&visible&&!document.hidden)job=requestAnimationFrame(tick)}
function tick(ms){
 job=0;if(!visible||document.hidden)return;
 let dt=Math.min(.064,Math.max(.001,(ms-prev)/1000));prev=ms;
 const box=canvas.getBoundingClientRect();const ratio=Math.min(2,window.devicePixelRatio);
 let wid=Math.round(box.width*ratio),ht=Math.round(box.height*ratio);if(!wid||!ht)return;
 if(wid!==canvas.width||ht!==canvas.height){canvas.width=wid;canvas.height=ht;gl.viewport(0,0,wid,ht)}
 if(auto)t+=dt;
 let turn=-.51+delta+ux*.23+Math.sin(t*.54)*.095,nod=-.215-uy*.144+Math.sin(t*.74)*.072;
 let speed=reduced.matches?1:1-Math.exp(-dt*9);
 yaw+=(turn-yaw)*speed;pitch+=(nod-pitch)*speed;spread+=(open-spread)*speed;
 color=color.map((v,i)=>v+(target[i]-v)*speed);
 gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
 gl.uniform1f(U.aspect,wid/ht);gl.uniform1f(U.sec,t);gl.uniform1f(U.lamp,ux);gl.uniform3fv(U.tint,color);
 gl.uniform3f(U.pose,yaw,pitch,spread);
 gl.drawArrays(gl.TRIANGLES,0,buf.length/9);
 if(!linked){linked=true;frame.classList.add('gl-ready')}
 if(auto||Math.abs(spread-open)+Math.abs(turn-yaw)+Math.abs(nod-pitch)+Math.abs(color[0]-target[0])>.001)schedule()
}
canvas.addEventListener('pointermove',e=>{
 if(drag){delta+=Math.max(-55,Math.min(55,e.clientX-ox))*.009;ox=e.clientX}
 else if(e.pointerType==='mouse'){const b=canvas.getBoundingClientRect();ux=((e.clientX-b.left)/b.width-.5)*2;uy=((e.clientY-b.top)/b.height-.5)*2}
 schedule();
});
canvas.addEventListener('pointerleave',()=>{if(!drag){ux=0;uy=0;schedule()}});
canvas.addEventListener('pointerdown',e=>{if(e.button)return;ox=e.clientX;drag=true;canvas.setPointerCapture(e.pointerId)});
canvas.addEventListener('lostpointercapture',()=>{drag=false});
canvas.addEventListener('webglcontextlost',()=>frame.classList.remove('gl-ready'));
const btn=document.querySelector('#motion'),layers=document.querySelector('#layers');
function motion(){if(btn){btn.setAttribute('aria-pressed',String(!auto));btn.setAttribute('aria-label',auto?btn.dataset.pause:btn.dataset.play);btn.title=btn.getAttribute('aria-label')}schedule()}
btn?.addEventListener('click',()=>{auto=!auto;motion()});
layers?.addEventListener('click',()=>{open=open?0:1;layers.setAttribute('aria-pressed',String(!!open));schedule()});
document.querySelectorAll('[data-light]').forEach(el=>el.onclick=()=>{
 document.querySelectorAll('[data-light]').forEach(b=>b.setAttribute('aria-pressed',String(b===el)));
 target=el.dataset.light.split(',').map(Number);schedule();
});
const observer=new IntersectionObserver(([e])=>{visible=e.isIntersecting;if(visible)schedule()});observer.observe(canvas);
new ResizeObserver(schedule).observe(canvas);
document.addEventListener('visibilitychange',schedule);reduced.addEventListener('change',()=>{auto=!reduced.matches;motion()});motion();
})();
