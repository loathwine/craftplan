// xmas-santa-chimney-fable — prompt:
// Santa Claus climbing down a chimney...

const U={};let N=0;
const K=(x,y,z)=>x+','+y+','+z;
function put(x,y,z,id){
  if(x<-22||x>22||z<-22||z>22||y<-8||y>33)return;
  const k=K(x,y,z);
  if(U[k]===undefined){if(N>=3960)return;N++;}
  U[k]=id;block(x,y,z,id);
}
function putNew(x,y,z,id){if(U[K(x,y,z)]===undefined)put(x,y,z,id);}
function pick(id,x,y,z){return typeof id==='function'?id(x,y,z):id;}
function box(x1,y1,z1,x2,y2,z2,id){
  for(let x=x1;x<=x2;x++)for(let y=y1;y<=y2;y++)for(let z=z1;z<=z2;z++)put(x,y,z,pick(id,x,y,z));
}
function ell(cx,cy,cz,rx,ry,rz,id,ymin){
  for(let x=Math.ceil(cx-rx);x<=Math.floor(cx+rx);x++)
  for(let y=Math.ceil(cy-ry);y<=Math.floor(cy+ry);y++){
    if(ymin!==undefined&&y<ymin)continue;
    for(let z=Math.ceil(cz-rz);z<=Math.floor(cz+rz);z++){
      const a=(x-cx)/rx,b=(y-cy)/ry,c=(z-cz)/rz;
      if(a*a+b*b+c*c<=1)put(x,y,z,pick(id,x,y,z));
    }
  }
}
function limb(x1,y1,z1,x2,y2,z2,r,id){
  const n=Math.ceil(Math.max(Math.abs(x2-x1),Math.abs(y2-y1),Math.abs(z2-z1)));
  for(let i=0;i<=n;i++){const t=n?i/n:0;
    ell(Math.round(x1+(x2-x1)*t),Math.round(y1+(y2-y1)*t),Math.round(z1+(z2-z1)*t),r,r,r,id);}
}
function H(x,z){const s=Math.sin(x*12.9898+z*78.233)*43758.5453;return s-Math.floor(s);}
function fz(x,y){for(let z=-8;z<=10;z++)if(U[K(x,y,z)]!==undefined)return z;return null;}

// ---------- clear the forest where the cottage and yard go ----------
cube(-22,1,-16,18,9,-5,AIR);
cube(-18,1,-4,18,9,11,AIR);

// ---------- cottage walls ----------
const X1=-13,X2=11,Z1=-4,Z2=8;
for(let x=X1;x<=X2;x++)for(let z=Z1;z<=Z2;z++){
  if(x!==X1&&x!==X2&&z!==Z1&&z!==Z2)continue;
  const corner=(x===X1||x===X2)&&(z===Z1||z===Z2);
  for(let y=-2;y<=6;y++)put(x,y,z,y<=0?COBBLE:(corner||y===6)?OAK_LOG:PLANKS);
}
// door
box(-3,0,-4,1,4,-4,OAK_LOG);
box(-2,0,-4,0,3,-4,RED);
put(0,2,-4,GOLD);
// front windows
function win(cx){
  box(cx-1,2,-4,cx+1,4,-4,GLASS);
  box(cx-2,2,-4,cx-2,4,-4,GREEN);
  box(cx+2,2,-4,cx+2,4,-4,GREEN);
  box(cx-1,2,-3,cx+1,4,-3,YELLOW);
  put(cx,3,-3,GLOWSTONE);
  box(cx-1,1,-5,cx+1,1,-5,SNOW);
}
win(-9);win(6);
// side windows
for(const x of [X1,X2]){
  const xi=x===X1?x+1:x-1;
  box(x,2,1,x,4,3,GLASS);
  box(xi,2,1,xi,4,3,YELLOW);
  put(xi,3,2,GLOWSTONE);
}

// ---------- roof ----------
const ry=z=>14-Math.abs(z-2);
for(let z=-5;z<=9;z++)for(let x=-14;x<=12;x++){
  const y=ry(z);
  put(x,y,z,H(x,z)<0.15?LIGHT_GRAY:GRAY);
  if(Math.abs(z-2)<=2||H(x+7,z*3)<0.7)put(x,y+1,z,SNOW);
}
for(const x of [X1,X2])for(let z=Z1;z<=Z2;z++)for(let y=7;y<ry(z);y++)put(x,y,z,PLANKS);

// eave lights + icicles
const LC=[NEON_RED,GOLD,NEON_BLUE,LIME,GLOWSTONE,MAGENTA];
for(let x=-14;x<=12;x++){
  if(((x%2)+2)%2===0)put(x,6,-5,LC[((x+14)/2)%6]);
  else{const h=H(x,5);if(h<0.6){put(x,6,-5,ICE);if(h<0.25)put(x,5,-5,ICE);}}
}
// wreath over the door
for(let dx=-1;dx<=1;dx++)for(let dy=-1;dy<=1;dy++){if(dx||dy)put(-1+dx,5+dy,-5,LEAVES);}
put(-1,4,-5,RED);put(0,6,-5,RED);

// ---------- chimney ----------
for(let y=10;y<=18;y++)for(let x=-10;x<=-4;x++)for(let z=-1;z<=5;z++){
  if(x>-10&&x<-4&&z>-1&&z<5)continue;
  put(x,y,z,H(x*3+y,z*5+y)<0.14?COBBLE:BRICK);
}
for(let y=19;y<=21;y++)for(let x=-11;x<=-3;x++)for(let z=-2;z<=6;z++){
  if(x>=-9&&x<=-5&&z>=0&&z<=4)continue;
  if(y===21){if(H(x,z+9)<0.65)put(x,y,z,SNOW);}
  else put(x,y,z,y===19?BRICK:COBBLE);
}
box(-9,20,0,-5,20,4,RED);

// ---------- sack of toys ----------
ell(0,24,4,3.2,3.2,3.2,BROWN);
for(const p of [[0,23],[1,23],[0,24],[1,24]]){const z=fz(p[0],p[1]);if(z!==null)put(p[0],p[1],z,YELLOW);}
box(-1,27,3,0,28,4,LIME);put(0,29,4,RED);
box(0,27,5,1,29,6,BLUE);box(0,28,5,1,28,6,GOLD);
for(let y=27;y<=30;y++)put(2,y,3,y%2?WHITE:RED);
put(3,30,3,RED);

// ---------- Santa ----------
const SXC=-7;
ell(SXC,23,2,3.4,3.2,3.2,(x,y,z)=>y===21?WHITE:y===22?BLACK:RED,21);
ell(SXC,25,2,3.6,1.6,2.4,RED);
ell(SXC,28,1,2.6,2.6,2.6,(x,y,z)=>z>=2?WHITE:SAND);
// face
for(const ex of [-8,-6]){const z=fz(ex,29);if(z!==null)put(ex,29,z,BLACK);}
for(const cx of [-9,-5]){const z=fz(cx,28);if(z!==null)put(cx,28,z,PINK);}
put(SXC,28,-2,PINK);
function beard(x,y,zt){
  const f=fz(x,y);if(f===null)return;
  for(let z=Math.min(f-1,zt);z<=f-1;z++)put(x,y,z,WHITE);
}
for(let x=-9;x<=-5;x++)beard(x,27,99);
for(let x=-9;x<=-5;x++){const c=Math.abs(x-SXC)<=1;beard(x,26,c?-2:99);beard(x,25,c?-2:99);}
for(let x=-8;x<=-6;x++){beard(x,24,99);beard(x,23,99);}
put(SXC,22,-1,GOLD);put(SXC,22,-2,GOLD);
// hat
for(let x=-10;x<=-4;x++)for(let z=-2;z<=4;z++){
  const d=(x-SXC)*(x-SXC)+(z-1)*(z-1);
  if(d<=10.3)put(x,30,z,WHITE);
  if(d<=5.3)put(x,31,z,RED);
}
box(-7,32,0,-5,32,2,RED);
put(-5,33,1,RED);put(-4,33,1,RED);put(-3,32,1,RED);put(-3,32,0,RED);
ell(-2,30,0,1.3,1.3,1.3,WHITE);
// waving arm (west)
limb(-10,25,2,-13,28,1,1.5,RED);
ell(-14,29,1,1.5,1.5,1.5,WHITE);
ell(-15,31,1,1.5,1.5,1.5,GREEN);
put(-13,31,1,GREEN);
// arm holding the sack (east)
limb(-4,25,2,-3,26,3,1.5,RED);
ell(-2,27,3,1.5,1.5,1.5,WHITE);
ell(-1,28,3,1.3,1.3,1.3,GREEN);
// chimney smoke squeezing past him
put(-9,21,4,STEAM);put(-5,21,4,STEAM);

// ---------- sleigh on the ridge ----------
for(const z of [0,4]){
  for(let x=-1;x<=7;x++)put(x,14,z,GOLD);
  put(8,15,z,GOLD);put(8,16,z,GOLD);put(7,17,z,GOLD);
}
box(0,15,0,6,15,4,RED);
for(let x=0;x<=6;x++)for(let z=0;z<=4;z++){
  if(x>0&&x<6&&z>0&&z<4)continue;
  put(x,16,z,RED);put(x,17,z,GOLD);
}
box(0,17,0,0,19,4,RED);box(0,20,0,0,20,4,GOLD);
box(6,18,1,6,18,3,RED);
box(1,16,1,2,16,3,BROWN);
box(3,16,1,5,17,3,GREEN);
box(3,18,1,4,18,2,BLUE);put(3,19,1,GOLD);
box(5,18,2,5,19,3,PURPLE);put(4,18,3,YELLOW);put(3,18,3,MAGENTA);
// harness
for(const z of [1,3]){put(7,17,z,BLACK);put(8,17,z,BLACK);}

// ---------- Rudolph ----------
for(const x of [9,12])for(const z of [1,3]){put(x,15,z,BLACK);put(x,16,z,BROWN);}
box(9,17,1,12,18,3,BROWN);
put(8,18,2,WHITE);
box(12,19,1,12,19,3,RED);put(12,19,0,GOLD);
box(13,19,1,13,19,3,BROWN);
box(13,20,1,15,21,3,BROWN);
put(16,20,2,NEON_RED);
put(15,21,1,BLACK);put(15,21,3,BLACK);
put(13,22,1,BROWN);put(13,22,3,BROWN);
for(const s of [[1,0],[3,4]]){
  put(14,22,s[0],SAND);put(14,23,s[1],SAND);
  for(let x=13;x<=15;x++)put(x,24,s[1],SAND);
  put(13,25,s[1],SAND);put(15,25,s[1],SAND);
}

// ---------- gifts dropped on the roof ----------
box(3,11,-3,4,12,-2,BLUE);put(3,13,-2,GOLD);
box(-3,13,-1,-2,14,0,MAGENTA);put(-2,15,-1,WHITE);

// ---------- Christmas tree in the yard ----------
const TX=-18,TZ=-10;
box(TX,1,TZ,TX,2,TZ,OAK_LOG);
const TR=[4.3,3.6,3.2,2.6,2.2,1.6,1.2,0.6];
for(let i=0;i<TR.length;i++){
  const r=TR[i],y=3+i;
  for(let dx=-5;dx<=5;dx++)for(let dz=-5;dz<=5;dz++){
    const d=Math.sqrt(dx*dx+dz*dz);if(d>r)continue;
    let id=GREEN;
    if(d>r-1.1){const h=H(dx*5+y,dz*7-y);
      id=h<0.12?RED:h<0.2?GOLD:h<0.26?NEON_BLUE:h<0.32?GLOWSTONE:h<0.5?SNOW:GREEN;}
    put(TX+dx,y,TZ+dz,id);
  }
}
put(TX,11,TZ,GOLD);put(TX,12,TZ,GLOWSTONE);put(TX-1,12,TZ,GOLD);put(TX+1,12,TZ,GOLD);put(TX,13,TZ,GOLD);
box(-20,1,-14,-19,2,-13,RED);box(-20,1,-14,-20,2,-14,GOLD);
box(-17,1,-14,-16,1,-13,BLUE);put(-17,1,-14,WHITE);
put(-15,1,-12,PURPLE);put(-15,2,-12,YELLOW);

// ---------- snowman ----------
const SX=12,SZ=-11,b=1;
ell(SX,b+2,SZ,2.4,2.2,2.4,SNOW);
box(SX-1,b+5,SZ-1,SX+1,b+7,SZ+1,SNOW);
box(SX-1,b+8,SZ-1,SX+1,b+8,SZ+1,RED);
box(SX-1,b+9,SZ-1,SX+1,b+10,SZ+1,SNOW);
put(SX-1,b+10,SZ-1,BLACK);put(SX+1,b+10,SZ-1,BLACK);
put(SX,b+9,SZ-2,ORANGE);
put(SX,b+6,SZ-1,BLACK);put(SX,b+5,SZ-1,BLACK);
put(SX-1,b+7,SZ-2,RED);put(SX-1,b+6,SZ-2,RED);
for(let dx=-2;dx<=2;dx++)for(let dz=-2;dz<=2;dz++)if(dx*dx+dz*dz<=4)put(SX+dx,b+11,SZ+dz,BLACK);
box(SX-1,b+12,SZ-1,SX+1,b+12,SZ+1,RED);
box(SX-1,b+13,SZ-1,SX+1,b+13,SZ+1,BLACK);
put(SX-2,b+7,SZ,OAK_LOG);put(SX-3,b+8,SZ,OAK_LOG);put(SX-4,b+9,SZ,OAK_LOG);
put(SX+2,b+7,SZ,OAK_LOG);put(SX+3,b+8,SZ,OAK_LOG);put(SX+4,b+8,SZ,OAK_LOG);

// ---------- snowy yard, path, fence ----------
for(let x=-20;x<=16;x++)for(let z=-16;z<=-5;z++){
  if(x>=-2&&x<=0)put(x,-1,z,COBBLE);
  else putNew(x,0,z,SNOW);
}
for(let x=-20;x<=16;x++){
  if(x>=-2&&x<=0)continue;
  if(x===-3||x===1){box(x,1,-16,x,3,-16,OAK_LOG);put(x,4,-16,GLOWSTONE);put(x,5,-16,SNOW);}
  else if(((x%4)+4)%4===0){box(x,1,-16,x,2,-16,OAK_LOG);put(x,3,-16,SNOW);}
  else put(x,1,-16,PLANKS);
}
// snow drifts
function drift(cx,cy,cz,rx,ryy,rz){
  for(let x=Math.ceil(cx-rx);x<=Math.floor(cx+rx);x++)
  for(let y=Math.ceil(cy-ryy);y<=Math.floor(cy+ryy);y++)
  for(let z=Math.ceil(cz-rz);z<=Math.floor(cz+rz);z++){
    const a=(x-cx)/rx,c=(y-cy)/ryy,d=(z-cz)/rz;
    if(a*a+c*c+d*d<=1&&y>=0)putNew(x,y,z,SNOW);
  }
}
drift(-10,0,-6,3,1.7,1.6);
drift(7,1,-6,3,1.4,1.5);
drift(-5,0,-13,2.2,1.6,2);
drift(4,0,-12,2.4,1.6,2);
drift(-13,0,-13,2,1.5,2);
drift(-8,0,-11,2.6,2.2,2.2);
drift(16,0,-7,2,2.2,2.4);