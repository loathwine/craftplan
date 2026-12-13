// xmas-workshop-sonnet55 — prompt:
// Santa's workshop at the North Pole...

const C=(a,b,c,d,e,f,id)=>cube(Math.min(a,d),Math.min(b,e),Math.min(c,f),Math.max(a,d),Math.max(b,e),Math.max(c,f),id);
const W=WHITE;
function walls(x1,z1,x2,z2,y1,y2,id){C(x1,y1,z1,x2,y2,z1,id);C(x1,y1,z2,x2,y2,z2,id);C(x1,y1,z1,x1,y2,z2,id);C(x2,y1,z1,x2,y2,z2,id);}

// clear natural trees from the footprint
C(-19,1,-15,19,10,13,AIR);
// snowy ground
for(let x=-18;x<=18;x++)for(let z=-14;z<=13;z++){const u=x/17.5,v=(z+1)/12.5;if(u*u+v*v<=1)block(x,0,z,SNOW);}

// ===== MAIN HALL =====
walls(-8,-3,8,9,1,6,PLANKS);
walls(-8,-3,8,9,1,1,COBBLE);
for(const cx of[-8,8])for(const cz of[-3,9])C(cx,1,cz,cx,6,cz,OAK_LOG);
walls(-8,-3,8,9,6,6,OAK_LOG);
for(const x of[-2,2])C(x,1,-3,x,5,-3,OAK_LOG);
for(const z of[1,5]){C(-8,1,z,-8,5,z,OAK_LOG);C(8,1,z,8,5,z,OAK_LOG);}

// front windows
for(const s of[-1,1]){
  C(s*6,3,-3,s*4,4,-3,GLASS);
  C(s*7,2,-4,s*3,2,-4,W);
  C(s*7,5,-4,s*3,5,-4,W);
  C(s*7,3,-4,s*7,4,-4,RED);C(s*3,3,-4,s*3,4,-4,RED);
  block(s*5,3,-2,GLOWSTONE);block(s*5,4,-2,GLOWSTONE);
  C(s*7,3,-5,s*3,3,-5,SNOW);
}
// door
C(-1,1,-3,1,5,-3,BROWN);
C(0,1,-3,0,5,-3,OAK_LOG);
C(-2,1,-4,-2,5,-4,W);C(2,1,-4,2,5,-4,W);C(-2,6,-4,2,6,-4,W);
for(const [x,y] of [[-1,2],[0,2],[1,2],[-1,3],[1,3],[-1,4],[0,4],[1,4]])block(x,y,-4,GREEN);
block(0,4,-4,RED);block(0,2,-4,RED);
C(-2,1,-5,2,1,-5,COBBLE);
// garland lights
for(let x=-8;x<=8;x++){if(Math.abs(x)<=2)continue;const m=((x%4)+4)%4;block(x,6,-4,m==0?RED:m==2?YELLOW:GREEN);}
// path
for(let z=-13;z<=-6;z++)for(let x=-1;x<=1;x++)block(x,0,z,(z&1)?LIGHT_GRAY:GRAY);

// ===== HALL ROOF =====
for(let i=0;i<10;i++){
  const h=10-i,y=7+i;
  if(h>=3){
    for(const s of[-1,1]){
      C(s*h,y,-3,s*h,y,9,SNOW);C(s*(h-1),y,-3,s*(h-1),y,9,RED);
      C(s*h,y,-4,s*(h-1),y,-4,W);C(s*h,y,10,s*(h-1),y,10,W);
    }
  } else if(h==2){
    C(-1,y,-3,1,y,9,RED);C(-2,y,-3,-2,y,9,SNOW);C(2,y,-3,2,y,9,SNOW);
    C(-2,y,-4,2,y,-4,W);C(-2,y,10,2,y,10,W);
  } else {
    C(0,y,-3,0,y,9,RED);C(-1,y,-3,-1,y,9,SNOW);C(1,y,-3,1,y,9,SNOW);
    C(-1,y+1,-3,1,y+1,9,SNOW);
    C(-1,y,-4,1,y,-4,W);C(-1,y,10,1,y,10,W);
  }
}
// gable fill
for(let i=0;i<9;i++){const h=10-i,y=7+i,w=h-2;C(-w,y,-3,w,y,-3,PLANKS);C(-w,y,9,w,y,9,PLANKS);}
C(-8,7,-3,8,7,-3,OAK_LOG);C(0,7,-3,0,15,-3,OAK_LOG);
line(-8,7,-3,-3,12,-3,OAK_LOG);line(8,7,-3,3,12,-3,OAK_LOG);
// clock
for(let dx=-3;dx<=3;dx++)for(let dy=-3;dy<=3;dy++){
  const d=Math.sqrt(dx*dx+dy*dy);
  if(d<=2.3)block(dx,10+dy,-4,W);else if(d<=3.2)block(dx,10+dy,-4,GOLD);
}
for(const [x,y] of [[0,12],[0,8],[2,10],[-2,10]])block(x,y,-4,BLACK);
line(0,10,-5,0,12,-5,BLACK);line(0,10,-5,1,10,-5,BLACK);
// star on ridge
block(0,19,-3,GLOWSTONE);block(1,19,-3,GOLD);block(-1,19,-3,GOLD);block(0,20,-3,GOLD);block(0,18,-3,GOLD);

// chimneys
C(4,7,3,6,18,5,BRICK);C(4,15,3,6,15,5,W);C(4,19,3,6,19,5,GRAY);
C(-6,7,6,-5,16,7,BRICK);C(-6,13,6,-5,13,7,W);C(-6,17,6,-5,17,7,GRAY);
block(5,20,4,STEAM);block(5,22,4,STEAM);block(5,24,4,STEAM);
block(-6,19,6,STEAM);block(-5,21,7,STEAM);block(-6,23,6,STEAM);
block(5,20,3,FIRE);

// ===== LEFT WING (toy shop) =====
walls(-17,-1,-9,7,1,4,PLANKS);
C(-9,1,-1,-9,4,7,AIR);
C(-17,1,-1,-9,1,-1,COBBLE);
for(const [x,z] of [[-17,-1],[-17,7],[-9,-1],[-9,7]])C(x,1,z,x,4,z,OAK_LOG);
for(const x0 of[-15,-12]){
  C(x0,2,-1,x0+1,3,-1,GLASS);
  C(x0-1,1,-2,x0+2,1,-2,W);C(x0-1,4,-2,x0+2,4,-2,W);
  C(x0-1,2,-2,x0-1,3,-2,GREEN);C(x0+2,2,-2,x0+2,3,-2,GREEN);
  block(x0,2,0,GLOWSTONE);block(x0+1,3,0,GLOWSTONE);
}
for(let i=0;i<5;i++){
  const h=5-i,y=5+i;
  if(h>=3){
    C(-18,y,3-h,-9,y,3-h,SNOW);C(-18,y,4-h,-9,y,4-h,RED);C(-18,y,2+h,-9,y,2+h,RED);C(-18,y,3+h,-9,y,3+h,SNOW);
  } else if(h==2){
    C(-18,y,1,-9,y,1,SNOW);C(-18,y,2,-9,y,4,RED);C(-18,y,5,-9,y,5,SNOW);
  } else {
    C(-18,y,2,-9,y,2,SNOW);C(-18,y,3,-9,y,3,RED);C(-18,y,4,-9,y,4,SNOW);C(-18,y+1,3,-9,y+1,3,SNOW);
  }
}
for(let i=0;i<3;i++){const h=5-i,w=h-2,y=5+i;C(-17,y,3-w,-17,y,3+w,PLANKS);}
C(-14,6,-3,-12,6,-3,PLANKS);block(-13,7,-3,GOLD);
C(-14,5,0,-13,12,1,BRICK);C(-14,13,0,-13,13,1,GRAY);
block(-14,15,0,STEAM);block(-13,17,1,STEAM);

// ===== STABLE =====
C(9,5,-1,18,5,8,BROWN);C(9,6,-1,18,6,8,SNOW);
C(9,1,8,17,4,8,PLANKS);C(17,1,0,17,4,8,PLANKS);
C(12,1,0,12,4,0,OAK_LOG);C(17,1,0,17,4,0,OAK_LOG);C(9,1,0,9,4,0,OAK_LOG);
C(9,4,0,17,4,0,OAK_LOG);
C(10,1,5,12,2,7,YELLOW);C(14,1,6,16,1,7,YELLOW);C(14,2,7,15,2,7,YELLOW);
block(14,3,1,GLOWSTONE);

// ===== TREE =====
const tx=-14,tz=-8;
C(tx,1,tz,tx,2,tz,OAK_LOG);
const rAt=y=>Math.max(0.5,4.6-(y-2)*0.45);
for(let y=2;y<=11;y++)disk(tx,y,tz,rAt(y),GREEN);
const orn=[RED,YELLOW,BLUE,MAGENTA,GOLD,LIGHT_BLUE];
for(let k=0;k<30;k++){
  const y=2+(k%9),a=k*2.4,r=rAt(y)+0.4;
  block(tx+Math.round(r*Math.cos(a)),y,tz+Math.round(r*Math.sin(a)),orn[k%6]);
}
block(tx,12,tz,GLOWSTONE);block(tx-1,12,tz,GOLD);block(tx+1,12,tz,GOLD);block(tx,13,tz,GOLD);

// ===== SNOWMAN =====
const sx=-6,sz=-10;
sphere(sx,2,sz,2.5,SNOW);sphere(sx,5,sz,2,SNOW);sphere(sx,8,sz,1.5,SNOW);
block(sx-1,8,sz-1,BLACK);block(sx+1,8,sz-1,BLACK);block(sx,8,sz-2,ORANGE);block(sx,8,sz-3,ORANGE);
C(sx-1,7,sz-1,sx+1,7,sz+1,RED);block(sx+1,6,sz-2,RED);block(sx+1,5,sz-2,RED);
block(sx,5,sz-2,BLACK);block(sx,6,sz-2,BLACK);block(sx,4,sz-2,BLACK);
C(sx-2,10,sz-2,sx+2,10,sz+2,BLACK);C(sx-1,11,sz-1,sx+1,12,sz+1,BLACK);C(sx-1,11,sz-1,sx+1,11,sz+1,RED);
line(sx-3,6,sz,sx-5,8,sz,OAK_LOG);line(sx+3,6,sz,sx+5,8,sz,OAK_LOG);

// ===== SANTA =====
const nx=4,nz=-6;
C(nx-1,1,nz-1,nx+1,1,nz+1,BLACK);
C(nx-1,2,nz-1,nx+1,2,nz+1,RED);
C(nx-1,3,nz-1,nx+1,3,nz+1,BLACK);block(nx,3,nz-1,GOLD);
C(nx-1,4,nz-1,nx+1,4,nz+1,RED);
C(nx-1,5,nz-1,nx+1,6,nz+1,PINK);
C(nx-1,5,nz-1,nx+1,5,nz-1,W);C(nx-1,4,nz-2,nx+1,4,nz-2,W);
block(nx-1,6,nz-1,BLACK);block(nx+1,6,nz-1,BLACK);
C(nx-1,7,nz-1,nx+1,7,nz+1,W);C(nx-1,8,nz-1,nx+1,8,nz+1,RED);
C(nx-1,9,nz,nx,9,nz,RED);block(nx+1,9,nz,RED);block(nx+2,8,nz,W);
C(nx-2,3,nz,nx-2,4,nz,RED);block(nx-2,2,nz,W);
C(nx+2,4,nz,nx+2,5,nz,RED);block(nx+3,6,nz,W);
sphere(nx+4,2,nz+2,1.5,BROWN);

// ===== ELVES =====
function elf(x,z,c){
  C(x,1,z,x+1,1,z+1,RED);C(x,2,z,x+1,2,z+1,c);C(x,3,z,x+1,4,z+1,c);
  C(x,5,z,x+1,5,z+1,PINK);block(x,5,z-1,PINK);
  C(x,6,z,x+1,6,z+1,RED);block(x,7,z,RED);block(x,8,z,W);
}
elf(-5,-6,GREEN);elf(8,-8,LIME);

// ===== REINDEER =====
function deer(x,z,nose){
  for(const lx of[x,x+1])for(const lz of[z,z+3])C(lx,1,lz,lx,2,lz,BROWN);
  C(x,3,z,x+1,4,z+3,BROWN);
  C(x,5,z,x+1,7,z,BROWN);
  C(x,6,z-2,x+1,7,z-1,BROWN);
  block(x,6,z-3,nose);
  for(const ax of[x-1,x+2]){C(ax,8,z-1,ax,10,z-1,PLANKS);block(ax<x?ax-1:ax+1,10,z-1,PLANKS);block(ax,10,z-2,PLANKS);}
  block(x,8,z-1,PLANKS);block(x+1,8,z-1,PLANKS);
  block(x,4,z+4,W);
}
deer(10,-6,NEON_RED);deer(14,-5,BLACK);

// ===== SLEIGH =====
const cx=6;
for(const x of[cx-2,cx+2]){line(x,1,-13,x,1,-9,GOLD);block(x,2,-14,GOLD);block(x,2,-12,GOLD);block(x,2,-10,GOLD);}
C(cx-2,3,-13,cx+2,3,-9,RED);
C(cx-2,4,-12,cx-2,4,-9,RED);C(cx+2,4,-12,cx+2,4,-9,RED);
C(cx-2,4,-9,cx+2,6,-9,RED);
C(cx-2,4,-13,cx+2,5,-13,RED);
line(cx-2,6,-9,cx+2,6,-9,GOLD);
sphere(cx,5,-11,1.5,BROWN);
block(cx-1,6,-12,YELLOW);block(cx+1,6,-10,BLUE);block(cx+1,5,-12,GREEN);block(cx-1,5,-10,MAGENTA);

// ===== NORTH POLE =====
const px=12,pz=-10;
disk(px,0,pz,2,SNOW);
for(let y=1;y<=14;y++)block(px,y,pz,((y>>1)&1)?W:RED);
sphere(px,16,pz,1,GLOWSTONE);
C(px+1,11,pz,px+4,12,pz,W);C(px+1,12,pz,px+4,12,pz,RED);
C(px-1,8,pz,px-4,9,pz,RED);C(px-1,9,pz,px-4,9,pz,W);

// ===== LAMP POSTS =====
for(const [x,z] of [[-3,-9],[3,-9],[-3,-12],[3,-12]]){
  line(x,1,z,x,5,z,IRON);block(x,6,z,GLOWSTONE);block(x,7,z,GOLD);
}

// ===== GIFTS =====
function gift(x,z,s,col,rib){
  C(x,1,z,x+s-1,s,z+s-1,col);
  C(x,s+1,z+(s>>1),x+s-1,s+1,z+(s>>1),rib);C(x+(s>>1),s+1,z,x+(s>>1),s+1,z+s-1,rib);
  C(x+(s>>1),1,z-1,x+(s>>1),Math.max(1,s-1),z-1,rib);
}
gift(-11,-6,2,RED,YELLOW);gift(-9,-6,3,BLUE,W);gift(-12,-4,2,MAGENTA,GOLD);gift(8,-4,2,CYAN,W);gift(6,-4,3,GREEN,RED);
gift(-3,-4,2,ORANGE,BLUE);gift(16,-3,2,PURPLE,GOLD);

// ===== PINES (background) =====
function pine(x,z,h){
  C(x,0,z,x,2,z,OAK_LOG);
  for(let y=3;y<=h;y+=3){const r=Math.max(0.6,3-(y-3)*0.25);disk(x,y,z,r,GREEN);disk(x,y+1,z,Math.max(0,r-1),SNOW);}
  block(x,h+2,z,GLOWSTONE);
}
pine(-20,4,13);pine(20,5,12);pine(-9,14,16);pine(9,14,15);