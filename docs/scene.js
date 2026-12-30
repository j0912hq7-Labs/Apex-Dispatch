/* Apex Dispatch | the A is the model you picked. Up to four other models come in to look, as many as the message needs.
 * No engine, textures, analytics or remote assets. The poster stays if WebGL is unavailable. */
export function stage(canvas,{onReady}={}){
const gl=canvas.getContext('webgl2',{antialias:true,alpha:false,powerPreference:'low-power',preserveDrawingBuffer:/[?&]still/.test(location.search)});
if(!gl)return null;
const FLOOR='-1.13';
const vert=`#version 300 es
precision highp float;
layout(location=0)in vec3 pos;layout(location=1)in vec3 normal;layout(location=2)in vec3 spec;
uniform vec3 pose;uniform float aspect,zoom,mirror;uniform vec2 shift;uniform vec4 orb[4];
out vec3 N;out vec3 P;out vec3 local;out vec3 A;
mat3 rx(float a){float c=cos(a),s=sin(a);return mat3(1.,0.,0.,0.,c,s,0.,-s,c);}
mat3 ry(float a){float c=cos(a),s=sin(a);return mat3(c,0.,-s,0.,1.,0.,s,0.,c);}
mat3 rz(float a){float c=cos(a),s=sin(a);return mat3(c,s,0.,-s,c,0.,0.,0.,1.);}
void main(){
 vec3 v;A=spec;local=pos;
 if(spec.y>9.5){vec4 o=orb[int(spec.y-9.5)];v=o.xyz+pos*o.w;N=normal;}
 else{
  mat3 rot=rz(-0.025+pose.x*.095)*rx(pose.y)*ry(pose.x);
  vec3 p=pos;p.z+=spec.x*(.201+pose.z*.186);p.x+=spec.x*.013;p.y+=.025+pose.z*spec.x*.045;
  if(spec.y>1.5)p.z+=.18*pose.z;
  v=rot*p;N=normalize(rot*normal);
 }
 if(mirror>.5){v.y=2.*(${FLOOR})-v.y;N.y=-N.y;}
 P=v;
 float d=6.8-v.z,focal=4.47*min(1.,aspect/1.19)*zoom;
 gl_Position=vec4(v.x*focal/aspect+shift.x*d,v.y*focal+shift.y*d,(d-6.8)*1.48,d);
}`;
const head=`#version 300 es
precision highp float;
uniform float sec,lamp,mirror;uniform vec3 tint;uniform vec4 orb[4];uniform vec3 orbC[4];uniform float orbI[4];
out vec4 color;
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
vec3 soft(vec3 c){float b=max(c.r,max(c.g,c.b));if(b>.7)c*=(.7+.3*(1.-exp(-(b-.7)*2.6)))/b;return c;}
`;
const frag=head+`in vec3 N;in vec3 P;in vec3 local;in vec3 A;
void main(){
 if(A.y>9.5){
  int i=int(A.y-9.5);vec3 v0=normalize(vec3(0.,0.,6.8)-P),n0=normalize(N);
  float up=max(0.,dot(n0,v0)),rim0=pow(1.-up,2.4);
  vec3 c0=orbC[i]*(.16+.62*pow(up,2.2))+env(reflect(-v0,n0))*mix(vec3(.55),orbC[i],.45)*(.38+.6*rim0)+orbC[i]*rim0*.55;
  float a0=mirror>.5?.26*exp(-max(0.,(${FLOOR})-P.y)*1.9):1.;
  color=vec4(soft(c0*orbI[i])+(hash(gl_FragCoord.xy)-.5)*.011,a0);return;
 }
 vec3 view=normalize(vec3(0.,0.,6.8)-P),n=normalize(N);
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

 for(int i=0;i<4;i++){
  vec3 l=orb[i].xyz-P;float q=dot(l,l);l/=sqrt(q);
  float on=orbI[i]/(.32+q);
  metal+=orbC[i]*on*(.42*max(0.,dot(n,l))+1.5*pow(max(0.,dot(normalize(r),l)),14.));
 }
 metal=soft(metal);
 float a=mirror>.5?.2*exp(-max(0.,(${FLOOR})-P.y)*1.9):1.;
 color=vec4(clamp(metal+vec3((hash(gl_FragCoord.xy)-.5)*.011),0.,1.),a);
}`;
const backV=`#version 300 es
void main(){vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2);gl_Position=vec4(p*2.-1.,0.,1.);}`;
const backF=head+`uniform vec2 size,shift;uniform float aspect,zoom,seats;
void main(){
 vec2 uv=gl_FragCoord.xy/size*2.-1.-shift;
 float focal=4.47*min(1.,aspect/1.19)*zoom;
 vec3 d=vec3(uv.x*aspect/focal,uv.y/focal,-1.);
 vec3 c=vec3(.0105,.0125,.0155);
 float r=length(uv*vec2(aspect,1.));
 c+=tint*.052*exp(-r*r*1.05)+vec3(.012,.016,.024)*exp(-r*r*.4);
 if(d.y<-.0001){
  float t=(${FLOOR})/d.y;vec3 p=vec3(0.,0.,6.8)+d*t;
  float away=exp(-max(0.,-p.z-.4)*.55)*exp(-max(0.,abs(p.x)-2.2)*.6);
  float q=length(p.xz);
  vec3 f=vec3(.010,.013,.017)+tint*.17*exp(-q*q*.85);
  for(int i=0;i<4;i++){vec2 g=p.xz-orb[i].xz;float h=orb[i].y-(${FLOOR});f+=orbC[i]*orbI[i]*.36*exp(-dot(g,g)*2.1)/(.7+h*h);}
  float w=fwidth(q);
  float ring=1.-smoothstep(.0,w*1.4,abs(q-1.72)-.002);
  float ring2=1.-smoothstep(.0,w*1.4,abs(q-1.18)-.001);
  float dash=step(.5,fract(atan(p.z,p.x)*9.549));
  f+=(vec3(.30,.36,.38)*ring+vec3(.14,.17,.18)*ring2*dash);
  c=mix(c,c*.4+f,away);
 }
 c+=(hash(gl_FragCoord.xy+fract(sec)*61.)-.5)*.012;
 color=vec4(max(c,0.),1.);
}`;
function shader(type,src){const sh=gl.createShader(type);gl.shaderSource(sh,src);gl.compileShader(sh);if(!gl.getShaderParameter(sh,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(sh));return sh}
function program(v,f){const p=gl.createProgram();gl.attachShader(p,shader(gl.VERTEX_SHADER,v));gl.attachShader(p,shader(gl.FRAGMENT_SHADER,f));gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(p));
 const u={};for(const k of ['pose','aspect','zoom','mirror','shift','sec','tint','lamp','size','orb[0]','orbC[0]','orbI[0]'])u[k.replace('[0]','')]=gl.getUniformLocation(p,k);return {p,u}}
const solid=program(vert,frag),back=program(backV,backF);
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
for(let i=0;i<4;i++){const R=20,S=36,at=(a,b)=>{const y=Math.cos(a),r=Math.sin(a);const x=r*Math.cos(b),z=r*Math.sin(b);return [x,y,z,x,y,z,0,10+i,1]};
 for(let a=0;a<R;a++)for(let b=0;b<S;b++){const A0=Math.PI*a/R,A1=Math.PI*(a+1)/R,B0=2*Math.PI*b/S,B1=2*Math.PI*(b+1)/S;const p=at(A0,B0),q=at(A1,B0),r=at(A1,B1),s=at(A0,B1);buf.push(...p,...r,...q,...p,...s,...r)}}
const vao=gl.createVertexArray(),empty=gl.createVertexArray();gl.bindVertexArray(vao);
gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(buf),gl.STATIC_DRAW);
for(let i=0;i<3;i++){gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,3,gl.FLOAT,false,36,i*12)}
const count=buf.length/9;
gl.enable(gl.CULL_FACE);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);
const SEATS=[[.40,1.,.74],[.36,.62,1.],[1.,.66,.26],[1.,.36,.56]];
const TINT={S:[.40,1.,.77],M:[.42,.72,1.],L:[1.,.68,.32],XL:[1.,.36,.44]};
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
let auto=!reduced.matches,visible=true,t=2.2,delta=0,yaw=-.515,pitch=-.207,ux=0,uy=0,spread=0,open=0,drag=false,ox=0,prev=0,job=0,ready=false,flash=0,seats=1;
let tint=[...TINT.S],aim=[...TINT.S];const on=[0,0,0,0],vel=[0,0,0,0];
const css=k=>parseFloat(getComputedStyle(canvas).getPropertyValue(k))||0;let place={x:0,y:0,z:1};
function measure(){place={x:css('--sx'),y:css('--sy'),z:css('--sz')||1};schedule()}
function schedule(){if(!job&&visible&&!document.hidden)job=requestAnimationFrame(tick)}
function draw(ms){
 const dt=Math.min(.05,Math.max(.001,(ms-prev)/1000));prev=ms;
 const box=canvas.getBoundingClientRect(),cap=Math.sqrt(2.6e6/Math.max(1,box.width*box.height)),ratio=Math.min(2,devicePixelRatio||1,Math.max(1,cap));
 const W=Math.round(box.width*ratio),H=Math.round(box.height*ratio);if(!W||!H)return false;
 if(W!==canvas.width||H!==canvas.height){canvas.width=W;canvas.height=H}
 gl.viewport(0,0,W,H);if(auto)t+=dt;
 const turn=-.5+delta+ux*.2+Math.sin(t*.5)*.11,nod=-.2-uy*.11+Math.sin(t*.7)*.06,k=reduced.matches?1:1-Math.exp(-dt*8);
 yaw+=(turn-yaw)*k;pitch+=(nod-pitch)*k;spread+=(open-spread)*k*.7;flash*=Math.exp(-dt*3.2);
 tint=tint.map((v,i)=>v+(aim[i]-v)*k*.6);
 let busy=false;const O=new Float32Array(16),I=new Float32Array(4);
 for(let i=0;i<4;i++){const goal=i<seats?1:0;
  if(reduced.matches){on[i]=goal;vel[i]=0}else{vel[i]+=((goal-on[i])*46-vel[i]*9.5)*dt;on[i]+=vel[i]*dt;if(Math.abs(goal-on[i])+Math.abs(vel[i])>.002)busy=true}
  // each seat sways around its own place, so nobody drifts under the headline or behind the A
  const w=Math.max(0,on[i]),far=1-Math.min(1,w),a=[2.32,.12,3.62,1.02][i]+Math.sin(t*.42+i*1.7)*.2,R=[1.42,1.44,1.36,1.5][i]+far*1.5;
  O.set([Math.cos(a)*R,[-.5,.34,.74,-.62][i]+.13*Math.sin(t*.62+i*2.1)-far*1.1,Math.sin(a)*R,[.17,.165,.18,.15][i]*w],i*4);I[i]=Math.min(1.2,w)}
 const lit=tint.map(v=>Math.min(1.5,v*(1+flash*.7)));
 const send=({p,u})=>{gl.useProgram(p);gl.uniform1f(u.aspect,W/H);gl.uniform1f(u.zoom,place.z);gl.uniform2f(u.shift,place.x,place.y);gl.uniform1f(u.sec,t);gl.uniform1f(u.lamp,ux);gl.uniform3fv(u.tint,lit);gl.uniform4fv(u.orb,O);gl.uniform1fv(u.orbI,I);gl.uniform3fv(u.orbC,SEATS.flat());if(u.pose)gl.uniform3f(u.pose,yaw,pitch,spread);if(u.size)gl.uniform2f(u.size,W,H)};
 gl.disable(gl.DEPTH_TEST);gl.disable(gl.BLEND);gl.frontFace(gl.CCW);gl.bindVertexArray(empty);send(back);gl.drawArrays(gl.TRIANGLES,0,3);
 gl.enable(gl.DEPTH_TEST);gl.clear(gl.DEPTH_BUFFER_BIT);gl.bindVertexArray(vao);send(solid);
 gl.enable(gl.BLEND);gl.frontFace(gl.CW);gl.uniform1f(solid.u.mirror,1);gl.drawArrays(gl.TRIANGLES,0,count);
 gl.disable(gl.BLEND);gl.clear(gl.DEPTH_BUFFER_BIT);gl.frontFace(gl.CCW);gl.uniform1f(solid.u.mirror,0);gl.drawArrays(gl.TRIANGLES,0,count);
 if(!ready){ready=true;onReady?.()}
 return auto||busy||flash>.01||Math.abs(spread-open)+Math.abs(turn-yaw)+Math.abs(nod-pitch)+Math.abs(tint[0]-aim[0])+Math.abs(tint[1]-aim[1])>.002;
}
function tick(ms){job=0;if(visible&&!document.hidden&&draw(ms))schedule()}
canvas.addEventListener('pointermove',e=>{
 if(drag){delta+=Math.max(-55,Math.min(55,e.clientX-ox))*.008;ox=e.clientX}
 else if(e.pointerType==='mouse'){const b=canvas.getBoundingClientRect();ux=((e.clientX-b.left)/b.width-.5)*2;uy=((e.clientY-b.top)/b.height-.5)*2}
 schedule()});
canvas.addEventListener('pointerleave',()=>{if(!drag){ux=uy=0;schedule()}});
canvas.addEventListener('pointerdown',e=>{if(e.button)return;ox=e.clientX;drag=true;canvas.setPointerCapture(e.pointerId)});
canvas.addEventListener('lostpointercapture',()=>{drag=false});
canvas.addEventListener('webglcontextlost',()=>canvas.parentElement.classList.remove('live'));
new IntersectionObserver(([e])=>{visible=e.isIntersecting;if(visible)schedule()}).observe(canvas);
new ResizeObserver(measure).observe(canvas);document.addEventListener('visibilitychange',schedule);
reduced.addEventListener('change',()=>{auto=!reduced.matches;schedule()});measure();
return {
 grade(tier){seats={S:1,M:2,L:3,XL:4}[tier];aim=[...TINT[tier]];open={S:0,M:.12,L:.3,XL:.55}[tier];flash=1;schedule()},
 get playing(){return auto},
 toggle(){auto=!auto;schedule();return auto},
 still(time,o={}){auto=false;t=time;if(o.open!=null)open=o.open;if(o.turn!=null)delta=o.turn;if(o.tint)aim=o.tint;if(o.seats!=null)seats=o.seats;if(o.nod!=null)uy=o.nod;for(let i=0;i<4;i++){on[i]=i<seats?1:0;vel[i]=0}spread=open;tint=[...aim];flash=0;for(let i=0;i<60;i++){prev=0;draw(50)}}
};}
