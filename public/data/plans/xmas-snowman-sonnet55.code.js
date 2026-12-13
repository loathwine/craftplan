// xmas-snowman-sonnet55 — prompt:
// a snowman with a top hat and a carrot nose...

cylinder(0,0,0,12,34,AIR);
cylinder(-12,0,9,5,22,AIR);
cylinder(12,0,9,5,22,AIR);
cylinder(0,0,15,5.5,24,AIR);

function ring(cx,cy,cz,rin,rout,id,filter){
  const R=Math.ceil(rout);
  for(let dx=-R;dx<=R;dx++){
    for(let dz=-R;dz<=R;dz++){
      const d=Math.sqrt(dx*dx+dz*dz);
      if(d>=rin&&d<=rout&&(!filter||filter(dx,dz))) block(cx+dx,cy,cz+dz,id);
    }
  }
}

disk(0,-1,0,11,SNOW);
cylinder(0,-4,0,4,3,SNOW);
sphere(-10,-1,4,2.2,SNOW);
sphere(9,-1,5,2.6,SNOW);
sphere(3,-1,9,2.4,SNOW);
sphere(-5,-1,9,2,SNOW);
sphere(-3,-1,-11,1.8,SNOW);
sphere(11,-1,-3,1.8,SNOW);

hollowSphere(0,6,0,6.5,SNOW);
hollowSphere(0,16,0,5,SNOW);
sphere(0,25,0,3.5,SNOW);

disk(0,19,0,5.4,RED);
disk(0,20,0,4.4,GREEN);
disk(0,21,0,3.6,RED);
cube(2,10,-6,3,18,-5,RED);
cube(2,16,-6,3,16,-5,GREEN);
cube(2,13,-6,3,13,-5,GREEN);
block(2,9,-6,RED);
block(3,9,-5,RED);

for(const y of [17,15,13]) block(0,y,-5,BLACK);
block(0,8,-7,BLACK);
block(0,5,-7,BLACK);
block(0,2,-6,BLACK);

cube(-2,26,-3,-2,26,-2,BLACK);
cube(2,26,-3,2,26,-2,BLACK);
cube(-3,24,-2,-3,25,-2,PINK);
cube(3,24,-2,3,25,-2,PINK);
block(-2,24,-3,BLACK);
block(2,24,-3,BLACK);
block(-1,23,-3,BLACK);
block(1,23,-3,BLACK);
block(0,22,-2,BLACK);

block(0,25,-3,ORANGE);
block(-1,25,-3,ORANGE);
block(1,25,-3,ORANGE);
block(0,24,-3,ORANGE);
block(0,25,-4,ORANGE);
block(0,24,-4,ORANGE);
block(0,24,-5,ORANGE);
block(0,24,-6,ORANGE);
block(0,23,-7,RED);

disk(0,27,0,5,BLACK);
cylinder(0,28,0,3,5,BLACK);
for(let y=28;y<=30;y++) ring(0,y,0,2,3.1,RED);
cube(-1,28,-4,1,30,-4,GOLD);
block(0,29,-4,BLACK);
disk(0,33,0,2.5,SNOW);
ring(0,28,0,3.6,4.8,SNOW,(dx,dz)=>dz>0);
block(3,28,-4,GREEN);
block(4,28,-3,GREEN);
block(3,28,-3,RED);
block(3,29,-4,RED);

line(-4,16,-1,-8,18,-1,OAK_LOG);
line(-4,17,-1,-8,19,-1,OAK_LOG);
line(-8,18,-1,-11,21,-2,OAK_LOG);
line(-11,21,-2,-13,25,-2,OAK_LOG);
line(-13,25,-2,-13,28,-2,OAK_LOG);
line(-13,25,-2,-16,27,-2,OAK_LOG);
line(-13,25,-2,-11,27,-2,OAK_LOG);
line(-12,23,-2,-15,23,-2,OAK_LOG);

line(4,16,-1,8,15,-1,OAK_LOG);
line(4,17,-1,8,16,-1,OAK_LOG);
line(8,15,-1,9,14,-2,OAK_LOG);
cube(9,4,-2,9,24,-2,PLANKS);
disk(9,0,-2,2.2,YELLOW);
disk(9,1,-2,2.2,YELLOW);
disk(9,2,-2,1.5,YELLOW);
disk(9,3,-2,1,BROWN);
for(const dx of [-1,0,1]){
  for(const dz of [-1,0,1]){
    if(dx!==0||dz!==0) block(9+dx,14,-2+dz,OAK_LOG);
  }
}

sphere(-9,2,-6,2.5,SNOW);
sphere(-9,5,-6,1.8,SNOW);
disk(-9,4,-6,2.7,GREEN);
cube(-8,1,-9,-8,3,-8,GREEN);
disk(-9,6,-6,2.4,RED);
disk(-9,7,-6,1.9,RED);
disk(-9,8,-6,1.2,RED);
block(-9,9,-6,RED);
block(-9,10,-6,WHITE);
cube(-10,5,-8,-10,5,-7,BLACK);
cube(-8,5,-8,-8,5,-7,BLACK);
cube(-9,5,-9,-9,5,-7,ORANGE);
block(-10,3,-8,BLACK);
block(-9,3,-8,BLACK);
block(-8,3,-8,BLACK);
line(-11,3,-6,-13,5,-6,OAK_LOG);
line(-7,3,-6,-6,5,-6,OAK_LOG);

cube(3,0,-9,6,3,-6,RED);
cube(4,0,-9,5,3,-9,GOLD);
cube(4,3,-9,5,3,-6,GOLD);
cube(4,4,-8,5,4,-7,GOLD);
block(3,4,-7,GOLD);
block(6,4,-8,GOLD);

cube(-2,0,-10,0,2,-8,BLUE);
cube(-1,0,-10,-1,2,-10,YELLOW);
cube(-1,2,-10,-1,2,-8,YELLOW);
cube(-2,2,-9,0,2,-9,YELLOW);
block(-1,3,-9,YELLOW);

cube(7,0,-6,8,1,-5,PURPLE);
block(7,2,-5,PINK);
block(8,2,-6,PINK);
cube(7,1,-6,8,1,-6,PINK);

function pine(cx,cz,n,r0){
  const top=3+(n-1)*4+2;
  cube(cx,-3,cz,cx,top,cz,OAK_LOG);
  disk(cx,-1,cz,3.5,SNOW);
  disk(cx,0,cz,2,SNOW);
  const cols=[RED,YELLOW,LIGHT_BLUE,MAGENTA];
  for(let t=0;t<n;t++){
    const yb=3+t*4;
    const r=r0-t*1.0;
    disk(cx,yb,cz,r,GREEN);
    disk(cx,yb+1,cz,r-1.2,GREEN);
    disk(cx,yb+2,cz,Math.max(r-2.3,0.7),SNOW);
    for(let k=0;k<3;k++){
      const a=t*1.3+k*2.1;
      const ox=Math.round(Math.cos(a)*(r-0.6));
      const oz=Math.round(Math.sin(a)*(r-0.6));
      block(cx+ox,yb+1,cz+oz,(t===1&&k===0)?GLOWSTONE:cols[(t+k)%4]);
    }
  }
  block(cx,top+1,cz,GLOWSTONE);
}
pine(-12,9,3,4.2);
pine(12,9,3,4.2);
pine(0,15,4,4.6);