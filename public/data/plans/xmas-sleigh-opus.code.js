// xmas-sleigh-opus — prompt:
// Santa's sleigh pulled by flying reindeer...

// Santa's sleigh pulled by flying reindeer, with a snowy cottage and a Christmas tree below

const H=(x,y,z)=>{let h=Math.imul(x|0,73856093)^Math.imul(y|0,19349663)^Math.imul(z|0,83492791);h=Math.imul(h^(h>>>13),1274126177);h^=h>>>16;return h>>>0;};
const inB=(x,y,z)=>x>=-22&&x<=22&&z>=-22&&z<=22&&y>=-8&&y<=33;
const P=(x,y,z,id)=>{if(inB(x,y,z))block(x,y,z,id);};

function gift(x,y,z,w,h,d,c,r){
  cube(x,y,z,x+w-1,y+h-1,z+d-1,c);
  const mx=x+(w>>1), mz=z+(d>>1);
  cube(mx,y,z,mx,y+h-1,z+d-1,r);
  cube(x,y+h-1,mz,x+w-1,y+h-1,mz,r);
  P(mx,y+h,mz,r);
}

// ===== Clearings on the ground (local only) =====
cube(9,1,-22,22,9,-8,AIR);
cube(-22,2,-22,-11,9,-9,AIR);
cube(-22,1,-22,-16,1,-9,AIR);
cube(10,0,-22,22,0,-9,SNOW);
cube(-22,0,-22,-11,0,-9,SNOW);
cube(-15,2,-22,-11,2,-18,SNOW);

// ===== Snowy cottage (north-east, foreground) =====
cube(11,0,-19,19,0,-12,COBBLE);
cube(11,1,-19,19,5,-19,PLANKS);
cube(11,1,-12,19,5,-12,PLANKS);
cube(11,1,-18,11,5,-13,PLANKS);
cube(19,1,-18,19,5,-13,PLANKS);
for(const [x,z] of [[11,-19],[19,-19],[11,-12],[19,-12]]) cube(x,1,z,x,5,z,OAK_LOG);
cube(11,5,-19,19,5,-19,OAK_LOG);
cube(11,5,-12,19,5,-12,OAK_LOG);
cube(11,5,-18,11,5,-13,OAK_LOG);
cube(19,5,-18,19,5,-13,OAK_LOG);
cube(14,1,-19,16,4,-19,OAK_LOG);
cube(15,1,-19,15,3,-19,BROWN);
cube(12,2,-19,13,3,-19,GLOWSTONE);
cube(17,2,-19,18,3,-19,GLOWSTONE);
cube(12,1,-20,13,1,-20,SNOW);
cube(17,1,-20,18,1,-20,SNOW);
cube(19,2,-17,19,3,-16,GLASS);
cube(19,2,-15,19,3,-14,GLASS);
const garl=[RED,YELLOW,BLUE,LIME];
for(let x=11;x<=19;x++) block(x,5,-20,(x%2)?GREEN:garl[((x>>1))%4]);
for(let k=0;k<=5;k++){
  const y=6+k;
  cube(10+k,y,-20,10+k,y,-11,SNOW);
  cube(20-k,y,-20,20-k,y,-11,SNOW);
  if(k<5){ cube(11+k,y,-20,11+k,y,-11,BRICK); cube(19-k,y,-20,19-k,y,-11,BRICK); }
  if(k<5 && 12+k<=18-k){ cube(12+k,y,-19,18-k,y,-19,PLANKS); cube(12+k,y,-12,18-k,y,-12,PLANKS); }
}
for(let z=-20;z<=-11;z++){
  for(const x of [10,20]){
    const h=H(x,5,z)%4;
    if(h<2){ block(x,5,z,ICE); if(h===0) block(x,4,z,ICE); }
  }
}
cube(17,8,-15,18,13,-14,BRICK);
block(17,14,-15,STEAM);
block(18,15,-14,STEAM);
for(const [x,y] of [[14,6],[14,7],[14,8],[15,8],[16,8],[16,7],[16,6]]) block(x,y,-20,GREEN);
block(15,6,-20,RED);

// ===== Decorated Christmas tree (north-west, foreground) =====
const tx=-16, tz=-14;
cube(tx,1,tz,tx,2,tz,OAK_LOG);
let glow=0;
for(let y=3;y<=16;y++){
  const t=(y-3)/13;
  const r=4.8*(1-t)+0.4+(((y-3)%3)===0?0.9:0);
  const R=Math.ceil(r);
  for(let dx=-R;dx<=R;dx++)for(let dz=-R;dz<=R;dz++){
    const d=Math.hypot(dx,dz);
    if(d>r) continue;
    if(d<r-1.6 && y<16) continue;
    const x=tx+dx, z=tz+dz;
    if(!inB(x,y,z)) continue;
    let id=GREEN;
    if(d>r-1){
      const h=H(x,y,z)%23;
      if(h===0) id=RED; else if(h===1) id=GOLD; else if(h===2) id=BLUE;
      else if(h===3) id=WHITE; else if(h===4) id=MAGENTA;
      else if(h===5 && glow<4){ id=GLOWSTONE; glow++; }
    }
    block(x,y,z,id);
  }
}
P(tx,17,tz,GOLD); P(tx,18,tz,GLOWSTONE); P(tx-1,18,tz,GOLD); P(tx+1,18,tz,GOLD); P(tx,19,tz,GOLD);
gift(-21,1,-22,3,2,3,RED,GOLD);
gift(-18,1,-22,2,2,2,BLUE,WHITE);
gift(-16,1,-21,2,3,2,PURPLE,GOLD);
gift(-21,1,-19,2,1,2,YELLOW,RED);

// ===== Crescent moon backdrop (behind, upper west) =====
for(let dx=-6;dx<=6;dx++)for(let dy=-6;dy<=6;dy++){
  if(Math.hypot(dx,dy)<=5.3 && Math.hypot(dx-2.2,dy-1.2)>4.4) P(-14+dx,27+dy,21,YELLOW);
}

// ===== Falling snowflakes =====
let flakes=0;
for(let i=0;i<200 && flakes<28;i++){
  const h=H(i,7,3);
  const x=-22+h%45, y=10+((h>>>6)%23), z=-22+((h>>>12)%45);
  if(Math.abs(x)<10) continue;
  if(x>=8 && y<=16 && z<=-7) continue;
  if(x<=-9 && y<=20 && z<=-7) continue;
  if(x<=-7 && y>=20 && z>=18) continue;
  P(x,y,z,WHITE); flakes++;
}

// ===== Team layout =====
// rows facing north (-Z); team descends gently toward the front (diving toward the cottage)
const rows=[
  {cz:-19,by:12,deer:[{cx:0,nose:NEON_RED,cloth:GOLD,flip:false}]},
  {cz:-10,by:14,deer:[{cx:-5,flip:true},{cx:5,flip:false}]},
  {cz:-1, by:16,deer:[{cx:-5,flip:false},{cx:5,flip:true}]},
  {cz:8,  by:18,deer:[{cx:-5,flip:true},{cx:5,flip:false}]},
];

// magic hoof dust (drawn first; solids overwrite)
const dustCols=[YELLOW,GOLD,YELLOW,WHITE];
let dglow=0;
for(const row of rows) for(const d of row.deer){
  for(const s of [-1,1]){
    const hx=d.cx+s, hy=row.by+2, hz=row.cz+6;
    for(let i=1;i<=3;i++){
      const h=H(hx,hy+i,hz);
      let id=dustCols[(h>>>5)%4];
      if(i===2 && h%4===0 && dglow<5){ id=GLOWSTONE; dglow++; }
      P(hx+((h%3)-1), hy-i, hz+i+((h>>>3)%2), id);
    }
  }
}
for(let z=15;z<=22;z++) for(const s of [-3,3]){
  const h=H(s,17,z);
  if(h%2===0) P(s+((h>>>4)%3)-1,17-((h>>>7)%3),z,(h>>>9)%2?GOLD:YELLOW);
}

// central pole + yokes
for(let z=14;z>=-13;z--) block(0,Math.round(23-(14-z)*6/27),z,OAK_LOG);
for(const row of rows) if(row.deer.length===2) cube(-2,row.by+4,row.cz+1,2,row.by+4,row.cz+1,GOLD);

// reins from Santa's mittens through every pair to Rudolph
const rein=[[3,24,15],[3,26,7],[3,24,-2],[3,22,-11],[2,20,-20]];
for(const s of [-1,1]) for(let i=0;i<rein.length-1;i++){
  const a=rein[i], b=rein[i+1];
  line(s*a[0],a[1],a[2],s*b[0],b[1],b[2],BLACK);
}

// ===== Sleigh =====
for(const s of [-3,3]){
  cube(s,18,15,s,18,22,GOLD);
  cube(s,19,14,s,20,14,GOLD);
  block(s,19,16,GOLD); block(s,19,20,GOLD); block(s,19,22,GOLD);
}
cube(-4,20,15,4,20,22,RED);
const top={15:24,16:23,17:23,18:23,19:23,20:24,21:25,22:26};
for(let z=15;z<=22;z++) for(const s of [-4,4]){
  cube(s,21,z,s,top[z]-1,z,RED);
  block(s,top[z],z,GOLD);
}
for(const [z,y] of [[16,22],[17,21],[18,21],[19,21],[20,22],[21,22],[21,23],[22,24]]) for(const s of [-4,4]) block(s,y,z,GOLD);
cube(-3,21,15,3,22,15,RED);
cube(-4,21,14,4,22,14,RED);
cube(-4,23,14,4,23,14,GOLD);
block(-1,22,14,GREEN); block(1,22,14,GREEN); block(0,22,14,RED);
cube(-3,21,22,3,25,22,RED);
cube(-3,26,22,3,26,22,GOLD);
cube(-2,27,22,2,27,22,RED);
block(0,28,22,GOLD);
for(const s of [-4,4]){ block(s,25,15,IRON); block(s,26,15,GLOWSTONE); block(s,27,15,GOLD); }

// sack of toys (rear right)
for(let x=0;x<=5;x++)for(let y=21;y<=26;y++)for(let z=19;z<=21;z++){
  const a=(x-2.5)/2.1, b=(y-23)/2.6, c=(z-20)/1.3;
  if(a*a+b*b+c*c<=1) block(x,y,z,BROWN);
}
block(2,26,20,GOLD); block(3,26,20,GOLD);
cube(1,27,20,2,28,20,GREEN); block(1,28,20,GOLD);
cube(3,27,21,3,28,21,BLUE); block(3,29,21,GOLD);
for(let y=26;y<=29;y++) block(4,y,20,(y%2)?RED:WHITE);
block(4,30,20,WHITE); block(3,30,20,RED); block(3,29,20,WHITE);
// gifts behind Santa (rear left)
gift(-3,21,20,2,2,2,GREEN,GOLD);
gift(-1,21,20,2,3,2,PURPLE,WHITE);
gift(-3,23,21,2,2,1,CYAN,RED);

// ===== Santa =====
cube(-2,21,17,2,23,19,RED);
cube(-2,21,17,2,21,17,WHITE);
cube(-2,22,17,2,22,17,BLACK); block(0,22,17,GOLD);
block(0,23,17,WHITE);
cube(-2,21,16,-1,21,16,RED); cube(1,21,16,2,21,16,RED);
cube(-1,24,17,1,25,19,SAND);
block(-1,25,17,BLACK); block(1,25,17,BLACK);
block(0,25,16,PINK);
cube(-1,23,16,1,24,16,WHITE); block(0,22,16,WHITE);
block(-2,24,17,WHITE); block(2,24,17,WHITE);
cube(-1,24,19,1,25,19,WHITE);
cube(-2,26,17,2,26,19,WHITE); cube(-1,26,16,1,26,16,WHITE);
cube(-1,27,17,1,27,19,RED);
block(0,28,18,RED); block(0,28,19,RED); block(0,29,19,RED); block(0,29,20,RED);
block(0,28,21,WHITE);
for(const s of [-3,3]){
  block(s,23,18,RED); block(s,23,17,RED);
  block(s,24,16,WHITE); block(s,24,15,BLACK);
}

// ===== Reindeer =====
function reindeer(cx,by,cz,o){
  const BR=BROWN, L=SAND, N=o.nose||BLACK, HC=RED, CL=o.cloth||GREEN;
  for(const s of [-1,1]){ block(cx+s,by+2,cz+4,BR); block(cx+s,by+2,cz+5,BR); block(cx+s,by+2,cz+6,BLACK); }
  const f=o.flip?-1:1;
  block(cx+f,by+2,cz+1,BR); block(cx+f,by+1,cz,BR); block(cx+f,by+1,cz-1,BLACK);
  block(cx-f,by+2,cz+1,BR); block(cx-f,by+1,cz+1,BR); block(cx-f,by+1,cz+2,BLACK);
  cube(cx-1,by+3,cz,cx+1,by+5,cz+4,BR);
  cube(cx-1,by+3,cz,cx+1,by+5,cz,L);
  block(cx,by+4,cz+4,WHITE); block(cx,by+5,cz+4,WHITE); block(cx,by+5,cz+5,WHITE);
  cube(cx-1,by+6,cz,cx+1,by+6,cz+1,BR);
  cube(cx-1,by+7,cz-1,cx+1,by+7,cz,BR);
  cube(cx-1,by+6,cz,cx+1,by+6,cz,L);
  cube(cx-1,by+7,cz-1,cx+1,by+7,cz-1,L);
  cube(cx-1,by+8,cz-2,cx+1,by+9,cz,BR);
  cube(cx-1,by+8,cz-2,cx+1,by+8,cz-2,L);
  block(cx,by+8,cz-3,N);
  block(cx-1,by+9,cz-2,BLACK); block(cx+1,by+9,cz-2,BLACK);
  block(cx-2,by+9,cz,BR); block(cx+2,by+9,cz,BR);
  const ant=[[1,10,0],[2,11,0],[2,12,0],[3,13,0],[3,14,1],[3,12,1],[1,11,-1],[2,13,-1]];
  for(const [dx,dy,dz] of ant){ P(cx-dx,by+dy,cz+dz,PLANKS); P(cx+dx,by+dy,cz+dz,PLANKS); }
  for(const s of [-2,2]) cube(cx+s,by+3,cz+1,cx+s,by+5,cz+1,HC);
  cube(cx-1,by+6,cz+1,cx+1,by+6,cz+1,HC);
  block(cx,by+2,cz+1,HC);
  cube(cx-1,by+6,cz+2,cx+1,by+6,cz+3,CL);
  for(const s of [-2,2]){
    cube(cx+s,by+4,cz+2,cx+s,by+5,cz+3,CL);
    block(cx+s,by+3,cz+2,GOLD);
    block(cx+s,by+6,cz,HC);
  }
  cube(cx-1,by+6,cz-1,cx+1,by+6,cz-1,HC);
  block(cx,by+6,cz-1,GOLD);
}
for(const row of rows) for(const d of row.deer) reindeer(d.cx,row.by,row.cz,d);