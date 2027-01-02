/* One clock drives everything: field of sound, the sheet, the landing. Stops by itself on the summary. */
(function(){
var d=document;
var hero=d.querySelector('.hero'),show=d.querySelector('.show'),cv=d.querySelector('.field'),c=cv.getContext('2d',{alpha:true}),
bits=d.querySelector('.bits'),says=d.querySelectorAll('.say'),steps=d.querySelectorAll('[data-go]'),pause=d.querySelector('.pause'),
still=matchMedia('(prefers-reduced-motion:reduce)').matches,
S=[0,3.2,12,16.8],SAY=[3.5,7,9.3],T=still?S[3]:0,last=0,run=!still,seen=true,step=0,W,H,hor,F,raf=0,mx=null,mxl=0,heat=0,slow=.016,lean=false;

/* field: rows of bars running away from you, like a street at night. Height = sound. */
var ROWS=[],PAL=[];
function mix(a,b,t){return [a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t]}
(function(){var far=[9,13,40],slate=[44,54,112],gold=[255,176,32],hi=[255,222,150];
for(var f=0;f<8;f++){PAL[f]=[];for(var i=0;i<24;i++){var t=i/23,k=t<.75?mix(slate,gold,t/.75):mix(gold,hi,(t-.75)/.25),q=mix(far,k,.16+.84*Math.pow(1-f/7,1.1));PAL[f][i]='rgb('+q.map(Math.round)+')'}}})();
function rnd(i,j){var s=Math.sin(i*127.1+j*311.7)*43758.5453;return s-Math.floor(s)}
function showTop(){return show.getBoundingClientRect().top-hero.getBoundingClientRect().top}
function size(){var r=Math.min(devicePixelRatio||1,lean?1:2);W=hero.clientWidth;H=hero.clientHeight;cv.width=W*r;cv.height=H*r;c.setTransform(r,0,0,r,0,0);
var wide=W>=960;hor=wide?H*.56:showTop()-Math.min(100,W*.125);F=wide?W*.62:W*1.7;ROWS=[];
var z0=wide?1.5:.7,z=z0,dx=wide?.05:.085,end=13;
for(var j=0;z<end;j++){var half=W/2*z/F,a=[];for(var k=Math.ceil(-half/dx)-1;k<=half/dx+1;k++)a.push({x:k*dx,r:rnd(k,j)});ROWS.push({z:z,a:a,f:Math.min(7,Math.floor((z-z0)/(end*(wide?1:2)-z0)*8))});z*=wide?1.062:1.075}
ROWS.reverse();measure()}
function voice(t){if(t<0)return 0;return Math.max(0,.55+.45*Math.sin(t*5.1)*Math.sin(t*1.7+1))*(.6+.4*Math.sin(t*13.3+Math.sin(t*3)*2))}
function draw(){
c.clearRect(0,0,W,H);
var wide=W>=960,cam=.62,p=Math.min(1,Math.max(0,(T-S[1])/(S[2]-S[1]))),e=p*p*(3-2*p),
sx=wide?.1+e*1.15:-.5+e*.7,sz=wide?3.1:8,ringing=T<S[1],talk=T>=S[1]&&T<S[2],land=Math.max(0,T-S[2]),
calm=Math.min(1,land/1.6);
/* light lying on the ground under the sound */
var gx=W/2+F*sx/sz,gy=hor+F*cam/sz,g=c.createRadialGradient(gx,gy,0,gx,gy,W*(wide?.34:.8));
g.addColorStop(0,'rgba(255,176,32,'+(.30-.08*calm)+')');g.addColorStop(.45,'rgba(255,150,32,.09)');g.addColorStop(1,'rgba(255,150,32,0)');
c.save();c.translate(0,gy);c.scale(1,.42);c.translate(0,-gy);c.fillStyle=g;c.fillRect(0,-H*2,W,H*6);c.restore();
c.lineCap='round';
for(var i=0;i<ROWS.length;i++){var R=ROWS[i],z=R.z,s=F/z,y=hor+cam*s,w=wide?Math.max(1.1,.0135*s):Math.min(7,Math.max(1.6,.026*s)),B=[];if(y-s*.9>H)continue;
for(var k=0;k<R.a.length;k++){var q=R.a[k],X=W/2+q.x*s,ux=q.x-sx,uz=(z-sz)*.62,r=Math.sqrt(ux*ux+uz*uz),v=0,env=r>2.7?0:Math.exp(-r*r/1.35)*(.16+.84*q.r*q.r+.25*Math.sin(q.x*9+T*2)*q.r);
if(r>3.4&&heat<.02)v=0;
else if(ringing){var a=T%1.6;for(var m=0;m<2;m++){var rr=(a-m*.3)*2.3,o=(r-rr)/.13;if(rr>0)v+=Math.exp(-o*o)*Math.max(0,1-rr/3)*.5}}
else if(talk)v=voice(T-S[1]-r*.5)*env*2.1;
else v=voice(S[2]-S[1]-r*.5)*env*2.1*(1-calm)+calm*.5*env*(.85+.15*Math.sin(T*1.4+q.r*6));
if(mx!==null||heat>.02){var dm=(X-mxl)/120;v+=heat*.4*Math.exp(-dm*dm)*Math.exp(-Math.pow((z-2.2)/.8,2))*(.3+.7*q.r)}
v=Math.max(0,v);
/* the words sit on the left: the field stays low and dim there */
var quiet=wide?Math.min(1,Math.max(0,(X-W*.34)/(W*.2))):1,h=v*(wide?.62:1)*s*(.25+.75*quiet),lit=Math.min(1,v*1.9)*(.3+.7*quiet),ci=Math.min(7,R.f+Math.round((1-quiet)*4))*24+Math.round(lit*23);
(B[ci]||(B[ci]=[])).push(X,h)}
c.lineWidth=w;for(var ci=R.f*24;ci<192;ci++){var P=B[ci];if(!P)continue;c.strokeStyle=PAL[ci/24|0][ci%24];c.beginPath();for(var k=0;k<P.length;k+=2){c.moveTo(P[k],y+.01);c.lineTo(P[k],y-P[k+1])}c.stroke()}}
}
/* landing: bars of sound leave the field, stand as a wave where each line will be, then the wave turns into the words.
   Everything is placed from the clock, so Pause holds it mid-air. */
var LINES=[],BARS=[],placed=false;
function clamp(x){return x<0?0:x>1?1:x}
function measure(){LINES=[];BARS=[];bits.textContent='';placed=false;if(still)return;
var sheet=show.querySelector('.sheet'),wide=W>=960,t0=sheet.style.transition;sheet.style.transition='none';sheet.style.transform='none';
var o=show.getBoundingClientRect(),hr=hero.getBoundingClientRect(),gap=wide?10:11,bw=wide?5:4;
show.querySelectorAll('dd').forEach(function(x){var q=x.getBoundingClientRect(),g=d.createRange();g.selectNodeContents(x);
[].forEach.call(g.getClientRects(),function(r,m){var l=LINES.length,L={el:x,first:m===0,x:r.left-q.left,w:r.width,top:m?r.top-q.top:0,bot:r.bottom-q.top,t:m?LINES[l-1].t+.46:l?Math.max(1.6+l*.28,LINES[l-1].t+.28):1.6};LINES.push(L);
for(var k=0,N=Math.max(3,Math.floor(r.width/gap));k<N;k++){var f=rnd(k+1,l+3),u=(k+.5)/N,i=d.createElement('i'),
fx=wide?hr.width*(.5+.46*(k+f)/N)-o.left+hr.left:o.width*(.1+.8*(k+f)/N),fy=wide?hr.height*(.80+.12*f)+hr.top-o.top:-8-26*f,tx=r.left-o.left+u*r.width-bw/2,ty=(r.top+r.bottom)/2-o.top-10;
i.style.width=bw+'px';bits.appendChild(i);
BARS.push({el:i,ax:fx,ay:fy,bx:fx*.45+tx*.55,by:Math.min(fy,ty)-40-f*110,cx:tx,cy:ty,r:f*80-40,s:1.4+f*2.6,h:.3+rnd(k+9,l)*(.45+.55*Math.sin(u*3.14)),d:.15+l*.1+k*.012,out:L.t+u*.45-.06})}})});
/* the sample label always stays on top: bars pass behind it */
var s=show.querySelector('.sample').getBoundingClientRect();bits.style.clipPath='path(evenodd,"M-3000 -3000H6000V6000H-3000ZM'+Math.round(s.left-o.left)+' '+Math.round(s.top-o.top)+'h'+Math.round(s.width)+'v'+Math.round(s.height)+'h-'+Math.round(s.width)+'z")';
sheet.style.transform='';sheet.offsetWidth;sheet.style.transition=t0}
function place(L){
if(L<0||L>4||!LINES.length){if(placed){placed=false;BARS.forEach(function(b){b.el.style.opacity=0});LINES.forEach(function(l){l.el.style.clipPath=''})}return}
placed=true;
BARS.forEach(function(b){var t=clamp((L-b.d)/1.15),e=t*t*(3-2*t),q=1-e,o=Math.min(clamp((L-b.d)/.15),1-clamp((L-b.out)/.07));b.el.style.opacity=o;if(!o)return;
b.el.style.transform='translate('+(q*q*b.ax+2*q*e*b.bx+e*e*b.cx).toFixed(1)+'px,'+(q*q*b.ay+2*q*e*b.by+e*e*b.cy).toFixed(1)+'px) rotate('+(q*b.r).toFixed(1)+'deg) scaleY('+(b.s*q+b.h*e).toFixed(2)+')'});
LINES.forEach(function(l){var u=clamp((L-l.t)/.45);if(u===0&&!l.first)return;var x=(l.x+u*l.w+(u===1?4:0)).toFixed(1)+'px';
l.el.style.clipPath=u===0?'inset(0 100% 0 0)':'polygon(0 0,'+(l.first?x+' 0,':'100% 0,100% '+l.top+'px,'+x+' '+l.top+'px,')+x+' '+l.bot+'px,0 '+l.bot+'px)'})}
function state(){var s=T<S[1]?1:T<S[2]?2:3;
if(s!==step){step=s;show.dataset.step=s;}
show.dataset.run=run?1:0;place(s===3?T-S[2]:-1);
says.forEach(function(x,i){x.classList.toggle('on',T>=SAY[i])});
steps.forEach(function(x,i){var p=Math.min(1,Math.max(0,(T-S[i])/((i===2?S[2]+3.2:S[i+1])-S[i])));x.style.setProperty('--p',p);if(i+1===s)x.setAttribute('aria-current','step');else x.removeAttribute('aria-current')});
pause.textContent=T>=S[3]?'Replay':run?'Pause':'Play'}
function frame(t){raf=0;var dt=Math.min(.1,last?(t-last)/1000:0);if(run&&last&&!lean){slow=slow*.95+dt*.05;if(slow>.03){lean=true;size()}}last=t;if(run)T+=dt;if(T>=S[3]){T=S[3];run=false}
heat+=((mx===null?0:1)-heat)*.08;state();draw();if(seen&&(run||heat>.02&&!still))go();else last=0}
function go(){if(!raf)raf=requestAnimationFrame(frame)}
steps.forEach(function(x,i){x.addEventListener('click',function(){step=0;T=still&&i<2?S[i+1]-.05:S[i];run=!still;if(still&&i===2)T=S[3];go()})});
pause.hidden=still;pause.addEventListener('click',function(){if(T>=S[3]){T=0;step=0;run=true}else run=!run;go()});
if(!still&&matchMedia('(hover:hover)').matches){hero.addEventListener('pointermove',function(e){mx=mxl=e.clientX;go()});hero.addEventListener('pointerleave',function(){mx=null})}
new IntersectionObserver(function(e){seen=e[0].isIntersecting;if(seen)go()}).observe(hero);
/* menu open, late fonts, rotation: any change of size redraws the field at once, so it never stretches */
function redo(){size();state();draw();go()}
var w0=0,h0=0;function check(){if(hero.clientWidth!==w0||hero.clientHeight!==h0){w0=hero.clientWidth;h0=hero.clientHeight;redo()}}
if('ResizeObserver' in window)new ResizeObserver(check).observe(hero);else addEventListener('resize',check);
if(d.fonts&&d.fonts.ready)d.fonts.ready.then(redo);
check();
})();
