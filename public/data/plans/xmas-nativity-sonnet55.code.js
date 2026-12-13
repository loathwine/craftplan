// xmas-nativity-sonnet55 — prompt:
// a nativity scene in a stable under a bright star...

// Nativity scene: stable under a bright star
const Hn=(x,z)=> z<10?0:Math.max(0,Math.floor((z-9)*0.55+2*Math.sin(x*0.28+1)+1.5*Math.cos(x*0.13+2)));
const ry=(x)=>12-Math.round(Math.abs(x)*0.5);

// clear trees on the site
cube(-22,0,-14,22,12,22,AIR);

// ---------- background hills ----------
for(let x=-20;x<=20;x++){
  for(let z=10;z<=20;z++){
    const H=Hn(x,z); if(H<1) continue;
    const hn=Hn(x,z-1);
    const lo=Math.min(H,Math.max(0,hn+1));
    const id=((x*13+z*7)%11===0)?STONE:GRASS;
    cube(x,lo,z,x,H,z,id);
    block(x,H,z,((x+z)%5===0)?LEAVES:GRASS);
  }
}
function house(x,z,w,d,h,dome){
  let mx=0,mn=99;
  for(let i=0;i<w;i++)for(let j=0;j<d;j++){const v=Hn(x+i,z+j);mx=Math.max(mx,v);mn=Math.min(mn,v);}
  const b=mx+1;
  cube(x,mn,z,x+w-1,mx,z+d-1,SAND);
  cube(x,b,z,x+w-1,b+h-1,z+d-1,SAND);
  cube(x,b+h,z,x+w-1,b+h,z+d-1,WHITE);
  block(x+1,b,z-0,BROWN); block(x+1,b+1,z,BROWN);
  block(x+w-2,b+1,z,GLOWSTONE);
  if(dome) sphere(x+Math.floor(w/2),b+h,z+1,2,WHITE);
}
house(-14,16,4,3,3,false);
house(-6,18,4,3,3,true);
house(4,17,4,3,3,false);
house(12,15,4,3,2,false);
house(-1,20,4,2,3,false);
function cy(x,z,h){
  const b=Hn(x,z)+1;
  cube(x,b,z,x,b+1,z,OAK_LOG);
  cube(x-1,b+2,z,x+1,b+h-2,z,GREEN);
  cube(x,b+2,z-1,x,b+h-2,z+1,GREEN);
  cube(x,b+h-1,z,x,b+h,z,GREEN);
}
cy(-19,12,7);cy(-10,13,6);cy(-2,14,7);cy(8,12,6);cy(16,14,7);cy(19,18,6);cy(-17,19,7);cy(9,19,6);

// ---------- palms ----------
function palm(x,z,h,lean){
  let tx=x,ty=0;
  for(let i=0;i<h;i++){tx=x+Math.round(i*lean);ty=i;block(tx,i,z,OAK_LOG);}
  const dirs=[[1,0],[-1,0],[0,1],[0,-1],[1,1],[-1,-1],[1,-1],[-1,1]];
  for(const [dx,dz] of dirs) line(tx,ty+1,z,tx+dx*4,ty-1,z+dz*4,LEAVES);
  block(tx,ty+1,z,LEAVES);
  block(tx+1,ty,z,BROWN);
}
palm(16,3,9,0.2);
palm(-16,4,8,-0.15);

// ---------- ground details ----------
cube(-2,-1,-13,2,-1,-5,SAND);
for(let z=-13;z<=-5;z+=2){block(-3,-1,z,COBBLE);block(3,-1,z,COBBLE);}
cube(-4,-1,-6,4,-1,-5,COBBLE);
cube(-3,-1,-6,3,-1,-6,SAND);
sphere(-15,0,-10,1.5,STONE);
sphere(14,0,-9,1.5,STONE);
sphere(17,0,-12,1,COBBLE);
sphere(-6,0,-12,1,COBBLE);
sphere(8,0,7,1.5,COBBLE);

// ---------- stable ----------
cube(-9,-1,-4,9,-1,6,PLANKS);
for(let x=-9;x<=9;x++)for(let z=-4;z<=6;z++){
  if((x*5+z*3)%7===0) block(x,-1,z,YELLOW);
}
// roof
for(let x=-10;x<=10;x++){
  const y=ry(x);
  cube(x,y-1,-5,x,y-1,7,PLANKS);
  for(let z=-5;z<=7;z++){
    block(x,y,z,((x+z)%3===0)?PLANKS:BROWN);
  }
}
cube(0,13,-5,0,13,7,OAK_LOG);
// back wall
for(let x=-9;x<=9;x++){
  cube(x,0,6,x,ry(x)-2,6,(x%3===0)?OAK_LOG:PLANKS);
}
// side walls
cube(-9,0,0,-9,5,6,PLANKS);
cube(9,0,0,9,5,6,PLANKS);
// posts
for(const px of [-9,9]){
  cube(px,0,-4,px,5,-4,OAK_LOG);
  cube(px,0,6,px,5,6,OAK_LOG);
}
// gable framing
cube(-9,7,-3,9,7,-3,OAK_LOG);
cube(0,7,-3,0,11,-3,OAK_LOG);
line(-9,7,-3,0,11,-3,OAK_LOG);
line(9,7,-3,0,11,-3,OAK_LOG);
cube(-4,9,-3,4,9,-3,OAK_LOG);
// lanterns
for(const lx of [-5,5]){
  block(lx,7,-1,IRON);
  block(lx,6,-1,GLOWSTONE);
}
block(0,8,2,IRON);block(0,7,2,GLOWSTONE);
// torches
for(const tx of [-11,11]){
  cube(tx,0,-6,tx,2,-6,OAK_LOG);
  block(tx,3,-6,FIRE);
}
// hay bales
cube(-8,0,-2,-7,1,-1,YELLOW);
block(-8,2,-2,YELLOW);
cube(7,0,-2,8,1,-1,YELLOW);
block(7,2,-1,YELLOW);
cube(-8,0,4,-8,0,5,YELLOW);

// ---------- manger ----------
cube(-2,0,-1,2,1,1,PLANKS);
cube(-1,1,0,1,1,0,AIR);
cube(-1,1,0,1,1,0,YELLOW);
cube(-2,0,-1,-2,0,-1,OAK_LOG);
cube(2,0,-1,2,0,-1,OAK_LOG);
cube(-1,2,0,0,2,0,WHITE);
block(1,2,0,PINK);
block(1,3,0,GLOWSTONE);
block(0,0,2,YELLOW);block(-1,0,2,YELLOW);

// ---------- people ----------
function person(x,z,o){
  const h=o.h, skin=o.skin||PINK;
  cube(x-1,0,z,x+1,h,z+1,o.robe);
  if(o.flare) cube(x-2,0,z,x+2,1,z+1,o.robe);
  const sl=o.sleeve||o.robe;
  cube(x-2,h-2,z,x-2,h,z,sl); cube(x+2,h-2,z,x+2,h,z,sl);
  block(x-2,h-3,z,skin); block(x+2,h-3,z,skin);
  if(o.cloak) cube(x-2,h,z,x+2,h,z+1,o.cloak);
  const hy=h+1;
  cube(x-1,hy,z,x+1,hy+2,z+1,skin);
  block(x-1,hy+1,z,BLACK); block(x+1,hy+1,z,BLACK);
  cube(x-1,hy+3,z,x+1,hy+3,z+1,o.hair);
  cube(x-1,hy,z+1,x+1,hy+2,z+1,o.hair);
  if(o.veil){cube(x-2,hy,z,x-2,hy+2,z+1,o.hair);cube(x+2,hy,z,x+2,hy+2,z+1,o.hair);}
  if(o.beard) cube(x-1,hy,z,x+1,hy,z,o.beard);
  if(o.crown){
    cube(x-1,hy+3,z,x+1,hy+3,z+1,GOLD);
    block(x-1,hy+4,z,GOLD);block(x,hy+4,z,GOLD);block(x+1,hy+4,z,GOLD);
  }
}
function ring(cx,cy,cz,r,id){
  for(let i=0;i<30;i++){
    const a=i/30*Math.PI*2;
    block(Math.round(cx+r*Math.cos(a)),Math.round(cy+r*Math.sin(a)),cz,id);
  }
}
// Mary
person(-3,2,{robe:BLUE,h:4,hair:WHITE,veil:true,flare:true,cloak:WHITE});
ring(-3,7,4,2.3,GOLD);
// Joseph
person(3,2,{robe:BROWN,h:5,hair:BROWN,beard:BROWN,cloak:ORANGE,sleeve:ORANGE});
ring(3,8,4,2.3,GOLD);
line(6,0,0,6,7,0,OAK_LOG);
block(5,7,0,OAK_LOG);
block(5,3,0,PINK);

// ox
cube(-8,2,3,-6,4,6,BROWN);
block(-7,3,3,WHITE);block(-6,4,5,WHITE);
for(const [lx,lz] of [[-8,3],[-6,3],[-8,6],[-6,6]]) cube(lx,0,lz,lx,1,lz,BROWN);
cube(-8,3,1,-6,4,2,BROWN);
block(-7,3,0,LIGHT_GRAY);
block(-8,4,1,BLACK);block(-6,4,1,BLACK);
block(-9+1,5,2,WHITE);block(-6,5,2,WHITE);
block(-7,4,6,BROWN);block(-7,3,7,BROWN);
// donkey
cube(6,2,3,8,4,6,GRAY);
for(const [lx,lz] of [[6,3],[8,3],[6,6],[8,6]]) cube(lx,0,lz,lx,1,lz,LIGHT_GRAY);
cube(6,3,2,8,5,2,GRAY);
cube(6,4,1,8,5,1,GRAY);
block(7,4,0,LIGHT_GRAY);block(7,5,0,LIGHT_GRAY);
block(6,5,1,BLACK);block(8,5,1,BLACK);
cube(6,6,2,6,7,2,GRAY);cube(8,6,2,8,7,2,GRAY);
block(7,3,7,GRAY);

// ---------- shepherds & sheep ----------
person(-12,-3,{robe:BROWN,h:5,hair:BLACK,cloak:GRAY,sleeve:BROWN});
line(-9,0,-4,-9,10,-4,OAK_LOG);
block(-10,10,-4,OAK_LOG);block(-10,9,-4,OAK_LOG);
person(-16,-6,{robe:GRAY,h:4,hair:BROWN,beard:BROWN,cloak:LIGHT_GRAY,flare:true});
function sheep(x,z){
  cube(x,1,z,x+1,3,z+2,WHITE);
  cube(x,2,z-1,x+1,2,z-1,BLACK);
  block(x,3,z-1,BLACK);
  for(const [a,b] of [[x,z],[x+1,z],[x,z+2],[x+1,z+2]]) block(a,0,b,BLACK);
}
sheep(-20,-2);sheep(-18,-9);sheep(-14,-10);sheep(-21,-7);sheep(-8,-10);
// campfire
for(let dx=-1;dx<=1;dx++)for(let dz=-1;dz<=1;dz++){
  if(dx||dz) block(-9+dx,0,-7+dz,COBBLE);
}
block(-9,0,-7,FIRE);block(-9,1,-7,FIRE);
block(-9,-1,-7,OAK_LOG);

// ---------- three kings ----------
person(11,-5,{robe:RED,h:6,hair:WHITE,beard:WHITE,crown:true,cloak:GOLD,sleeve:RED});
cube(10,3,-6,11,4,-6,GOLD);
person(15,-4,{robe:PURPLE,h:6,hair:LIGHT_GRAY,beard:LIGHT_GRAY,crown:true,cloak:GOLD,sleeve:PURPLE});
cube(14,3,-5,15,4,-5,COPPER);
person(19,-6,{robe:GREEN,h:6,hair:BLACK,skin:BROWN,crown:true,cloak:GOLD,sleeve:GREEN});
cube(18,3,-7,19,4,-7,IRON);

// ---------- the star ----------
function star(cx,cy,cz,R,r){
  const pts=[];
  for(let k=0;k<10;k++){
    const a=Math.PI/2+k*Math.PI/5; const rad=(k%2===0)?R:r;
    pts.push([rad*Math.cos(a),rad*Math.sin(a)]);
  }
  for(let dx=-R;dx<=R;dx++)for(let dy=-R;dy<=R;dy++){
    let inside=false;
    for(let i=0,j=9;i<10;j=i++){
      const xi=pts[i][0],yi=pts[i][1],xj=pts[j][0],yj=pts[j][1];
      if(((yi>dy)!==(yj>dy)) && (dx<(xj-xi)*(dy-yi)/(yj-yi)+xi)) inside=!inside;
    }
    if(inside){
      const core=dx*dx+dy*dy<=6;
      cube(cx+dx,cy+dy,cz,cx+dx,cy+dy,cz+1,core?GLOWSTONE:GOLD);
    }
  }
}
star(0,24,-2,6,2.6);
line(0,31,-2,0,33,-2,YELLOW);
line(-10,24,-2,-8,24,-2,YELLOW);
line(10,24,-2,8,24,-2,YELLOW);
block(0,16,-2,YELLOW);block(0,14,-2,YELLOW);
// scattered background stars
for(let i=0;i<14;i++){
  const sx=((i*37)%41)-20, sy=22+((i*13)%11);
  if(Math.abs(sx)<10 && sy>17) continue;
  block(sx,sy,8,GLOWSTONE);
}