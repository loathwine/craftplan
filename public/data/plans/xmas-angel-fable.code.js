// xmas-angel-fable — prompt:
// a Christmas angel blowing a trumpet...

const E=(cx,cy,cz,rx,ry,rz,id)=>{for(let x=Math.floor(cx-rx);x<=Math.ceil(cx+rx);x++)for(let y=Math.floor(cy-ry);y<=Math.ceil(cy+ry);y++)for(let z=Math.floor(cz-rz);z<=Math.ceil(cz+rz);z++){const a=(x-cx)/rx,b=(y-cy)/ry,c=(z-cz)/rz;if(a*a+b*b+c*c<=1)block(x,y,z,id);}};
const T=(a,b,r,id)=>{const n=Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1],b[2]-a[2])*3);for(let i=0;i<=n;i++){const t=i/n;E(a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t,r,r,r,id);}};

// --- clear trees inside the footprint
cube(-11,1,-13,11,9,9,AIR);
cube(-18,1,-11,-11,9,-3,AIR);
cube(11,1,-14,18,9,-3,AIR);

// --- snowy ground, apron and pedestal
cube(0,-1,-8,6,-1,1,SNOW);
cube(5,-1,5,9,-1,9,SNOW);
E(0,0,0,9.5,0.5,9.5,SNOW);
E(0,0,-10,9,0.5,5.5,SNOW);
for(let x=-8;x<=8;x++)for(let z=-8;z<=8;z++){const d=Math.hypot(x,z);if(d<=7.6)block(x,1,z,d>6.5?(((x+z)&1)?GOLD:RED):MARBLE);}

// --- robe (hollow flared gown)
for(let y=2;y<=17;y++){const t=(y-2)/15,rx=7-4.2*t,rz=6-3.5*t;
  for(let x=-7;x<=7;x++)for(let z=-6;z<=6;z++){
    const e=(x/rx)**2+(z/rz)**2;if(e>1)continue;
    const inner=(x/(rx-1.7))**2+(z/(rz-1.7))**2;
    if(y<17&&inner<=1)continue;
    const w=Math.floor((Math.atan2(z,x)+Math.PI)*24/(2*Math.PI));
    let id=WHITE;
    if(w%4==0&&y<15)id=LIGHT_GRAY;
    if((x*7+y*13+z*5+100)%19==0&&y>4&&y<15)id=GOLD;
    if(z<0&&Math.abs(x)<=1&&y>3&&y<16)id=x==0?GOLD:RED;
    if(y==2)id=GOLD;if(y==3)id=RED;if(y>=16)id=GOLD;
    block(x,y,z,id);}}

// --- torso
for(let y=18;y<=21;y++)E(0,y,0,y==21?4.2:(y==20?3.6:3.2),0.5,2.4,WHITE);
cube(0,18,-2,0,20,-2,GOLD);cube(-1,18,-2,-1,20,-2,RED);cube(1,18,-2,1,20,-2,RED);
cube(-1,21,-2,1,21,-2,GOLD);block(-2,21,-1,GOLD);block(2,21,-1,GOLD);
cube(-1,22,-1,1,22,0,SAND);

// --- wings
const off=[0,1,2];
for(const s of [-1,1])for(let u=2;u<=19;u++){
  const yt=u<=14?21+11*Math.sin(Math.min(1,(u-2)/12)*Math.PI/2):32-(u-14)*1.5;
  const yb=17-9*Math.sin((u-2)/16*Math.PI)+off[u%3];
  const zf=3+Math.floor(u/6),top=Math.floor(yt);
  for(let y=Math.ceil(yb);y<=top;y++){const k=y-yb;let id=WHITE;
    if(u%3==2&&k<(yt-yb)*0.65)id=LIGHT_GRAY;
    if(k>2&&(y==Math.round(yt-5)||y==Math.round(yt-9)))id=LIGHT_GRAY;
    if(y==top)id=GOLD;
    block(s*u,y,zf,id);block(s*u,y,zf+1,SNOW);}}

// --- head, hair, face, halo
E(0,26.4,-0.2,3.9,3.9,3.9,YELLOW);
E(0,26,-1,3.4,3.4,3.4,SAND);
E(0,22,2.5,3.2,3.5,1.3,YELLOW);
block(-1,27,-4,BLACK);block(1,27,-4,BLACK);
block(-2,25,-3,PINK);block(2,25,-3,PINK);
for(let x=-4;x<=4;x++)for(let z=-4;z<=4;z++){const d=Math.hypot(x,z);if(d>=2.4&&d<=3.4)block(x,32,z,(x==0||z==0)?GLOWSTONE:GOLD);}

// --- arms
T([4,21,-1],[6,20,-4],1.1,WHITE);
T([6,20,-4],[3.5,24,-6],0.9,WHITE);
T([-4,21,-1],[-5.5,20,-4.5],1.1,WHITE);
T([-5.5,20,-4.5],[-1,24,-6.5],0.9,WHITE);
block(4,24,-6,GOLD);block(-2,24,-6,GOLD);block(-2,23,-6,GOLD);

// --- trumpet
const S=[0.5,25,-5],D=[0.842,0.337,-0.421];
for(let s=0;s<=12;s+=0.25){const r=s<8?0.6:0.6+(s-8)*0.7;E(S[0]+D[0]*s,S[1]+D[1]*s,S[2]+D[2]*s,r,r,r,GOLD);}
E(S[0]+D[0]*13.3,S[1]+D[1]*13.3,S[2]+D[2]*13.3,2.8,2.8,2.8,AIR);
for(const s of [4,5,6])block(Math.round(S[0]+D[0]*s),Math.round(S[1]+D[1]*s)+1,Math.round(S[2]+D[2]*s),IRON);
// banner
for(let x=4;x<=8;x++){const s=(x-0.5)/0.842,y=Math.round(25+0.337*s),z=Math.round(-5-0.421*s),mk=(x==4||x==8)?6:5;
  for(let k=1;k<=mk;k++){let id=RED;
    if((x==6&&k>=2&&k<=4)||(k==3&&x>=5&&x<=7))id=WHITE;
    if(k==mk||x==4||x==8)id=GOLD;
    block(x,y-k,z,id);}}
// hands
block(3,25,-6,SAND);block(2,25,-6,SAND);block(0,24,-6,SAND);block(1,24,-6,SAND);

// --- music notes
const note=(x,y,z)=>{block(x,y,z,OBSIDIAN);block(x-1,y,z,OBSIDIAN);cube(x,y+1,z,x,y+3,z,OBSIDIAN);block(x+1,y+3,z,OBSIDIAN);block(x+1,y+2,z,OBSIDIAN);};
note(15,29,-12);note(18,25,-13);note(20,29,-14);note(14,22,-12);

// --- sparkle stars
const star=(x,y,z)=>{block(x,y,z,GLOWSTONE);block(x-1,y,z,GOLD);block(x+1,y,z,GOLD);block(x,y-1,z,GOLD);block(x,y+1,z,GOLD);};
star(-9,29,-7);star(-14,23,-8);star(-11,16,-9);star(12,17,-10);star(-17,31,-3);star(-4,31,-7);

// --- fir trees
const fir=(x,y,z)=>{cube(x,y,z,x,y+1,z,OAK_LOG);const R=[3,3,2,2,2,1,1];
  R.forEach((r,i)=>{const yy=y+2+i;E(x,yy,z,r+0.3,0.5,r+0.3,i%2?GREEN:LEAVES);
    if(i%2==0){block(x+r,yy,z,SNOW);block(x-r,yy,z,SNOW);block(x,yy,z+r,SNOW);block(x,yy,z-r,SNOW);}
    else{block(x-r,yy,z,RED);block(x+r,yy,z,GOLD);block(x,yy,z-r,i%4==1?GOLD:RED);}});
  block(x,y+9,z,LEAVES);block(x,y+10,z,GLOWSTONE);block(x-1,y+10,z,GOLD);block(x+1,y+10,z,GOLD);block(x,y+11,z,GOLD);};
fir(-14,1,-7);fir(14,1,-8);

// --- gifts
const gift=(x,y,z,n,c,rb)=>{cube(x,y,z,x+n-1,y+n-1,z+n-1,c);
  if(n==3){cube(x+1,y,z,x+1,y+2,z+2,rb);cube(x,y,z+1,x+2,y+2,z+1,rb);block(x+1,y+3,z+1,rb);}
  else{cube(x,y+1,z,x+1,y+1,z,rb);block(x,y+2,z,rb);}};
gift(-7,1,-13,3,RED,GOLD);
gift(-2,1,-14,2,BLUE,WHITE);
gift(3,1,-14,3,GREEN,RED);
gift(7,1,-12,2,PURPLE,YELLOW);

// --- candles
for(const [x,z] of [[-8,-3],[8,-3],[-5,-7],[5,-7]]){block(x,1,z,GOLD);cube(x,2,z,x,3,z,RED);block(x,4,z,FIRE);}