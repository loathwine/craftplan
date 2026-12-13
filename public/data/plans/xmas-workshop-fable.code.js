// xmas-workshop-fable — prompt:
// Santa's workshop at the North Pole...

const H=(x,y,z)=>{const n=Math.sin(x*12.9898+y*78.233+z*37.719)*43758.5453;return n-Math.floor(n);};

// ---------- clear trees where we build ----------
cube(-17,1,-17,10,9,-4,AIR);
cube(-10,1,-3,15,9,10,AIR);
cube(-19,1,0,-11,9,10,AIR);
cube(11,1,-14,22,9,-6,AIR);

// ---------- snowy ground + path ----------
disk(-1,0,-3,14,SNOW);
cube(11,0,-13,22,0,-7,SNOW);
cube(-19,0,1,-10,0,9,SNOW);
disk(-11,0,-10,5,SNOW);
for(let z=-16;z<=-3;z++)for(let x=-2;x<=0;x++)block(x,0,z,H(x,0,z)<0.3?GRAY:COBBLE);

// ---------- main workshop ----------
const X1=-9,X2=7,Z1=-2,Z2=9,CX=-1;
for(let y=0;y<=7;y++)for(let x=X1;x<=X2;x++)for(let z=Z1;z<=Z2;z++){
  if(x!==X1&&x!==X2&&z!==Z1&&z!==Z2)continue;
  const corner=(x===X1||x===X2)&&(z===Z1||z===Z2);
  block(x,y,z,y<=1?COBBLE:(corner||y===7)?OAK_LOG:RED);
}
for(let k=0;k<=8;k++)for(let x=CX-8+k;x<=CX+8-k;x++){
  block(x,8+k,Z1,(x===CX||k===2)?OAK_LOG:PLANKS);
  block(x,8+k,Z2,PLANKS);
}
// roof: green shingles, snow on top, icicles on eaves
for(let z=Z1-1;z<=Z2+1;z++)for(let d=0;d<=9;d++)for(const s of (d?[-1,1]:[1])){
  const x=CX+s*d,y=17-d;
  block(x,y,z,GREEN);
  if(d<=6||(d===7&&H(x,y,z)<0.5))block(x,y+1,z,SNOW);
  if(d===9){const h=H(x,z,3);if(h>0.5)block(x,y-1,z,ICE);if(h>0.82)block(x,y-2,z,ICE);}
}
// string lights along the front gable edge
const LT=[NEON_RED,GLOWSTONE,NEON_BLUE,GLOWSTONE,NEON_RED];
for(const d of [1,3,5,7,9])for(const s of [-1,1])block(CX+s*d,17-d,Z1-1,LT[(d-1)/2]);
// door
cube(-3,1,Z1,1,6,Z1,OAK_LOG);
cube(-2,1,Z1,0,5,Z1,GREEN);
block(0,3,Z1,GOLD);
block(-1,5,Z1,GLASS);
// front windows
for(const wx of [-6,4]){
  cube(wx-2,2,Z1,wx+2,6,Z1,WHITE);
  cube(wx-1,3,Z1,wx+1,5,Z1,GLASS);
  cube(wx,3,Z1,wx,5,Z1,WHITE);
  cube(wx-1,4,Z1,wx+1,4,Z1,WHITE);
  cube(wx-2,2,Z1-1,wx+2,2,Z1-1,SNOW);
  block(wx,4,Z1+2,GLOWSTONE);
}
cube(-6,3,Z2,-5,5,Z2,GLASS);
cube(3,3,Z2,4,5,Z2,GLASS);
// wreath on the gable
for(let dx=-1;dx<=1;dx++)for(let dy=-1;dy<=1;dy++)if(dx||dy)block(CX+dx,12+dy,Z1-1,LEAVES);
block(CX,12,Z1,GLOWSTONE);
block(CX,11,Z1-1,RED);
// porch
for(const px of [-4,2]){cube(px,1,-5,px,5,-5,OAK_LOG);block(px,6,-5,GLOWSTONE);}
cube(-5,7,-5,3,7,-3,GREEN);
cube(-5,8,-5,3,8,-3,SNOW);
// chimney
cube(3,12,4,4,19,5,BRICK);
cube(2,19,3,5,19,6,BRICK);
block(2,20,3,SNOW);block(5,20,6,SNOW);block(2,20,6,SNOW);block(5,20,3,SNOW);
block(3,20,4,STEAM);block(4,20,5,STEAM);

// ---------- candy-cane clock tower ----------
const TX=11,TZ=4;
const ring=(cx,y,cz,r0,r1,f)=>{for(let dx=-5;dx<=5;dx++)for(let dz=-5;dz<=5;dz++){const d=Math.hypot(dx,dz);if(d>=r0&&d<r1)block(cx+dx,y,cz+dz,f(dx,dz));}};
for(let y=0;y<=16;y++)ring(TX,y,TZ,2.5,3.5,(dx,dz)=>{
  if(y<=1)return COBBLE;
  if(y===16)return GOLD;
  const t=Math.floor((Math.atan2(dz,dx)+Math.PI)/(2*Math.PI)*8+y*0.5+0.001);
  return t%2?RED:WHITE;
});
ring(TX,17,TZ,2.5,4.2,()=>SNOW);
const CR=[3.2,2.9,2.3,1.5,1.5,1.1,0.5];
CR.forEach((r,i)=>ring(TX,18+i,TZ,Math.max(0,r-2),r+0.01,()=>i>=5?SNOW:GREEN));
block(TX,25,TZ,GOLD);block(TX,26,TZ,GLOWSTONE);block(TX-1,26,TZ,GOLD);block(TX+1,26,TZ,GOLD);block(TX,27,TZ,GOLD);
// clock face
cube(TX-1,12,TZ-4,TX+1,14,TZ-4,MARBLE);
block(TX-1,12,TZ-4,GOLD);block(TX+1,12,TZ-4,GOLD);block(TX-1,14,TZ-4,GOLD);block(TX+1,14,TZ-4,GOLD);
block(TX,13,TZ-4,BLACK);block(TX,14,TZ-4,BLACK);block(TX+1,13,TZ-4,BLACK);
for(const wy of [4,8]){cube(TX,wy,TZ-3,TX,wy+1,TZ-3,GLASS);block(TX,wy,TZ-1,GLOWSTONE);}

// ---------- reindeer ----------
const deer=(x,z,nose,lie)=>{
  const b=lie?-2:0;
  if(!lie)for(const lx of [x,x+3])for(const lz of [z,z+1]){block(lx,1,lz,BLACK);block(lx,2,lz,BROWN);}
  cube(x,3+b,z,x+3,4+b,z+1,BROWN);
  block(x-1,4+b,z,WHITE);
  cube(x+3,5+b,z,x+3,5+b,z+1,RED);
  block(x+4,5+b,z,GOLD);
  cube(x+3,6+b,z,x+4,7+b,z+1,BROWN);
  cube(x+5,6+b,z,x+5,6+b,z+1,nose);
  block(x+4,7+b,z,BLACK);block(x+4,7+b,z+1,BLACK);
  for(const az of [z,z+1]){
    block(x+3,8+b,az,SAND);
    if(!lie){block(x+3,9,az,SAND);block(x+2,10,az,SAND);block(x+4,10,az,SAND);}
  }
};

// ---------- stable (west) ----------
const ry=z=>8-Math.floor((z-1)/3);
cube(-18,1,8,-11,5,8,PLANKS);
for(let z=2;z<=8;z++)cube(-18,1,z,-18,ry(z)-1,z,PLANKS);
for(const px of [-18,-14,-11])cube(px,1,2,px,7,2,OAK_LOG);
for(let z=1;z<=9;z++)cube(-19,ry(z),z,-10,ry(z),z,z===1?OAK_LOG:SNOW);
cube(-17,1,6,-16,2,7,YELLOW);
block(-12,1,6,YELLOW);block(-13,1,7,YELLOW);
deer(-16,4,BLACK,true);

// ---------- big Christmas tree ----------
const TR=[5,4,3,4,3,2,3,2,1,2,1,0];
cube(-11,1,-10,-11,2,-10,OAK_LOG);
TR.forEach((r,i)=>{
  const y=3+i;
  for(let dx=-r;dx<=r;dx++)for(let dz=-r;dz<=r;dz++){
    const d=Math.hypot(dx,dz);
    if(d>r||d<=r-1.8)continue;
    const h=H(dx+i,y,dz);
    let c=h<0.55?LEAVES:GREEN;
    if(d>r-1){
      if(h<0.07)c=RED;else if(h<0.13)c=GOLD;else if(h<0.17)c=NEON_BLUE;else if(h<0.22)c=YELLOW;
      else if(i%3===0&&h>0.72)c=SNOW;
    }
    block(-11+dx,y,-10+dz,c);
  }
});
block(-11,15,-10,GOLD);block(-11,16,-10,GLOWSTONE);block(-12,16,-10,GOLD);block(-10,16,-10,GOLD);block(-11,17,-10,GOLD);
block(-13,1,-12,RED);block(-9,1,-12,BLUE);block(-8,1,-11,YELLOW);block(-12,1,-13,PURPLE);block(-10,1,-13,ORANGE);

// ---------- sleigh + reindeer team ----------
for(const rz of [-11,-8]){line(2,1,rz,9,1,rz,GOLD);block(10,2,rz,GOLD);block(10,3,rz,GOLD);}
cube(3,2,-11,8,3,-8,RED);
cube(3,4,-11,3,5,-8,RED);
cube(8,4,-11,8,4,-8,RED);
for(const rz of [-11,-8])line(3,3,rz,8,3,rz,GOLD);
cube(4,4,-10,6,5,-9,BROWN);
cube(5,6,-10,5,6,-9,BROWN);
block(4,6,-10,BLUE);block(6,6,-9,YELLOW);block(6,6,-10,MAGENTA);block(7,4,-10,LIME);block(7,4,-9,GREEN);
deer(11,-10,BLACK,false);
deer(17,-10,NEON_RED,false);

// ---------- Santa ----------
const sx=-5,sz=-7;
cube(sx-1,1,sz,sx-1,1,sz+1,BLACK);cube(sx+1,1,sz,sx+1,1,sz+1,BLACK);
cube(sx-1,2,sz,sx+1,5,sz+1,RED);
cube(sx-1,2,sz,sx+1,2,sz,WHITE);
cube(sx-1,3,sz,sx+1,3,sz+1,BLACK);block(sx,3,sz,GOLD);
cube(sx-1,6,sz,sx+1,7,sz+1,PINK);
cube(sx-1,5,sz,sx+1,6,sz,WHITE);block(sx,4,sz,WHITE);
block(sx-1,7,sz,BLACK);block(sx+1,7,sz,BLACK);
cube(sx-1,8,sz,sx+1,8,sz+1,WHITE);
cube(sx-1,9,sz,sx+1,9,sz+1,RED);
cube(sx,10,sz,sx+1,10,sz+1,RED);
block(sx+1,11,sz+1,RED);block(sx+2,11,sz+1,WHITE);
cube(sx-2,4,sz,sx-2,5,sz,RED);block(sx-2,3,sz,GREEN);
block(sx+2,5,sz,RED);block(sx+3,6,sz,RED);block(sx+3,7,sz,GREEN);

// ---------- elves ----------
const elf=(x,z,c)=>{block(x,1,z,BROWN);cube(x-1,2,z,x+1,2,z,c);block(x,3,z,PINK);block(x,4,z,c);block(x,5,z,YELLOW);};
elf(4,-5,LIME);block(5,3,-5,BLUE);
elf(7,-4,GREEN);
elf(-13,-2,LIME);block(-14,3,-2,YELLOW);
elf(13,-5,GREEN);
elf(-1,-12,LIME);

// ---------- gift pile ----------
const gift=(x,z,s,c,r)=>{
  cube(x,1,z,x+s-1,s,z+s-1,c);
  if(s===3){cube(x+1,1,z,x+1,3,z+2,r);cube(x,1,z+1,x+2,3,z+1,r);}
  else if(s===2){block(x,2,z,r);block(x+1,2,z+1,r);}
};
gift(9,-3,3,PURPLE,YELLOW);
gift(12,-2,2,BLUE,WHITE);
gift(13,-4,1,ORANGE,GOLD);
gift(7,-6,1,CYAN,GOLD);
block(10,4,-2,LIME);

// ---------- the North Pole ----------
for(let y=1;y<=8;y++)block(4,y,-15,y%2?RED:WHITE);
sphere(4,10,-15,1,GOLD);
cube(5,6,-15,7,6,-15,WHITE);block(8,6,-15,RED);

// ---------- candy-cane lamps ----------
for(const [lx,s] of [[-3,1],[1,-1]]){
  for(let y=1;y<=5;y++)block(lx,y,-13,y%2?RED:WHITE);
  block(lx+s,5,-13,RED);block(lx+s,4,-13,GLOWSTONE);
}

// ---------- snowman ----------
sphere(-6,2,-14,1.5,SNOW);
sphere(-6,4,-14,1,SNOW);
sphere(-6,6,-14,1,SNOW);
block(-6,6,-15,ORANGE);
block(-6,3,-15,BLACK);block(-6,4,-15,BLACK);
block(-7,5,-14,RED);block(-5,5,-14,RED);block(-6,5,-15,RED);block(-6,5,-13,RED);block(-6,5,-14,RED);
disk(-6,7,-14,1,BLACK);block(-6,8,-14,BLACK);
block(-8,4,-14,OAK_LOG);block(-9,5,-14,OAK_LOG);block(-4,4,-14,OAK_LOG);

// ---------- icy peaks in the background ----------
const peak=(cx,cz,R,h)=>{
  for(let y=0;y<=h;y++){
    const r=R*(1-y/h)+0.4,m=Math.ceil(r);
    for(let dx=-m;dx<=m;dx++)for(let dz=-m;dz<=m;dz++){
      const d=Math.hypot(dx,dz);
      if(d>r||d<=r-1.2)continue;
      const hh=H(cx+dx,y,cz+dz);
      block(cx+dx,y,cz+dz,y>h*0.6?SNOW:hh<0.3?ICE:hh<0.65?LIGHT_BLUE:WHITE);
    }
  }
};
peak(-15,16,5.5,14);
peak(16,16,4,10);