/* The scene beside the four steps. It moves only when the visitor scrolls. On a phone: a narrow strip of
   sound that runs down beside the words (strip, below). On wider screens: one band of bars,
   four shapes (a ring nobody answers, a voice, written lines, two people talking). */
(function(){
var d=document,still=matchMedia('(prefers-reduced-motion:reduce)').matches;
/* an old link to #pricing opens the cost question */
function cost(){var q=d.getElementById('pricing');if(q&&location.hash==='#pricing'){q.open=true;q.scrollIntoView()}}
cost();addEventListener('hashchange',cost);

function clamp(x){return x<0?0:x>1?1:x}
function ease(x){return x*x*(3-2*x)}
function rnd(i){var s=Math.sin(i*127.1+11.7)*43758.5453;return s-Math.floor(s)}
function fit(cv){var r=Math.min(devicePixelRatio||1,2),w=cv.clientWidth,h=cv.clientHeight,c=cv.getContext('2d');cv.width=w*r;cv.height=h*r;c.setTransform(r,0,0,r,0,0);c.lineCap='round';return {c:c,w:w,h:h}}

var cv=d.querySelector('.scene canvas'),li=[].slice.call(d.querySelectorAll('.steps4 li')),G,raf=0,lastP=-1,
BLUE=[74,86,150],GOLD=[255,176,32],HI=[255,222,150],INK=[11,15,43],MOON=[213,218,238];
function voice(u,ph){return (.34+.66*Math.abs(Math.sin(u*21+ph)*Math.cos(u*8.3-ph*.6)))*(.72+.28*Math.sin(u*47+ph*1.7))}
/* where bar i stands in each shape: x, y (centre), half length, angle (0 upright, 1 lying down), colour */
function shape(s,i,N,g,ph){var u=(i+.5)/N,x=g.x0+u*(g.x1-g.x0),y=g.cy,H=g.H,k;
if(s===0){k=Math.max(Math.exp(-Math.pow((u-.33)/.055,2)),Math.exp(-Math.pow((u-.52)/.055,2)));
return [x,y,1+k*H*.17*(.45+.55*rnd(i)),0,k>.25?MOON:BLUE]}
if(s===1){k=Math.pow(Math.sin(Math.PI*(.04+.92*u)),.7);var v=k*voice(u,ph);return [x,y,2+v*H*.5,0,v>.62?HI:GOLD]}
if(s===2){var R=g.rows,n=0,r=0;while(r<R.length-1&&i>=n+R[r]){n+=R[r];r++}
var L=g.sheet,row=L.y+L.h*(.2+.6*r/(R.length-1)),sl=L.w*.76/g.most,a=Math.min(i-n,R[r]-1);return [L.x+L.w*.12+(a+.5)*sl,row,Math.max(1,sl*.5-g.bw*.5-1.2),1,r?INK:GOLD]}
k=Math.pow(Math.sin(Math.PI*(.04+.92*u)),.5);var me=u<.47,q=me?u/.47:(u-.53)/.47,gap=u>.47&&u<.53?0:Math.pow(Math.max(0,Math.sin(Math.PI*clamp(q))),.6);
return [x,y,2+gap*voice(u+.3,ph*.8)*H*.34,0,gap?(me?MOON:GOLD):BLUE]}
var side=false,SIDE=matchMedia('(min-width:960px),(min-width:540px) and (max-height:520px)');function layout(){G=fit(cv);side=SIDE.matches;if(!side){strips();return}var wide=side&&G.w>460,N=wide?84:48,w=G.w,h=G.h,sw=Math.min(w*(wide?.66:.74),760),sh=Math.min(h*(wide?.62:.84),sw*(wide?1.06:.72));
G.N=N;G.x0=w*(wide?.03:.06);G.x1=w*(wide?1.02:.94);G.cy=h*(wide?.5:.48);G.H=h*(wide?.78:.84);G.bw=wide?Math.min(7,(G.x1-G.x0)/N*.52):3.6;
G.sheet={x:(w-sw)/2,y:G.cy-sh/2,w:sw,h:sh};G.rows=wide?[9,16,18,11,17,13]:[7,11,12,8,10];G.most=Math.max.apply(0,G.rows);lastP=-1}
/* which step is being read: 0 to 3, resting on each one */
function progress(){var f=innerHeight*(side?.5:.66),c=li.map(function(x){var r=x.getBoundingClientRect();return side?r.top+r.height/2:r.top+60});
if(f<=c[0])return 0;for(var i=0;i<3;i++)if(f<c[i+1]){var t=(f-c[i])/(c[i+1]-c[i]);return i+(still?Math.round(t):clamp((t-.22)/.56))}return 3}
/* phone: the wave is turned on its side, so each bar is already a line. It grows where you are reading,
   and at step 3 a sheet unrolls over it and the sound is left as lines of writing. */
var ST=9,TXT=[.5,.92,1,.7,.96,.84,.42,.9,.66,.95,.5,.88];
function strips(){var t=li.map(function(x){return x.offsetTop});G.t=t.concat(G.h);G.N=Math.floor(G.h/ST);lastP=-1e9;
G.sy=t[2]+4;G.sh=Math.min(t[3]-t[2]-44,G.w*1.45);G.top=Math.ceil((G.sy+13)/ST);G.end=Math.floor((G.sy+G.sh-13)/ST);if((G.end-G.top)%2)G.end--}
function strip(){var h=still?1e6:Math.max(-60,Math.min(G.h+600,innerHeight*(.72+.18*clamp((cv.clientWidth-108)/40))-cv.getBoundingClientRect().top));if(h===lastP)return;lastP=h;
var c=G.c,w=G.w,m=w/2,B={},edge=Math.min(G.sh,h-G.sy-110),pad=w*.15;
c.clearRect(0,0,w,G.h);
if(edge>1){c.fillStyle='#fff';c.beginPath();var r=Math.min(w*.13,edge/2);if(c.roundRect)c.roundRect(0,G.sy,w,edge,r);else c.rect(0,G.sy,w,edge);c.fill()}
for(var i=0;i<G.N;i++){var y=(i+.5)*ST,k=3;while(k&&y<G.t[k])k--;
var u=(y-G.t[k])/(G.t[k+1]-G.t[k]-(k<3?38:0)),e=ease(clamp((h-y)/110)),x=m,l=0,col=BLUE,v,ey=G.sy+edge-10,on=edge>1&&y>=G.sy&&y<ey;
if(edge>1&&y>=ey&&y<ey+17&&k===2&&y<G.sy+G.sh)continue;
if(u<1){
if(k===0){v=Math.max(Math.exp(-Math.pow((u-.27)/.085,2)),Math.exp(-Math.pow((u-.62)/.085,2)));l=v>.12?v*m*.74*(.5+.5*rnd(i)):0;if(v>.3)col=MOON}
else if(k===1){v=Math.pow(Math.sin(Math.PI*clamp(.05+.9*u)),.6)*voice(u,2.1);l=Math.min(m*.95,v*m*1.5);col=v>.58?HI:GOLD}
else if(k===3){var me=u<.48,q=me?u/.45:(u-.55)/.45;if(q>0&&q<1){v=Math.pow(Math.sin(Math.PI*q),.5)*voice(u+.3,1.3);l=Math.min(w*.31,v*w*.5);x=me?w*.35:w*.65;col=me?MOON:GOLD}}
else if(i>=G.top&&i<G.end){v=.3+.7*voice(u,4.4);l=Math.min(m*.95,v*m*1.1);col=GOLD;
/* two bars side by side make one written line */
var n=i-G.top,row=n>>1,half=(w-2*pad)*TXT[row%TXT.length]/2,z=ease(clamp((ey-y)/34+1)),right=n%2;
if(edge<=1)z=0;
if(on)col=row?INK:GOLD;
x+=(pad+half*(right?1.5:.5)-x)*z;l+=(half/2-1.7-l)*z;y+=(right?-.5:.5)*ST*z;if(z===1)l=half/2+(right?0:1)}
else if(on)continue}
l=Math.max(.01,l*e);if(e<.25)col=BLUE;x=m+(x-m)*e;
col='rgb('+col.join()+')';(B[col]||(B[col]=[])).push(x-l,y,x+l,y)}
c.lineWidth=3.6;for(var s in B){c.strokeStyle=s;c.beginPath();for(var j=0;j<B[s].length;j+=4){c.moveTo(B[s][j],B[s][j+1]);c.lineTo(B[s][j+2],B[s][j+3])}c.stroke()}}
function draw(){raf=0;if(!side){strip();return}var p=progress();if(p===lastP)return;lastP=p;
var c=G.c,a=Math.min(2,Math.floor(p)),t=p-a,ph=p*5.2,B={},paper=p<2?ease(clamp((p-1.64)*4.4)):1-ease(clamp((p-2.05)*3.2));
c.clearRect(0,0,G.w,G.h);
var glow=Math.max(ease(clamp(1-Math.abs(p-1)*1.1)),.55*ease(clamp(p-2)),.35*paper),gr=c.createRadialGradient(G.w/2,G.cy,0,G.w/2,G.cy,Math.min(G.w*.5,G.cy,G.h-G.cy));
gr.addColorStop(0,'rgba(255,176,32,'+(.2*glow).toFixed(3)+')');gr.addColorStop(.5,'rgba(255,176,32,'+(.07*glow).toFixed(3)+')');gr.addColorStop(1,'rgba(255,176,32,0)');c.fillStyle=gr;c.fillRect(0,0,G.w,G.h);
if(paper>.01){var s=G.sheet,lift=(1-paper)*36;c.globalAlpha=clamp(paper*2.6);c.fillStyle='#fff';c.beginPath();if(c.roundRect)c.roundRect(s.x,s.y+lift,s.w,s.h,24);else c.rect(s.x,s.y+lift,s.w,s.h);c.fill();c.globalAlpha=1}
for(var i=0;i<G.N;i++){var A=shape(a,i,G.N,G,ph),Z=shape(a+1,i,G.N,G,ph),sg=a===1?.22:.45,e=ease(clamp(t*(1+sg)-sg*(i/G.N))),
/* upright bars shorten first and turn second, so they never cross in a tangle; standing up again runs the other way */
m=a===1?ease(clamp((e-.3)/.7)):a===2?ease(clamp(e/.75)):e,g2=a===1?ease(clamp(e/.5)):a===2?ease(clamp((e-.5)/.5)):e,ec=a===1?ease(clamp((t-.7)/.2)):a===2?ease(clamp((t-.08)/.3)):e,
x=A[0]+(Z[0]-A[0])*m,y=A[1]+(Z[1]-A[1])*m-Math.sin(m*Math.PI)*G.H*.05*(rnd(i+5)-.5),l=A[2]+(Z[2]-A[2])*g2,an=(A[3]+(Z[3]-A[3])*m)*Math.PI/2,dx=Math.sin(an)*l,dy=Math.cos(an)*l,
col='rgb('+A[4].map(function(v,k){return Math.round((v+(Z[4][k]-v)*ec)/6)*6})+')';
(B[col]||(B[col]=[])).push(x-dx,y-dy,x+dx,y+dy+.01)}
c.lineWidth=G.bw;for(var k in B){c.strokeStyle=k;c.beginPath();for(var j=0;j<B[k].length;j+=4){c.moveTo(B[k][j],B[k][j+1]);c.lineTo(B[k][j+2],B[k][j+3])}c.stroke()}}
function ask(){if(!raf)raf=requestAnimationFrame(draw)}

/* the wave along the foot of the gold screen: drawn once */
var gold=d.querySelector('.cta canvas');
function wave(){var g=fit(gold),st=innerWidth>=960?17:11,N=Math.ceil(g.w/st);g.c.lineWidth=st*.46;g.c.strokeStyle='#0B0F2B';g.c.beginPath();
for(var i=0;i<N;i++){var u=i/N,v=voice(u*1.3,2.1)*(.3+.7*Math.pow(Math.sin(Math.PI*clamp(u*.86+.1)),2)),x=(i+.5)*st;g.c.moveTo(x,g.h+20);g.c.lineTo(x,g.h-8-v*g.h*.84)}g.c.stroke()}

var w0=0,h0=0;
function size(){if(cv.clientWidth!==w0||cv.clientHeight!==h0){w0=cv.clientWidth;h0=cv.clientHeight;layout();draw();wave()}}
size();addEventListener('resize',function(){size();ask()});addEventListener('scroll',ask,{passive:true});
if(d.fonts&&d.fonts.ready)d.fonts.ready.then(function(){size();ask()});
})();
