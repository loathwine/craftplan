// cobra-4x-haiku-fb1 — feedback pass 1
// Tail - coiled at base
cube(-2, 0, 20, 2, 1, 22, STONE);
cube(-4, 0.5, 15, 4, 3, 19, STONE);

// Body coil - main mass
cube(-6, 2, 10, 6, 6, 14, STONE);

// Upper body - tapering as it rises
cube(-5.5, 4, 6, 5.5, 7, 10, STONE);
cube(-5, 5.5, 2, 5, 8.5, 6, BRICK);

// Neck - transition to hood
cube(-4.5, 7, -2, 4.5, 10, 2, BRICK);

// HOOD - flared dramatically outward
sphere(0, 9.5, -6, 8.5, BRICK);
disk(0, 11, -5, 9, BRICK);

// Hood sides - EXTENDED wide
cube(-10, 7, -10, -5.5, 11, -1, BRICK);
cube(5.5, 7, -10, 10, 11, -1, BRICK);

// Hood top definition
disk(0, 10.5, -5, 8, COBBLE);

// HEAD - perched on top of hood
sphere(0, 13, -7, 3.5, STONE);
cube(-3, 12, -9.5, 3, 14, -3.5, STONE);

// EYES - large, prominent, glowing
sphere(-1.5, 13, -9.5, 1.3, GLASS);
sphere(1.5, 13, -9.5, 1.3, GLASS);
block(-1.5, 13.5, -10, BRICK);
block(1.5, 13.5, -10, BRICK);

// Fangs - forked, aggressive
line(-0.8, 11.5, -10.5, 0, 9, -12, BRICK);
line(0.8, 11.5, -10.5, 0, 9, -12, BRICK);

// Mouth area
cube(-1.2, 11, -9.5, 1.2, 12, -8, COBBLE);

// Hood texture and ridges
cube(-9.5, 8.5, -11, -5.5, 10.5, -8, COBBLE);
cube(5.5, 8.5, -11, 9.5, 10.5, -8, COBBLE);
line(-8, 9.5, -8.5, -4.5, 10.5, -6.5, COBBLE);
line(4.5, 9.5, -8.5, 8, 10.5, -6.5, COBBLE);

// Body detail scales
line(-5, 5.5, 5, -5, 6, 2, COBBLE);
line(5, 5.5, 5, 5, 6, 2, COBBLE);