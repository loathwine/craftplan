// xmas-lucia-fable — prompt:
// Saint Lucia wearing a crown of candles...

const rnd=(x,z)=>{const s=Math.sin(x*12.9898+z*78.233)*43758.5453;return s-Math.floor(s);};
function box(x1,y1,z1,x2,y2,z2,id){
  for(let x=Math.min(x1,x2);x<=Math.max(x1,x2);x++)
    for(let y=Math.min(y1,y2);y<=Math.max(y1,y2);y++)
      for(let z=Math.min(z1,z2);z<=Math.max(z1,z2);z++) block(x,y,z,id);
}
function ell(cx,y,cz,rx,rz,id){
  for(let x=-Math.ceil(rx);x<=Math.ceil(rx);x++)
    for(let z=-Math.ceil(rz);z<=Math.ceil(rz);z++)
      if((x*x)/(rx*rx)+(z*z)/(rz*rz)<=1) block(cx+x,y,cz+z,id);
}
function ball(cx,cy,cz,r,id){
  const R=Math.ceil(r),bx=Math.round(cx),by=Math.round(cy),bz=Math.round(cz);
  for(let x=bx-R;x<=bx+R;x++)for(let y=by-R;y<=by+R;y++)for(let z=bz-R;z<=bz+R;z++)
    if((x-cx)*(x-cx)+(y-cy)*(y-cy)+(z-cz)*(z-cz)<=r*r) block(x,y,z,id);
}
function limb(x1,y1,z1,x2,y2,z2,r,id){
  const n=Math.ceil(Math.hypot(x2-x1,y2-y1,z2-z1)*2);
  for(let i=0;i<=n;i++){const t=i/n;ball(x1+(x2-x1)*t,y1+(y2-y1)*t,z1+(z2-z1)*t,r,id);}
}

// ---------- clear room for the two background spruces ----------
for(const sx of [-13,13])
  for(let x=-5;x<=5;x++)for(let z=-5;z<=5;z++)
    if(x*x+z*z<=26) box(sx+x,0,6+z,sx+x,10,6+z,AIR);

// ---------- cobbled plaza with snowy rim ----------
for(let x=-16;x<=16;x++)for(let z=-15;z<=9;z++){
  const e=(x*x)/225+((z+3)*(z+3))/121;
  if(e>1) continue;
  box(x,0,z,x,9,z,AIR);
  const r=rnd(x,z);
  let g=r<0.22?STONE:COBBLE;
  if(e>0.7&&r>0.45) g=SNOW;
  block(x,-1,z,g);
  if(e>0.86&&rnd(z,x+7)>0.5) block(x,0,z,SNOW);
}

// ---------- snow-laden spruces (background) ----------
function spruce(cx,cz){
  box(cx,0,cz,cx,1,cz,OAK_LOG);
  const R=[4.3,3.4,3.8,2.9,3.2,2.3,2.6,1.7,1.9,1.0,1.0];
  for(let i=0;i<R.length;i++){
    const y=2+i,r=R[i],nr=(i+1<R.length)?R[i+1]:0;
    for(let x=-5;x<=5;x++)for(let z=-5;z<=5;z++){
      const h=Math.hypot(x,z);
      if(h>r) continue;
      block(cx+x,y,cz+z,(nr<r&&h>nr-0.25)?SNOW:LEAVES);
    }
  }
  block(cx,13,cz,SNOW);
}
spruce(-13,6);
spruce(13,6);

// ================= SAINT LUCIA =================
// ---------- bell-shaped white gown ----------
const gr=y=>{const t=Math.max(0,(12-y)/12),f=Math.pow(t,1.35);return [3.4+4.6*f,2.9+4.1*f];};
for(let y=0;y<=11;y++){
  const [rx,rz]=gr(y);
  const ix=rx-2.3,iz=rz-2.3;
  for(let x=-9;x<=9;x++)for(let z=-8;z<=8;z++){
    const o=(x*x)/(rx*rx)+(z*z)/(rz*rz);
    if(o>1) continue;
    if(y<11&&ix>1&&iz>1&&(x*x)/(ix*ix)+(z*z)/(iz*iz)<1) continue;
    let id=WHITE;
    const a=Math.atan2(z,x);
    const k=Math.round(a*11/(2*Math.PI));
    const da=Math.abs(a-k*2*Math.PI/11);
    const fh=3+(((k+6)*7)%5)*1.5;
    if(o>0.62&&da<0.09&&y<=fh) id=LIGHT_GRAY;
    block(x,y,z,id);
  }
}

// ---------- red sash + hanging tails ----------
for(let y=12;y<=14;y++) ell(0,y,0,3.8,3.2,RED);
[[-0.95,4],[-1.25,6]].forEach(([a,yEnd])=>{
  for(let y=12;y>=yEnd;y--){
    const [rx,rz]=y>11?[3.8,3.2]:gr(y);
    block(Math.round((rx+0.3)*Math.cos(a)),y,Math.round((rz+0.3)*Math.sin(a)),RED);
  }
});
block(3,13,-3,RED);block(2,13,-4,RED);

// ---------- torso ----------
for(let y=15;y<=19;y++) ell(0,y,0,y>=18?4.2:3.6,2.6,WHITE);

// ---------- neck + head + blonde hair ----------
box(-1,20,-1,1,20,1,SAND);
const HY=24;
for(let dx=-5;dx<=5;dx++)for(let dy=-5;dy<=5;dy++)for(let dz=-5;dz<=5;dz++){
  const h2=dx*dx+dz*dz,d2=h2+dy*dy;
  let id=null;
  if(d2<=16) id=SAND;
  if(d2<=23){
    if(dy>=3||dz>=1||(Math.abs(dx)>=4&&dz>=-2)||(dy===2&&h2>12&&dz>=-3)) id=YELLOW;
  }
  if(id!==null) block(dx,HY+dy,dz,id);
}
// long hair down the back
for(let y=12;y<=20;y++){
  const w=y>=15?3:(y>=13?2:1);
  box(-w,y,3,w,y,3,YELLOW);
  if(y>=16) box(-2,y,4,2,y,4,YELLOW);
}
box(-3,20,2,3,20,2,YELLOW);
box(-1,21,4,1,21,4,YELLOW);
// locks over the shoulders
for(const s of [-1,1]){
  box(3*s,20,-2,4*s,20,1,YELLOW);
  box(3*s,21,-1,4*s,21,0,YELLOW);
  box(3*s,s>0?15:16,-2,3*s,19,-2,YELLOW);
}

// ---------- arms (wide sleeves) + clasped hands + candle ----------
for(const s of [-1,1]){
  limb(4*s,18,0,5*s,14,-1,1.5,SNOW);
  limb(5*s,14,-1,2*s,15,-4,1.5,SNOW);
}
box(-1,14,-6,1,15,-5,SAND);
block(0,16,-6,WHITE);block(0,17,-6,WHITE);
block(0,18,-6,FIRE);

// ---------- face ----------
block(-2,25,-3,BLACK);block(2,25,-3,BLACK);
block(-3,23,-2,PINK);block(3,23,-2,PINK);
block(0,23,-3,RED);

// ---------- lingonberry wreath ----------
const leaf=(x,y,z)=>{
  const r=rnd(x*3+y,z*5-y);
  block(x,y,z,r<0.17?RED:(r<0.45?GREEN:LEAVES));
};
for(let dx=-5;dx<=5;dx++)for(let dz=-5;dz<=5;dz++){
  const h2=dx*dx+dz*dz;
  if(h2>14&&h2<=22) leaf(dx,27,dz);
  if(h2>7&&h2<=20) leaf(dx,28,dz);
}

// ---------- crown of candles ----------
[[0,-4],[2,-3],[-2,-3],[4,0],[-4,0],[2,3],[-2,3]].forEach(([x,z])=>{
  box(x,29,z,x,31,z,WHITE);
  block(x,32,z,FIRE);
});

// ================= ATTENDANTS =================
function kid(cx,cz,s,o){
  for(let y=0;y<=6;y++){const r=3.3-1.5*y/6;ell(cx,y,cz,r,r,WHITE);}
  box(cx-1,7,cz-1,cx+1,9,cz+1,WHITE);
  if(o.belt) box(cx-1,7,cz-1,cx+1,7,cz+1,o.belt);
  const hy=12;
  for(let dx=-2;dx<=2;dx++)for(let dy=-2;dy<=2;dy++)for(let dz=-2;dz<=2;dz++){
    if(dx*dx+dy*dy+dz*dz>6) continue;
    let id=SAND;
    if(dy===2||dz>=1||(Math.abs(dx)===2&&dz>=o.side)||(dy===1&&dz<=-2)) id=o.hair;
    block(cx+dx,hy+dy,cz+dz,id);
  }
  block(cx-1,hy,cz-2,BLACK);block(cx+1,hy,cz-2,BLACK);
  block(cx,hy-1,cz-2,RED);
  if(o.long) box(cx-1,6,cz+2,cx+1,10,cz+2,o.hair);
  // outer arm reaching forward
  block(cx+2*s,9,cz,WHITE);block(cx+2*s,8,cz-1,WHITE);block(cx+2*s,8,cz-2,WHITE);
  // inner arm hanging
  box(cx-2*s,7,cz,cx-2*s,9,cz,WHITE);
  block(cx-2*s,6,cz,SAND);
  if(o.tinsel){
    for(let dx=-2;dx<=2;dx++)for(let dz=-2;dz<=2;dz++){
      const h2=dx*dx+dz*dz;
      if(h2>2&&h2<=5) block(cx+dx,hy+2,cz+dz,IRON);
    }
    block(cx+2*s,8,cz-3,SAND);
    box(cx+2*s,9,cz-3,cx+2*s,10,cz-3,WHITE);
    block(cx+2*s,11,cz-3,FIRE);
  }
  if(o.star){
    // pointed star-boy hat
    for(let dx=-2;dx<=2;dx++)for(let dz=-2;dz<=2;dz++){
      const h2=dx*dx+dz*dz;
      if(h2<=4) block(cx+dx,15,cz+dz,WHITE);
      if(h2<=2) block(cx+dx,16,cz+dz,WHITE);
      if(h2<=1){block(cx+dx,17,cz+dz,WHITE);block(cx+dx,18,cz+dz,WHITE);}
    }
    box(cx,19,cz,cx,20,cz,WHITE);
    block(cx-1,15,cz-1,GOLD);block(cx+1,16,cz-1,GOLD);block(cx,18,cz-1,GOLD);
    // star on a stick
    const wx=cx+2*s,wz=cz-3;
    box(wx,5,wz,wx,16,wz,BROWN);
    block(wx,8,wz,SAND);
    const rows=[[2,[0]],[1,[-1,0,1]],[0,[-2,-1,0,1,2]],[-1,[-1,0,1]],[-2,[-1,1]]];
    rows.forEach(([dy,xs])=>xs.forEach(dx=>block(wx+dx,18+dy,wz,GOLD)));
    block(wx,18,wz,GLOWSTONE);
  }
}
kid(-11,-5,-1,{hair:BROWN,side:-1,long:true,belt:RED,tinsel:true});
kid(11,-5,1,{hair:ORANGE,side:0,star:true});

// ---------- candles standing on the plaza ----------
[[0,-11,1],[-4,-10,2],[4,-10,2],[-8,-9,1],[8,-9,1]].forEach(([x,z,h])=>{
  box(x,0,z,x,h-1,z,WHITE);
  block(x,h,z,FIRE);
});