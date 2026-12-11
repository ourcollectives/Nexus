/* Deterministic low-density constellations; drawn once per size, never a frame-by-frame canvas loop. */
(()=>{'use strict';
 const canvas=document.getElementById('nexusSkyCanvas');const holder=document.getElementById('nexusSky');
 if(!canvas||!holder)return;const ctx=canvas.getContext('2d',{alpha:true});if(!ctx)return;
 let next=0;const seed=2166136261;function rand(){next=(Math.imul(next,1664525)+1013904223)>>>0;return next/4294967296}
 function draw(){const {width:w,height:h}=holder.getBoundingClientRect();if(!w||!h)return;
  const ratio=Math.min(devicePixelRatio||1,2);canvas.width=Math.round(w*ratio);canvas.height=Math.round(h*ratio);ctx.setTransform(ratio,0,0,ratio,0,0);ctx.clearRect(0,0,w,h);next=seed;
  const density=Math.min(160,Math.max(64,Math.round(w*h/8400)));
  for(let i=0;i<density;i++){const x=rand()*w,y=rand()*h,r=rand()*.87+.38,a=rand()*.49+.15;
   const tone=rand();ctx.fillStyle=tone>.91?`rgba(181,159,243,${a})`:tone>.58?`rgba(165,189,225,${a})`:`rgba(225,232,248,${a})`;ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fill();
   if(tone>.97){ctx.strokeStyle=`rgba(189,166,249,${a*.65})`;ctx.lineWidth=.45;ctx.beginPath();ctx.moveTo(x-2.6,y);ctx.lineTo(x+2.6,y);ctx.moveTo(x,y-2.6);ctx.lineTo(x,y+2.6);ctx.stroke()}
  }
 }
 let queued=false;const refresh=()=>{if(!queued){queued=true;requestAnimationFrame(()=>{queued=false;draw()})}};
 if('ResizeObserver'in window){const ro=new ResizeObserver(refresh);ro.observe(holder)}else addEventListener('resize',refresh,{passive:true});refresh();
})();
