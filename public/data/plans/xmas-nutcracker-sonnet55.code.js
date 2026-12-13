// xmas-nutcracker-sonnet55 — prompt:
// a nutcracker soldier...

// Nutcracker soldier. Design y is feet-at-2; helpers shift to world y.
const b=(x,y,z,id)=>block(x,y-1,z,id);
const c=(x1,y1,z1,x2,y2,z2,id)=>cube(x1,y1-1,z1,x2,y2-1,z2,id);
const l=(x1,y1,z1,x2,y2,z2,id)=>line(x1,y1-1,z1,x2,y2-1,z2,id);

// clear site
cube(-17,1,-8,19,13,10,AIR);

// plinth
cube(-10,-1,-6,10,-1,6,BROWN);
cube(-9,0,-5,9,0,5,GOLD);
cube(-8,0,-4,8,0,4,RED);
// garland on plinth front
for(let x=-9;x<=9;x++) b(x,2,-5, x%3===0?RED:LEAVES);

// gifts
c(-9,2,-4,-7,4,-2,GREEN); c(-8,2,-4,-8,4,-2,GOLD); c(-9,4,-3,-7,4,-3,GOLD); b(-8,5,-3,GOLD); b(-9,5,-3,RED);b(-7,5,-3,RED);
c(5,2,-4,7,3,-2,BLUE); c(6,2,-4,6,3,-2,GOLD); c(5,3,-3,7,3,-3,GOLD); b(6,4,-3,GOLD);
c(-6,2,-4,-4,3,-3,PURPLE); c(-5,2,-4,-5,3,-3,PINK); c(-6,3,-4,-4,3,-4,PINK);

// boots
for(const s of [-1,1]){
  const x1=s<0?-3:1, x2=s<0?-1:3;
  c(x1,2,-2,x2,4,1,BLACK);
  c(x1,2,-3,x2,3,-3,BLACK);
  c(x1,5,-2,x2,5,-2,BLACK);
  b(s*2,4,-3,GOLD);
  c(x1,5,-1,x2,9,1,WHITE);
  c(s*3,5,0,s*3,9,0,GOLD);
}

// coat skirt and hem
c(-5,10,-3,5,12,3,RED);
c(-5,10,-3,5,10,3,GOLD);
c(0,11,-4,0,12,-4,WHITE);
b(-4,12,-4,GOLD); b(4,12,-4,GOLD);

// torso
c(-4,13,-2,4,20,2,RED);
// belt
c(-4,13,-3,4,13,3,BLACK);
c(-1,13,-4,1,13,-4,GOLD);
b(0,13,-4,BLACK);
// white cross straps
for(let i=0;i<=6;i++){
  b(-4+i,20-i,-3,WHITE); b(-4+i,19-i,-3,WHITE);
  b(4-i,20-i,-3,WHITE); b(4-i,19-i,-3,WHITE);
}
// buttons and medals
for(const y of [15,17,19]){ b(-3,y,-4,GOLD); b(3,y,-4,GOLD); }
b(3,17,-4,GOLD); b(3,16,-4,RED);
b(-2,18,-4,GOLD);
// collar
c(-3,21,-3,3,21,3,GOLD);
c(-4,21,-1,-4,21,1,RED); c(4,21,-1,4,21,1,RED);

// arms
c(-6,12,-1,-5,20,1,RED); c(-6,12,-1,-5,12,1,GOLD); c(-6,10,-1,-5,11,1,WHITE);
c(5,12,-1,6,20,1,RED);   c(5,12,-1,6,12,1,GOLD);   c(5,10,-1,7,11,1,WHITE);
// epaulettes
c(-7,21,-2,-4,21,2,GOLD); c(-7,20,-2,-7,20,2,GOLD);
c(4,21,-2,7,21,2,GOLD);   c(7,20,-2,7,20,2,GOLD);
for(const z of [-2,0,2]){ b(-7,19,z,GOLD); b(7,19,z,GOLD); }

// sabre at left hip
l(-7,11,0,-9,3,0,IRON);
c(-8,12,0,-6,12,0,GOLD);
c(-7,13,0,-7,14,0,BROWN); b(-7,15,0,GOLD);

// pike / rifle at right
c(8,2,-1,9,27,0,BROWN);
c(8,17,-1,9,17,0,GOLD);
c(8,27,-1,9,27,0,GOLD);
c(8,28,-1,9,31,0,IRON);
c(8,32,-1,9,32,0,IRON);
b(8,33,0,IRON);
// pennant
c(10,26,-1,12,26,0,RED);
c(10,25,-1,14,25,0,RED);
c(10,24,-1,12,24,0,RED);
c(10,25,-1,11,25,0,GOLD);
b(13,25,-1,WHITE);

// head
c(-3,22,-3,3,28,3,SAND);
// hair / sideburns
c(-4,24,-2,-4,28,3,WHITE); c(4,24,-2,4,28,3,WHITE);
c(-3,23,4,3,28,4,WHITE);
c(-3,28,-3,3,28,-3,WHITE);
// ears
c(-4,25,-1,-4,26,0,SAND); c(4,25,-1,4,26,0,SAND);
// eyes
for(const s of [-1,1]){
  b(s*3,26,-4,WHITE); b(s*2,26,-4,BLACK); b(s*1,26,-4,WHITE);
  for(const x of [1,2,3]) b(s*x,27,-4,BLACK);
  b(s*3,25,-4,PINK);
  b(s*2,25,-4,PINK);
}
// nose
b(0,25,-4,PINK); b(0,25,-5,PINK); b(0,24,-5,PINK); b(0,24,-4,PINK);
// moustache
for(const s of [-1,1]) for(const x of [1,2,3]) b(s*x,24,-4,WHITE);
b(-4,24,-3,WHITE); b(4,24,-3,WHITE);
// mouth with teeth
for(let x=-2;x<=2;x++) b(x,23,-4, x%2===0?WHITE:BLACK);
// beard
c(-3,22,-4,3,22,-4,WHITE);
c(-2,21,-4,2,21,-4,WHITE);
c(-1,20,-4,1,20,-4,WHITE);
b(0,19,-4,WHITE);
// jaw lever on back
c(0,22,5,0,27,5,BROWN); b(0,28,5,BROWN); b(0,21,6,BROWN);

// shako hat
c(-4,29,-4,4,31,4,BLACK);
c(-3,32,-3,3,33,3,BLACK);
c(-4,29,-5,4,29,-5,BLACK);
// gold cord band
l(-5,30,-5,5,30,-5,GOLD); l(-5,30,-5,-5,30,5,GOLD); l(5,30,-5,5,30,5,GOLD); l(-5,30,5,5,30,5,GOLD);
// badge
c(-1,31,-5,1,31,-5,GOLD); b(0,31,-5,RED);
c(-1,32,-4,1,33,-4,GOLD); b(0,32,-4,RED);
// plume
c(-1,34,0,1,34,0,RED); c(0,34,-1,0,34,1,RED); b(0,34,0,WHITE);
// hat top gold trim
c(-3,33,-3,3,33,-3,GOLD);
// back of coat details
c(-1,14,3,1,19,3,GOLD); c(0,14,3,0,19,3,RED);
b(-3,19,3,GOLD); b(3,19,3,GOLD);

// background fir trees
function fir(cx,cz){
  cube(cx,0,cz,cx,2,cz,OAK_LOG);
  for(let y=2;y<=11;y++){
    const r=Math.round(4-(y-2)*0.42);
    if(r>=1){
      disk(cx,y,cz,r,GREEN);
      block(cx+r,y,cz,y%2?RED:GOLD);
      block(cx,y,cz-r,y%2?GOLD:RED);
      if(y%3===0) block(cx-r,y,cz+1,SNOW);
    }
  }
  block(cx,11,cz,GREEN);
  block(cx,12,cz,GOLD);
}
fir(-14,3);
fir(15,3);

// snow dusting around plinth
for(let i=0;i<14;i++){
  const a=i*2.1;
  const x=Math.round(Math.cos(a)*(11+(i%3)));
  const z=Math.round(Math.sin(a)*(7+(i%2)));
  if(Math.abs(z)>6||Math.abs(x)>11) block(x,0,z,SNOW);
}