// xmas-nativity-opus — prompt:
// a nativity scene in a stable under a bright star...

function hh(x,y,z){let n=(Math.imul(x|0,374761393)+Math.imul(y|0,668265263)+Math.imul(z|0,1274126177))|0;n=Math.imul(n^(n>>>13),1274126177);n^=n>>>16;return (n>>>0)/4294967296;}

// ---------- SITE PREP ----------
cube(-21,0,-19,21,16,15,AIR);
for(let x=-20;x<=20;x++)for(let z=-12;z<=10;z++)block(x,-1,z,hh(x,0,z)<0.05?DIRT:GRASS);
// winding path to the stable
for(let z=-12;z<=-2;z++){const off=Math.round(Math.sin(z*0.45)*1.5);for(let dx=-1;dx<=1;dx++){const r=hh(dx+off,1,z);block(off+dx,-1,z,r<0.3?COBBLE:(r<0.65?SAND:DIRT));}}

// ---------- STABLE ----------
const ROOF=x=>9+Math.round((10-Math.abs(x))*0.7);
// straw floor
for(let x=-7;x<=7;x++)for(let z=-2;z<=7;z++)block(x,-1,z,hh(x,3,z)<0.35?SAND:YELLOW);
for(let x=-7;x<=7;x++)for(let z=-1;z<=7;z++)if(hh(x,4,z)<0.07)block(x,0,z,YELLOW);
// back wall
for(let x=-7;x<=7;x++)for(let y=0;y<=8;y++)block(x,y,8,y===0?COBBLE:(hh(x,y,8)<0.25?BROWN:PLANKS));
line(2,4,8,5,4,8,OAK_LOG);line(2,7,8,5,7,8,OAK_LOG);line(2,5,8,2,6,8,OAK_LOG);line(5,5,8,5,6,8,OAK_LOG);
cube(3,5,8,4,6,8,AIR);
line(-7,4,8,1,4,8,OAK_LOG);
// left wall (full, with window)
for(let z=-1;z<=7;z++)for(let y=0;y<=8;y++)block(-8,y,z,y===0?COBBLE:(hh(-8,y,z)<0.25?BROWN:PLANKS));
cube(-8,4,2,-8,6,4,AIR);
// right wall (half height, open above)
for(let z=-1;z<=7;z++)for(let y=0;y<=3;y++)block(8,y,z,y===0?COBBLE:(hh(8,y,z)<0.25?BROWN:PLANKS));
line(8,3,-1,8,3,7,OAK_LOG);
for(const z of [1,4])line(8,4,z,8,7,z,OAK_LOG);
// posts
for(const [x,z] of [[-8,-2],[8,-2],[-8,8],[8,8],[0,8]])line(x,0,z,x,8,z,OAK_LOG);
// beams
line(-9,8,-2,9,8,-2,OAK_LOG);line(-9,8,8,9,8,8,OAK_LOG);
line(-8,8,-2,-8,8,8,OAK_LOG);line(8,8,-2,8,8,8,OAK_LOG);
line(-8,9,-2,-8,9,8,OAK_LOG);line(8,9,-2,8,9,8,OAK_LOG);
// braces
line(-8,6,-2,-6,8,-2,OAK_LOG);line(8,6,-2,6,8,-2,OAK_LOG);
// gables
for(const z of [-2,8])for(let x=-8;x<=8;x++)for(let y=9;y<ROOF(x);y++)
  block(x,y,z,(x===0||y===9)?OAK_LOG:(hh(x,y,z)<0.3?BROWN:PLANKS));
// thatched roof
for(let x=-10;x<=10;x++){const ry=ROOF(x);for(let z=-3;z<=9;z++){
  const r=hh(x,ry,z);
  if(r>0.97&&Math.abs(x)>2&&z>0&&z<8)continue;
  let m;
  if(x===0)m=OAK_LOG;else if(z===-3||z===9)m=BROWN;else m=r<0.15?YELLOW:(r<0.32?BROWN:SAND);
  block(x,ry,z,m);
}}
// hanging lantern
block(-5,7,-2,IRON);block(-5,6,-2,GLOWSTONE);block(-5,5,-2,IRON);
// hay bales
cube(-7,0,-1,-6,1,0,YELLOW);block(-7,2,0,YELLOW);
cube(6,0,-1,7,0,0,YELLOW);block(7,1,-1,YELLOW);block(7,1,0,SAND);

// ---------- MANGER + CHILD ----------
for(const x of [-2,2])for(const z of [2,3]){block(x,0,z,OAK_LOG);block(x,2,z,PLANKS);}
cube(-2,1,2,2,1,3,PLANKS);
cube(-1,2,2,1,2,3,YELLOW);
block(-1,0,1,YELLOW);block(1,0,1,SAND);
cube(-1,3,2,0,3,3,WHITE);block(0,3,2,LIGHT_GRAY);
block(1,3,2,SAND);block(1,3,3,BROWN);
block(1,4,3,GLOWSTONE);

// ---------- FIGURE HELPERS ----------
function halo(cx,cy,z){for(let dx=-2;dx<=2;dx++)for(let dy=-2;dy<=2;dy++){const d=Math.hypot(dx,dy);if(d>1.6&&d<2.4)block(cx+dx,cy+dy,z,GOLD);}}
function head(cx,hy,cz,o){
  cube(cx-1,hy,cz-1,cx+1,hy+1,cz+1,o.skin);
  block(cx-1,hy+1,cz-1,o.eye||BLACK);block(cx+1,hy+1,cz-1,o.eye||BLACK);
  if(o.beard){line(cx-1,hy,cz-1,cx+1,hy,cz-1,o.beard);block(cx,hy-1,cz-2,o.beard);}
  const hc=o.hood;
  cube(cx-1,hy+2,cz-1,cx+1,hy+2,cz+1,hc);
  cube(cx-1,hy,cz+1,cx+1,hy+1,cz+1,hc);
  if(o.veil){cube(cx-1,hy,cz,cx-1,hy+1,cz,hc);cube(cx+1,hy,cz,cx+1,hy+1,cz,hc);
    for(const s of [-1,1]){block(cx+2*s,hy,cz,hc);block(cx+2*s,hy+1,cz,hc);}}
  if(o.band)line(cx-1,hy+2,cz-1,cx+1,hy+2,cz-1,o.band);
  if(o.crown){
    for(let dx=-1;dx<=1;dx++)for(let dz=-1;dz<=1;dz++)block(cx+dx,hy+3,cz+dz,(dx||dz)?GOLD:o.robe);
    for(const [dx,dz] of [[-1,-1],[1,-1],[-1,1],[1,1],[0,-1]])block(cx+dx,hy+4,cz+dz,GOLD);
    block(cx,hy+3,cz-1,o.gem||RED);
  }
}
function standing(cx,cz,o){
  const y0=o.y0||0;
  cube(cx-1,y0,cz-1,cx+1,y0+3,cz+1,o.robe);
  if(o.flare){line(cx-2,y0,cz-1,cx-2,y0,cz+1,o.robe);line(cx+2,y0,cz-1,cx+2,y0,cz+1,o.robe);line(cx-1,y0,cz-2,cx+1,y0,cz-2,o.trim||o.robe);}
  if(o.trim)line(cx,y0,cz-1,cx,y0+2,cz-1,o.trim);
  if(o.belt)line(cx-1,y0+3,cz-1,cx+1,y0+3,cz-1,o.belt);
  cube(cx-1,y0+4,cz-1,cx+1,y0+5,cz+1,o.mantle);
  for(const s of [-1,1]){block(cx+2*s,y0+5,cz,o.mantle);block(cx+2*s,y0+4,cz,o.mantle);}
  if(o.cape){cube(cx-1,y0+1,cz+2,cx+1,y0+5,cz+2,o.cape);cube(cx-1,y0,cz+2,cx+1,y0,cz+3,o.cape);}
  if(!o.noHands){block(cx-1,y0+4,cz-2,o.mantle);block(cx+1,y0+4,cz-2,o.mantle);block(cx,y0+4,cz-2,o.skin);}
  head(cx,y0+6,cz,o);
  if(o.halo)halo(cx,y0+7,cz+2);
}
function kneeling(cx,cz,o){
  cube(cx-1,0,cz-1,cx+1,1,cz+2,o.robe);
  cube(cx-1,2,cz-1,cx+1,3,cz+1,o.mantle);
  if(o.front)line(cx,0,cz-1,cx,3,cz-1,o.front);
  for(const s of [-1,1]){block(cx+2*s,3,cz,o.mantle);block(cx+2*s,2,cz,o.mantle);}
  block(cx-1,3,cz-2,o.mantle);block(cx+1,3,cz-2,o.mantle);block(cx,3,cz-2,o.skin);
  if(o.pray)block(cx,4,cz-2,o.skin);
  head(cx,4,cz,o);
  if(o.halo)halo(cx,5,cz+2);
}

// ---------- HOLY FAMILY ----------
kneeling(-4,1,{robe:BLUE,mantle:BLUE,front:WHITE,skin:SAND,hood:BLUE,band:WHITE,veil:true,halo:true,pray:true});
standing(5,3,{robe:BROWN,mantle:ORANGE,belt:BLACK,skin:SAND,hood:BROWN,beard:BROWN,halo:true});
line(7,0,2,7,9,2,OAK_LOG);block(7,10,2,OAK_LOG);block(6,10,2,OAK_LOG);block(6,9,2,OAK_LOG);

// ---------- OX (lying, facing the manger) ----------
cube(-7,0,5,-4,2,7,BROWN);
block(-6,1,5,WHITE);block(-5,2,5,WHITE);block(-4,1,5,WHITE);block(-7,2,6,WHITE);
cube(-3,1,5,-2,3,6,BROWN);
cube(-1,1,5,-1,2,6,LIGHT_GRAY);block(-1,1,5,PINK);
block(-2,3,5,BLACK);
block(-3,3,4,WHITE);block(-3,4,4,WHITE);block(-3,3,7,WHITE);block(-3,4,7,WHITE);

// ---------- DONKEY (standing, head over the manger) ----------
for(const x of [2,6])for(const z of [6,7])line(x,0,z,x,2,z,GRAY);
cube(2,3,6,6,5,7,GRAY);
line(3,3,6,5,3,6,LIGHT_GRAY);
cube(1,5,6,1,6,7,GRAY);
line(1,7,6,1,7,7,BLACK);
cube(-1,6,6,0,7,7,GRAY);
block(-2,6,6,LIGHT_GRAY);block(-2,6,7,LIGHT_GRAY);
block(-1,7,6,BLACK);
block(0,8,6,GRAY);block(0,9,6,GRAY);block(0,8,7,GRAY);block(0,9,7,GRAY);
line(7,4,7,7,2,7,GRAY);

// ---------- THREE KINGS ----------
kneeling(-11,-3,{robe:RED,mantle:RED,front:GOLD,skin:SAND,hood:WHITE,beard:WHITE,crown:true,gem:NEON_BLUE});
cube(-12,2,-5,-10,3,-5,GOLD);block(-11,2,-6,RED);
standing(-15,-6,{robe:PURPLE,mantle:PURPLE,trim:GOLD,belt:GOLD,flare:true,cape:BLUE,skin:SAND,hood:BROWN,beard:BROWN,crown:true,gem:NEON_RED,noHands:true});
block(-13,4,-7,PURPLE);block(-12,4,-7,SAND);block(-12,3,-7,IRON);block(-12,2,-7,GOLD);block(-12,1,-7,COPPER);
block(-11,3,-7,STEAM);
block(-16,4,-7,PURPLE);block(-17,4,-7,SAND);
standing(-19,-3,{robe:GREEN,mantle:GREEN,trim:GOLD,belt:GOLD,flare:true,cape:ORANGE,skin:BROWN,hood:BLACK,beard:BLACK,crown:true,gem:NEON_BLUE});
block(-19,4,-5,GOLD);block(-19,3,-5,COPPER);block(-19,2,-5,COPPER);

// ---------- CAMEL ----------
for(const x of [-19,-15])for(const z of [3,5]){line(x,0,z,x,4,z,SAND);block(x,2,z,BROWN);}
cube(-20,5,3,-14,7,5,SAND);
cube(-18,8,3,-16,9,5,SAND);line(-17,10,3,-17,10,5,SAND);
cube(-19,5,2,-15,8,2,RED);line(-19,5,2,-15,5,2,GOLD);block(-17,8,2,GOLD);block(-19,4,2,GOLD);block(-15,4,2,GOLD);
cube(-19,8,3,-19,8,5,RED);cube(-15,8,3,-15,8,5,RED);
line(-21,6,4,-21,4,4,BROWN);
cube(-13,6,4,-12,8,4,SAND);
cube(-12,9,4,-11,10,4,SAND);
cube(-11,11,4,-8,12,4,SAND);
block(-8,11,4,BROWN);block(-9,12,4,BLACK);block(-11,13,4,SAND);
block(-10,11,4,RED);block(-12,10,4,RED);

// ---------- SHEPHERDS ----------
standing(12,-3,{robe:BROWN,mantle:LIGHT_GRAY,flare:true,belt:BROWN,skin:SAND,hood:WHITE,band:RED,veil:true,beard:GRAY});
line(14,0,-4,14,10,-4,OAK_LOG);block(14,11,-4,OAK_LOG);block(13,11,-4,OAK_LOG);block(13,10,-4,OAK_LOG);
kneeling(9,-8,{robe:GRAY,mantle:BROWN,skin:SAND,hood:LIGHT_GRAY,band:BLUE,veil:true});
cube(8,3,-10,10,3,-10,WHITE);block(11,3,-10,BLACK);block(11,4,-10,BLACK);block(8,2,-10,BLACK);block(10,2,-10,BLACK);

// sheep
function sheep(x,z,lying){
  const b=lying?0:1;
  cube(x,b,z,x+2,b+1,z+1,WHITE);
  block(x+1,b+2,z,WHITE);
  if(!lying)for(const dx of [0,2])for(const dz of [0,1])block(x+dx,0,z+dz,BLACK);
  cube(x-1,b+1,z,x-1,b+2,z+1,BLACK);
  block(x-1,b+2,z-1,BLACK);
}
sheep(11,-12,false);sheep(18,-5,false);sheep(13,1,true);sheep(3,-6,false);sheep(19,-12,true);

// campfire
for(let dx=-1;dx<=1;dx++)for(let dz=-1;dz<=1;dz++)if(dx||dz)block(16+dx,0,-9+dz,COBBLE);
block(16,0,-9,OAK_LOG);block(16,1,-9,FIRE);
line(19,0,-10,19,0,-8,OAK_LOG);

// ---------- HERALD ANGEL ----------
(function(){
  const cx=12,cz=-9,y0=14;
  block(cx,y0-2,cz,WHITE);
  for(const [dx,dz] of [[0,0],[1,0],[-1,0],[0,1],[0,-1]])block(cx+dx,y0-1,cz+dz,WHITE);
  standing(cx,cz,{y0,robe:WHITE,mantle:WHITE,belt:GOLD,skin:SAND,hood:YELLOW,veil:true,halo:true});
  const tops=[6,7,8,9,10,10],bots=[3,4,5,6,8,9];
  for(const s of [-1,1])for(let k=1;k<=6;k++){
    const x=cx+s*(1+k);
    for(let y=bots[k-1];y<=tops[k-1];y++)block(x,y0+y,cz+1,y===bots[k-1]?LIGHT_GRAY:WHITE);
  }
  line(cx,y0+6,cz-2,cx-3,y0+9,cz-4,GOLD);
  cube(cx-4,y0+9,cz-5,cx-3,y0+10,cz-4,GOLD);
})();

// ---------- STAR OF BETHLEHEM ----------
const SX=0,SY=27,SZ=2;
sphere(SX,SY,SZ,1.5,GLOWSTONE);
for(const [dx,dy,L] of [[0,1,5],[0,-1,9],[1,0,6],[-1,0,6],[1,1,3],[-1,1,3],[1,-1,3],[-1,-1,3]]){
  for(let t=1;t<=L;t++){
    const x=SX+dx*t,y=SY+dy*t;
    block(x,y,SZ,t<=L*0.5?GLOWSTONE:(t===L?YELLOW:GOLD));
    if(!(dx&&dy)&&t<=Math.ceil(L*0.35)){
      const px=dy?1:0,py=dx?1:0;
      block(x+px,y+py,SZ,GOLD);block(x-px,y-py,SZ,GOLD);
      block(x,y,SZ-1,YELLOW);block(x,y,SZ+1,YELLOW);
    }
  }
}
// distant twinkling stars
for(const [x,y,z] of [[-15,31,12],[14,31,14],[-20,26,14],[20,28,12],[7,32,15],[-8,32,14]]){
  block(x,y,z,GLOWSTONE);block(x+1,y,z,YELLOW);block(x-1,y,z,YELLOW);block(x,y+1,z,YELLOW);block(x,y-1,z,YELLOW);
}

// ---------- PALMS ----------
function palm(bx,bz,h,lx,lz){
  let tx=bx,tz=bz;
  for(let y=0;y<=h;y++){const f=(y/h)*(y/h);tx=bx+Math.round(lx*f);tz=bz+Math.round(lz*f);block(tx,y,tz,y%3===0?BROWN:OAK_LOG);}
  block(tx,h+1,tz,GREEN);
  for(let i=0;i<8;i++){const a=i*Math.PI/4+0.3,ca=Math.cos(a),sa=Math.sin(a);
    for(let t=1;t<=6;t++){const drop=Math.round(t*t/8);block(tx+Math.round(ca*t),h+1-drop,tz+Math.round(sa*t),t<=3?GREEN:LIME);}}
  block(tx+1,h-1,tz,BROWN);block(tx-1,h-1,tz,BROWN);block(tx,h-1,tz+1,BROWN);
}
palm(-16,10,12,2,-1);
palm(17,9,11,-2,-1);

// ---------- TORCHES & ROCKS ----------
for(const x of [-4,5]){line(x,0,-9,x,1,-9,OAK_LOG);block(x,2,-9,FIRE);}
for(const [x,z] of [[-6,-11],[7,-12],[20,4],[-20,-9]]){sphere(x,0,z,1.3,STONE);block(x,1,z,COBBLE);block(x+1,0,z-1,COBBLE);}