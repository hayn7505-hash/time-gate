
import * as THREE from 'three';

// ============================================
// 1. إعداد اللعبة ومحرك الرسومات
// ============================================

const container = document.getElementById('gameContainer');

if (!container) {
  throw new Error('لم يتم العثور على gameContainer في HTML');
}

window.onerror = function(message, source, lineno) {
  alert('خطأ في اللعبة:\n' + message + '\nالسطر: ' + lineno);
};

window.onunhandledrejection = function(event) {
  alert('خطأ في تحميل اللعبة:\n' + event.reason);
};

const scene = new THREE.Scene();

scene.background = new THREE.Color(0x18212b);
scene.fog = new THREE.FogExp2(0x18212b, 0.008);

const camera = new THREE.PerspectiveCamera(
  70,
  window.innerWidth / window.innerHeight,
  0.1,
  500
);

const renderer = new THREE.WebGLRenderer({
  antialias: true,
  powerPreference: 'high-performance'
});

renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));

renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;

renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.15;

container.appendChild(renderer.domElement);

// ============================================
// 2. الإضاءة السينمائية
// ============================================

const ambientLight = new THREE.HemisphereLight(
  0xc7d8eb,
  0x493523,
  1.5
);

scene.add(ambientLight);

const sunLight = new THREE.DirectionalLight(
  0xffd6a0,
  2.2
);

sunLight.position.set(-25, 35, 20);
sunLight.castShadow = true;

sunLight.shadow.mapSize.set(1024, 1024);

sunLight.shadow.camera.left = -35;
sunLight.shadow.camera.right = 35;
sunLight.shadow.camera.top = 35;
sunLight.shadow.camera.bottom = -35;

sunLight.shadow.bias = -0.001;

scene.add(sunLight);

// ============================================
// 3. صناعة الخامات
// ============================================

function createGroundTexture() {

  const canvas = document.createElement('canvas');

  canvas.width = 512;
  canvas.height = 512;

  const ctx = canvas.getContext('2d');

  const image = ctx.createImageData(512, 512);

  for (let i = 0; i < image.data.length; i += 4) {

    const noise = (Math.random() - 0.5) * 38;

    image.data[i] = 126 + noise;
    image.data[i + 1] = 101 + noise;
    image.data[i + 2] = 72 + noise * 0.7;
    image.data[i + 3] = 255;

  }

  ctx.putImageData(image, 0, 0);

  for (let i = 0; i < 2200; i++) {

    const x = Math.random() * 512;
    const y = Math.random() * 512;

    const radius = Math.random() * 4 + 1;

    ctx.fillStyle = Math.random() > 0.5
      ? 'rgba(55,39,25,0.25)'
      : 'rgba(220,188,139,0.2)';

    ctx.beginPath();
    ctx.arc(x, y, radius, 0, Math.PI * 2);
    ctx.fill();

  }

  const texture = new THREE.CanvasTexture(canvas);

  texture.colorSpace = THREE.SRGBColorSpace;
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(12, 12);
  texture.anisotropy = 4;

  return texture;
}

const groundTexture = createGroundTexture();

const stoneMaterials = [
  new THREE.MeshStandardMaterial({
    color: 0x8b806d,
    roughness: 1
  }),

  new THREE.MeshStandardMaterial({
    color: 0x6e685c,
    roughness: 1
  }),

  new THREE.MeshStandardMaterial({
    color: 0xaaa08c,
    roughness: 0.95
  }),

  new THREE.MeshStandardMaterial({
    color: 0x57554d,
    roughness: 1
  })
];

const groundMaterial = new THREE.MeshStandardMaterial({
  map: groundTexture,
  roughness: 1,
  metalness: 0
});

// ============================================
// 4. أرض العالم القديم
// ============================================

const ground = new THREE.Mesh(
  new THREE.PlaneGeometry(200, 200),
  groundMaterial
);

ground.rotation.x = -Math.PI / 2;
ground.receiveShadow = true;

scene.add(ground);

// ============================================
// 5. دوال إنشاء عناصر البيئة
// ============================================

function randomStoneMaterial() {

  return stoneMaterials[
    Math.floor(Math.random() * stoneMaterials.length)
  ];

}

function createRock(x, z, scale = 1) {

  const rock = new THREE.Mesh(
    new THREE.DodecahedronGeometry(0.8 * scale, 0),
    randomStoneMaterial()
  );

  rock.position.set(
    x,
    0.35 * scale,
    z
  );

  rock.rotation.set(
    Math.random() * 2,
    Math.random() * 3,
    Math.random() * 2
  );

  rock.scale.set(
    1 + Math.random() * 0.5,
    0.5 + Math.random() * 0.5,
    0.8 + Math.random() * 0.5
  );

  rock.castShadow = true;
  rock.receiveShadow = true;

  scene.add(rock);

  return rock;
}

function createBlock(x, y, z, width, height, depth, material) {

  const block = new THREE.Mesh(
    new THREE.BoxGeometry(width, height, depth),
    material || randomStoneMaterial()
  );

  block.position.set(x, y, z);

  block.rotation.y = (Math.random() - 0.5) * 0.08;

  block.castShadow = true;
  block.receiveShadow = true;

  scene.add(block);

  return block;
}

// ============================================
// 6. الممر الحجري القديم
// ============================================

for (let z = 13; z >= -25; z -= 2.1) {

  for (let x = -3.2; x <= 3.2; x += 2.1) {

    const width = 1.85 + Math.random() * 0.25;
    const depth = 1.85 + Math.random() * 0.25;

    const stone = createBlock(
      x + (Math.random() - 0.5) * 0.15,
      0.07,
      z + (Math.random() - 0.5) * 0.15,
      width,
      0.18,
      depth
    );

    stone.rotation.y = (Math.random() - 0.5) * 0.12;

  }

}

// ============================================
// 7. الأنقاض والصخور
// ============================================

for (let i = 0; i < 65; i++) {

  const side = Math.random() > 0.5 ? 1 : -1;

  const x = side * (4 + Math.random() * 14);
  const z = -28 + Math.random() * 48;

  createRock(
    x,
    z,
    0.5 + Math.random() * 1.3
  );

}

// ============================================
// 8. الأعمدة الأثرية
// ============================================

function createAncientColumn(x, z, height, broken = false) {

  const column = new THREE.Group();

  const material = randomStoneMaterial();

  const base = new THREE.Mesh(
    new THREE.CylinderGeometry(1.05, 1.2, 0.45, 8),
    material
  );

  base.position.y = 0.22;
  column.add(base);

  const body = new THREE.Mesh(
    new THREE.CylinderGeometry(0.72, 0.9, height, 10),
    material
  );

  body.position.y = 0.45 + height / 2;
  column.add(body);

  const capital = new THREE.Mesh(
    new THREE.BoxGeometry(2, 0.5, 2),
    material
  );

  capital.position.y = 0.45 + height;
  column.add(capital);

  if (broken) {

    const brokenPart = new THREE.Mesh(
      new THREE.DodecahedronGeometry(0.8, 0),
      stoneMaterials[3]
    );

    brokenPart.position.set(0.2, height + 0.65, 0);
    brokenPart.rotation.set(0.4, 0.5, 0.3);

    column.add(brokenPart);

  }

  column.position.set(x, 0, z);

  column.traverse(object => {

    if (object.isMesh) {
      object.castShadow = true;
      object.receiveShadow = true;
    }

  });

  scene.add(column);

  return column;
}

createAncientColumn(-8, -8, 6, true);
createAncientColumn(8, -8, 6, false);

createAncientColumn(-8, 8, 4.5, true);
createAncientColumn(8, 8, 5, true);

createAncientColumn(-14, -2, 3.5, true);
createAncientColumn(14, -2, 4, true);

createAncientColumn(-11, -20, 3, true);
createAncientColumn(11, -20, 4, true);

// ============================================
// 9. الجدران الأثرية المتهالكة
// ============================================

function createAncientWall(x, z, width, height) {

  const wall = createBlock(
    x,
    height / 2,
    z,
    width,
    height,
    1.1,
    stoneMaterials[1]
  );

  // أحجار بارزة في الجدار

  for (let i = 0; i < 5; i++) {

    const detail = createBlock(
      x - width / 2 + Math.random() * width,
      Math.random() * height,
      z + 0.65,
      0.6 + Math.random(),
      0.25 + Math.random() * 0.5,
      0.2,
      randomStoneMaterial()
    );

    detail.rotation.y = Math.random() * 0.2;

  }

  return wall;
}

createAncientWall(-15, -10, 12, 4);
createAncientWall(15, -10, 12, 4);

createAncientWall(-18, 2, 8, 3);
createAncientWall(18, 2, 8, 3);

// ============================================
// 10. أعمدة ساقطة
// ============================================

function createFallenColumn(x, z, length, rotation) {

  const fallen = new THREE.Mesh(
    new THREE.CylinderGeometry(
      0.6,
      0.75,
      length,
      10
    ),
    stoneMaterials[0]
  );

  fallen.position.set(x, 0.65, z);

  fallen.rotation.z = Math.PI / 2;
  fallen.rotation.y = rotation;

  fallen.castShadow = true;
  fallen.receiveShadow = true;

  scene.add(fallen);
}

createFallenColumn(-13, -13, 6, 0.4);
createFallenColumn(13, 10, 5, -0.3);
createFallenColumn(-17, 7, 4, 0.7);

// ============================================
// 11. المشاعل والنيران
// ============================================

const torches = [];

function createTorch(x, z) {

  const torch = new THREE.Group();

  const wood = new THREE.MeshStandardMaterial({
    color: 0x49301d,
    roughness: 1
  });

  const base = new THREE.Mesh(
    new THREE.CylinderGeometry(0.25, 0.38, 0.5, 8),
    stoneMaterials[3]
  );

  base.position.y = 0.25;
  torch.add(base);

  const handle = new THREE.Mesh(
    new THREE.CylinderGeometry(0.1, 0.14, 1.7, 8),
    wood
  );

  handle.position.y = 1.3;
  torch.add(handle);

  const flameMaterial = new THREE.MeshBasicMaterial({
    color: 0xff8a25
  });

  const flame = new THREE.Mesh(
    new THREE.ConeGeometry(0.3, 0.9, 8),
    flameMaterial
  );

  flame.position.y = 2.45;
  torch.add(flame);

  const innerFlame = new THREE.Mesh(
    new THREE.SphereGeometry(0.16, 12, 12),
    new THREE.MeshBasicMaterial({
      color: 0xffe9a2
    })
  );

  innerFlame.position.y = 2.35;
  torch.add(innerFlame);

  const fireLight = new THREE.PointLight(
    0xff963d,
    2.2,
    12
  );

  fireLight.position.y = 2.4;
  torch.add(fireLight);

  torch.position.set(x, 0, z);

  scene.add(torch);

  torches.push({
    flame,
    innerFlame,
    fireLight,
    offset: Math.random() * 10
  });

}

createTorch(-6, 0);
createTorch(6, 0);

createTorch(-7, -12);
createTorch(7, -12);

createTorch(-6, -21);
createTorch(6, -21);

// ============================================
// 12. البلورات السحرية
// ============================================

const crystals = [];

function createCrystal(x, z, scale = 1) {

  const material = new THREE.MeshStandardMaterial({
    color: 0x37dfff,
    emissive: 0x0077ff,
    emissiveIntensity: 2.5,
    metalness: 0.35,
    roughness: 0.2
  });

  const crystal = new THREE.Mesh(
    new THREE.OctahedronGeometry(0.8 * scale, 0),
    material
  );

  crystal.position.set(x, 1.2 * scale, z);
  crystal.rotation.z = Math.random();

  crystal.castShadow = true;

  scene.add(crystal);

  const light = new THREE.PointLight(
    0x16baff,
    1.3,
    7
  );

  light.position.copy(crystal.position);

  scene.add(light);

  crystals.push({
    crystal,
    light,
    offset: Math.random() * 10,
    baseY: crystal.position.y
  });

}

createCrystal(-5, -7, 1.1);
createCrystal(5, -7, 1.1);

createCrystal(-9, -16, 0.8);
createCrystal(9, -16, 0.8);

createCrystal(-4, -25, 0.7);
createCrystal(4, -25, 0.7);

// ============================================
// 13. الغبار والنجوم
// ============================================

const dustGeometry = new THREE.BufferGeometry();
const dustPositions = [];

for (let i = 0; i < 350; i++) {

  dustPositions.push(
    (Math.random() - 0.5) * 80,
    Math.random() * 18,
    (Math.random() - 0.5) * 80
  );

}

dustGeometry.setAttribute(
  'position',
  new THREE.Float32BufferAttribute(dustPositions, 3)
);

const dust = new THREE.Points(
  dustGeometry,
  new THREE.PointsMaterial({
    color: 0xffd9a0,
    size: 0.12,
    transparent: true,
    opacity: 0.55
  })
);

scene.add(dust);

// ============================================
// 14. بوابة الزمن القديمة
// ============================================

const portal = new THREE.Group();

portal.position.set(0, 3.5, -12);

const portalRing = new THREE.Mesh(
  new THREE.TorusGeometry(3, 0.3, 20, 100),
  new THREE.MeshStandardMaterial({
    color: 0x48e5ff,
    emissive: 0x00aaff,
    emissiveIntensity: 4,
    metalness: 0.5,
    roughness: 0.2
  })
);

portal.add(portalRing);

const innerRing = new THREE.Mesh(
  new THREE.TorusGeometry(2.5, 0.1, 16, 100),
  new THREE.MeshStandardMaterial({
    color: 0xb8ffff,
    emissive: 0x00ddff,
    emissiveIntensity: 5
  })
);

portal.add(innerRing);

const portalCore = new THREE.Mesh(
  new THREE.CircleGeometry(2.65, 64),
  new THREE.MeshBasicMaterial({
    color: 0x124b89,
    transparent: true,
    opacity: 0.78,
    side: THREE.DoubleSide
  })
);

portal.add(portalCore);

// جسيمات البوابة القديمة
const portalParticles = new THREE.Group();

for (let i = 0; i < 80; i++) {
  const angle = Math.random() * Math.PI * 2;
  const radius = 1.2 + Math.random() * 1.3;

  const particle = new THREE.Mesh(
    new THREE.SphereGeometry(0.035, 8, 8),
    new THREE.MeshBasicMaterial({
      color: 0x48e5ff
    })
  );

  particle.position.set(
    Math.cos(angle) * radius,
    Math.sin(angle) * radius,
    0.1
  );

  portalParticles.add(particle);
}

portal.add(portalParticles);

// ضوء البوابة

const portalLight = new THREE.PointLight(
  0x00bfff,
  5,
  22
);

portalLight.position.set(0, 0, 1);
portal.add(portalLight);

// جسيمات البوابة

const portalParticlesGeometry = new THREE.BufferGeometry();
const portalParticles = [];

for (let i = 0; i < 180; i++) {

  const angle = Math.random() * Math.PI * 2;
  const radius = 1.8 + Math.random() * 1.8;

  portalParticles.push(
    Math.cos(angle) * radius,
    Math.sin(angle) * radius,
    0.1
  );

}

portalParticlesGeometry.setAttribute(
  'position',
  new THREE.Float32BufferAttribute(portalParticles, 3)
);

const portalParticleSystem = new THREE.Points(
  portalParticlesGeometry,
  new THREE.PointsMaterial({
    color: 0x9df6ff,
    size: 0.09,
    transparent: true,
    opacity: 0.9
  })
);

portal.add(portalParticleSystem);

scene.add(portal);

// ============================================
// 15. شخصية البطل
// ============================================

const player = new THREE.Group();

const clothes = new THREE.MeshStandardMaterial({
  color: 0x263d59,
  roughness: 0.85
});

const leather = new THREE.MeshStandardMaterial({
  color: 0x69432b,
  roughness: 0.95
});

const skin = new THREE.MeshStandardMaterial({
  color: 0xc98e68,
  roughness: 0.9
});

const dark = new THREE.MeshStandardMaterial({
  color: 0x17202b,
  roughness: 1
});

// الجسم

const torso = new THREE.Mesh(
  new THREE.BoxGeometry(0.85, 1.15, 0.48),
  clothes
);

torso.position.y = 1.55;
player.add(torso);

// الرأس

const head = new THREE.Mesh(
  new THREE.SphereGeometry(0.34, 24, 24),
  skin
);

head.position.y = 2.42;
player.add(head);

// الشعر

const hair = new THREE.Mesh(
  new THREE.SphereGeometry(
    0.35,
    20,
    16,
    0,
    Math.PI * 2,
    0,
    Math.PI * 0.48
  ),
  dark
);

hair.position.y = 2.55;
player.add(hair);

// الرقبة

const neck = new THREE.Mesh(
  new THREE.CylinderGeometry(0.13, 0.15, 0.2, 12),
  skin
);

neck.position.y = 2.12;
player.add(neck);

// الحزام

const belt = new THREE.Mesh(
  new THREE.BoxGeometry(0.9, 0.13, 0.52),
  leather
);

belt.position.y = 1.05;
player.add(belt);

// الحقيبة

const backpack = new THREE.Mesh(
  new THREE.BoxGeometry(0.65, 0.8, 0.28),
  leather
);

backpack.position.set(0, 1.65, -0.34);
player.add(backpack);

// العباءة

const cape = new THREE.Mesh(
  new THREE.BoxGeometry(0.85, 1.25, 0.08),
  new THREE.MeshStandardMaterial({
    color: 0x8b1727,
    roughness: 0.95,
    side: THREE.DoubleSide
  })
);

cape.position.set(0, 1.45, -0.48);
cape.rotation.x = -0.12;

player.add(cape);

// الأطراف

const arms = [];
const legs = [];

for (let i = 0; i < 2; i++) {

  const side = i === 0 ? -1 : 1;

  const arm = new THREE.Group();

  arm.position.set(side * 0.53, 1.92, 0);

  const upperArm = new THREE.Mesh(
    new THREE.CylinderGeometry(0.13, 0.16, 0.65, 10),
    clothes
  );

  upperArm.position.y = -0.3;
  arm.add(upperArm);

  const hand = new THREE.Mesh(
    new THREE.SphereGeometry(0.13, 12, 12),
    skin
  );

  hand.position.y = -0.68;
  arm.add(hand);

  player.add(arm);
  arms.push(arm);

  const leg = new THREE.Group();

  leg.position.set(side * 0.23, 0.95, 0);

  const trousers = new THREE.Mesh(
    new THREE.BoxGeometry(0.34, 0.72, 0.38),
    dark
  );

  trousers.position.y = -0.3;
  leg.add(trousers);

  const boot = new THREE.Mesh(
    new THREE.BoxGeometry(0.38, 0.22, 0.55),
    leather
  );

  boot.position.set(0, -0.68, 0.07);
  leg.add(boot);

  player.add(leg);
  legs.push(leg);

}

player.position.set(0, 0, 5);

scene.add(player);

// ضوء حول البطل

const heroLight = new THREE.PointLight(
  0x48bfff,
  1.2,
  7
);

heroLight.position.set(0, 2.5, 0.5);

player.add(heroLight);

// ============================================
// 16. العالم المستقبلي
// ============================================

const futureWorld = new THREE.Group();

scene.add(futureWorld);

// أرض المستقبل

const futureGround = new THREE.Mesh(
  new THREE.PlaneGeometry(200, 200),
  new THREE.MeshStandardMaterial({
    color: 0x172437,
    roughness: 0.8,
    metalness: 0.2
  })
);

futureGround.rotation.x = -Math.PI / 2;
futureGround.position.set(120, 0, 0);
futureGround.receiveShadow = true;

futureWorld.add(futureGround);

// منصة مستقبلية

const futurePlatform = new THREE.Mesh(
  new THREE.CylinderGeometry(9, 10, 0.6, 16),
  new THREE.MeshStandardMaterial({
    color: 0x263b58,
    metalness: 0.7,
    roughness: 0.35
  })
);

futurePlatform.position.set(120, 0.25, 0);
futurePlatform.receiveShadow = true;

futureWorld.add(futurePlatform);

// خطوط المنصة

for (let i = 0; i < 8; i++) {

  const angle = (i / 8) * Math.PI * 2;

  const line = new THREE.Mesh(
    new THREE.BoxGeometry(0.15, 0.08, 8),
    new THREE.MeshBasicMaterial({
      color: 0x16cfff
    })
  );

  line.position.set(
    120 + Math.cos(angle) * 4,
    0.62,
    Math.sin(angle) * 4
  );

  line.rotation.y = -angle;

  futureWorld.add(line);

}

// ============================================
// 17. مباني المستقبل
// ============================================

function createFutureBuilding(x, z, width, depth, height) {

  const building = new THREE.Group();

  const material = new THREE.MeshStandardMaterial({
    color: 0x29394f,
    roughness: 0.65,
    metalness: 0.45
  });

  const body = new THREE.Mesh(
    new THREE.BoxGeometry(width, height, depth),
    material
  );

  body.position.y = height / 2;
  body.castShadow = true;
  body.receiveShadow = true;

  building.add(body);

  // شريط إضاءة

  const strip = new THREE.Mesh(
    new THREE.BoxGeometry(width + 0.08, 0.12, depth + 0.08),
    new THREE.MeshBasicMaterial({
      color: 0x00bfff
    })
  );

  strip.position.y = height * 0.7;

  building.add(strip);

  // شقوق وانهيارات بسيطة

  for (let i = 0; i < 3; i++) {

    const debris = new THREE.Mesh(
      new THREE.DodecahedronGeometry(
        0.5 + Math.random() * 0.6,
        0
      ),
      stoneMaterials[3]
    );

    debris.position.set(
      (Math.random() - 0.5) * width,
      0.3,
      (Math.random() - 0.5) * depth
    );

    building.add(debris);

  }

  building.position.set(x, 0, z);

  futureWorld.add(building);

}

createFutureBuilding(102, -12, 6, 6, 13);
createFutureBuilding(138, -12, 7, 7, 17);

createFutureBuilding(103, 13, 7, 6, 10);
createFutureBuilding(137, 13, 6, 7, 14);

createFutureBuilding(120, -25, 9, 7, 20);
createFutureBuilding(120, 27, 8, 8, 12);

// ============================================
// 18. أبراج المستقبل
// ============================================

function createFutureTower(x, z, height) {

  const tower = new THREE.Group();

  const body = new THREE.Mesh(
    new THREE.BoxGeometry(2, height, 2),
    new THREE.MeshStandardMaterial({
      color: 0x263b55,
      metalness: 0.65,
      roughness: 0.3
    })
  );

  body.position.y = height / 2;
  body.castShadow = true;

  tower.add(body);

  const lightStrip = new THREE.Mesh(
    new THREE.BoxGeometry(2.08, 0.16, 2.08),
    new THREE.MeshBasicMaterial({
      color: 0x00cfff
    })
  );

  lightStrip.position.y = height * 0.7;

  tower.add(lightStrip);

  tower.position.set(x, 0, z);

  futureWorld.add(tower);

}

createFutureTower(108, -10, 9);
createFutureTower(132, -10, 12);
createFutureTower(108, 10, 7);
createFutureTower(132, 10, 10);
createFutureTower(120, -22, 15);

// ============================================
// 19. بوابة العودة
// ============================================

const futurePortal = new THREE.Group();

futurePortal.position.set(120, 3.5, -12);

const futurePortalRing = new THREE.Mesh(
  new THREE.TorusGeometry(3, 0.3, 20, 100),
  new THREE.MeshStandardMaterial({
    color: 0x00eaff,
    emissive: 0x0088ff,
    emissiveIntensity: 4,
    metalness: 0.5
  })
);

futurePortal.add(futurePortalRing);

const futurePortalCore = new THREE.Mesh(
  new THREE.CircleGeometry(2.65, 64),
  new THREE.MeshBasicMaterial({
    color: 0x123b75,
    transparent: true,
    opacity: 0.8,
    side: THREE.DoubleSide
  })
);

futurePortal.add(futurePortalCore);

const futurePortalLight = new THREE.PointLight(
  0x008fff,
  5,
  22
);

futurePortalLight.position.set(0, 0, 1);

futurePortal.add(futurePortalLight);

futureWorld.add(futurePortal);

// ============================================
// 20. إضاءة المستقبل
// ============================================

const futureLight = new THREE.PointLight(
  0x168cff,
  3,
  35
);

futureLight.position.set(120, 8, 0);

futureWorld.add(futureLight);

// ============================================
// 21. الانتقال بين العصور
// ============================================

let currentEra = 'ancient';

let velocityY = 0;
let onGround = true;

function changeEra() {

  if (currentEra === 'ancient') {

    currentEra = 'future';

    player.position.set(120, 0, 5);

    document.getElementById('eraName').textContent =
      'عصر المستقبل';

    document.getElementById('mission').textContent =
      'استكشف العالم المستقبلي';

    scene.background.set(0x020b20);

    scene.fog = new THREE.FogExp2(
      0x06152c,
      0.006
    );

    ambientLight.intensity = 1.5;

    sunLight.intensity = 0.7;

  } else {

    currentEra = 'ancient';

    player.position.set(0, 0, 5);

    document.getElementById('eraName').textContent =
      'العصر القديم';

    document.getElementById('mission').textContent =
      'اكتشف أسرار المعبد';

    scene.background.set(0x18212b);

    scene.fog = new THREE.FogExp2(
      0x18212b,
      0.008
    );

    ambientLight.intensity = 1.5;

    sunLight.intensity = 2.2;

  }

  velocityY = 0;
  onGround = true;

  camera.position.set(
    player.position.x,
    player.position.y + 4.5,
    player.position.z + 7
  );

  camera.lookAt(
    player.position.x,
    player.position.y + 1.5,
    player.position.z - 2
  );

}

// ============================================
// 22. نظام التحكم
// ============================================

const keys = {};

let touchX = 0;
let touchY = 0;

let playing = false;

window.addEventListener('keydown', event => {

  keys[event.code] = true;

  if (event.code === 'Space') {
    event.preventDefault();
  }

});

window.addEventListener('keyup', event => {
  keys[event.code] = false;
});

// ============================================
// 23. عصا التحكم
// ============================================

const joystick = document.getElementById('joystick');
const joystickStick = document.getElementById('joystickStick');

let joystickPointer = null;

function moveJoystick(event) {

  if (!joystick || !joystickStick) return;

  const rect = joystick.getBoundingClientRect();

  const centerX = rect.width / 2;
  const centerY = rect.height / 2;

  let dx = event.clientX - rect.left - centerX;
  let dy = event.clientY - rect.top - centerY;

  const maxDistance = 36;

  const distance = Math.sqrt(dx * dx + dy * dy);

  if (distance > maxDistance) {

    dx = dx / distance * maxDistance;
    dy = dy / distance * maxDistance;

  }

  touchX = dx / maxDistance;
  touchY = dy / maxDistance;

  joystickStick.style.left = `${centerX + dx}px`;
  joystickStick.style.top = `${centerY + dy}px`;

}

function resetJoystick() {

  touchX = 0;
  touchY = 0;

  joystickPointer = null;

  if (joystickStick) {

    joystickStick.style.left = '50%';
    joystickStick.style.top = '50%';

  }

}

if (joystick && joystickStick) {

  joystick.addEventListener('pointerdown', event => {

    event.preventDefault();

    joystickPointer = event.pointerId;

    joystick.setPointerCapture(event.pointerId);

    moveJoystick(event);

  });

  joystick.addEventListener('pointermove', event => {

    if (event.pointerId !== joystickPointer) return;

    moveJoystick(event);

  });

  joystick.addEventListener('pointerup', resetJoystick);
  joystick.addEventListener('pointercancel', resetJoystick);

}

// ============================================
// 24. أزرار القفز والتفاعل
// ============================================

const jumpButton = document.getElementById('jumpButton');

const interactButton = document.getElementById('interactButton');

function setupTouchButton(button, key) {

  if (!button) return;

  button.addEventListener('pointerdown', event => {

    event.preventDefault();

    keys[key] = true;

  });

  button.addEventListener('pointerup', event => {

    event.preventDefault();

    keys[key] = false;

  });

  button.addEventListener('pointerleave', () => {
    keys[key] = false;
  });

  button.addEventListener('pointercancel', () => {
    keys[key] = false;
  });

}

setupTouchButton(jumpButton, 'Space');
setupTouchButton(interactButton, 'KeyE');

// ============================================
// 25. بدء المغامرة
// ============================================

window.startGame = function() {

  const startScreen = document.getElementById('startScreen');
  const gameUI = document.getElementById('gameUI');
  const controls = document.getElementById('controls');
  const mobileControls = document.getElementById('mobileControls');

  if (startScreen) startScreen.style.display = 'none';

  if (gameUI) gameUI.style.display = 'flex';

  if (controls) controls.style.display = 'none';

  if (mobileControls) mobileControls.style.display = 'block';

  playing = true;

};

// ============================================
// 26. حركة اللاعب والكاميرا
// ============================================

const clock = new THREE.Clock();

function updatePlayer(delta) {

  if (!playing) return;

  const speed = 7;

  const direction = new THREE.Vector3();

  direction.x += touchX;
  direction.z += touchY;

  if (keys['KeyW'] || keys['ArrowUp']) {
    direction.z -= 1;
  }

  if (keys['KeyS'] || keys['ArrowDown']) {
    direction.z += 1;
  }

  if (keys['KeyA'] || keys['ArrowLeft']) {
    direction.x -= 1;
  }

  if (keys['KeyD'] || keys['ArrowRight']) {
    direction.x += 1;
  }

  if (direction.length() > 0) {

    direction.normalize();

    player.position.addScaledVector(
      direction,
      speed * delta
    );

    player.rotation.y = Math.atan2(
      direction.x,
      direction.z
    );

    const walk = Math.sin(clock.elapsedTime * 10);

    const movement = walk * 0.55;

    torso.position.y = 1.55 + Math.abs(walk) * 0.06;
    head.position.y = 2.42 + Math.abs(walk) * 0.06;

    legs[0].rotation.x = movement;
    legs[1].rotation.x = -movement;

    arms[0].rotation.x = -movement;
    arms[1].rotation.x = movement;

  } else {

    torso.position.y = 1.55;
    head.position.y = 2.42;

    legs.forEach(leg => {
      leg.rotation.x = 0;
    });

    arms.forEach(arm => {
      arm.rotation.x = 0;
    });

  }

  // القفز

  if (keys['Space'] && onGround) {

    velocityY = 9;
    onGround = false;

  }

  if (!onGround) {

    torso.rotation.x = -0.12;

    arms[0].rotation.x = -0.8;
    arms[1].rotation.x = -0.8;

  } else {

    torso.rotation.x = 0;

  }

  velocityY -= 20 * delta;

  player.position.y += velocityY * delta;

  if (player.position.y <= 0) {

    player.position.y = 0;

    velocityY = 0;

    onGround = true;

    torso.rotation.x = 0;

    arms[0].rotation.x = 0;
    arms[1].rotation.x = 0;

  }

  // حدود العالم

  player.position.x = THREE.MathUtils.clamp(
    player.position.x,
    -45,
    165
  );

  player.position.z = THREE.MathUtils.clamp(
    player.position.z,
    -45,
    45
  );

  // حركة العباءة

  cape.rotation.x =
    -0.12 + Math.sin(clock.elapsedTime * 5) * 0.08;

  // ضوء البطل

  heroLight.intensity =
    1.2 + Math.sin(clock.elapsedTime * 2) * 0.3;

  // الكاميرا

  const cameraTarget = new THREE.Vector3(
    player.position.x,
    player.position.y + 4.5,
    player.position.z + 7
  );

  camera.position.lerp(
    cameraTarget,
    Math.min(1, 4 * delta)
  );

  camera.lookAt(
    player.position.x,
    player.position.y + 1.5,
    player.position.z - 2
  );

  // البوابة

  const activePortal =
    currentEra === 'ancient' ? portal : futurePortal;

  const distance = Math.hypot(
    player.position.x - activePortal.position.x,
    player.position.z - activePortal.position.z
  );

  const mission = document.getElementById('mission');

  if (distance < 5) {

    if (mission) {
      mission.textContent = 'اضغط E للانتقال عبر بوابة الزمن';
    }

    if (keys['KeyE']) {

      keys['KeyE'] = false;

      changeEra();

    }

  } else {

    if (mission) {

      mission.textContent =
        currentEra === 'ancient'
          ? 'اكتشف البوابة الزمنية'
          : 'ابحث عن بوابة العودة';

    }

  }

}

// ============================================
// 27. المؤثرات المتحركة
// ============================================

function updateEffects(delta) {

  const time = clock.elapsedTime;

  // المشاعل

  torches.forEach(torch => {

    const t = time + torch.offset;

    torch.flame.scale.y =
      0.9 + Math.sin(t * 8) * 0.15;

    torch.flame.rotation.y += delta * 1.5;

    torch.innerFlame.scale.setScalar(
      0.9 + Math.sin(t * 10) * 0.15
    );

    torch.fireLight.intensity =
      2.2 + Math.sin(t * 12) * 0.5;

  });

  // البلورات

  crystals.forEach(item => {

    const t = time + item.offset;

    item.crystal.position.y =
      item.baseY + Math.sin(t * 2) * 0.2;

    item.crystal.rotation.y += delta;

    item.light.intensity =
      1.3 + Math.sin(t * 3) * 0.4;

  });

  // البوابة القديمة

  portalRing.rotation.z += delta * 0.5;

  innerRing.rotation.z -= delta * 0.8;

  portalCore.rotation.z += delta * 0.15;

  portalParticles.rotation.z += delta * 0.3;
}

  portalLight.intensity =
    4.5 + Math.sin(time * 3) * 1.2;

  // بوابة المستقبل

  futurePortalRing.rotation.z += delta * 0.6;

  futurePortalCore.rotation.z -= delta * 0.2;

  futurePortalLight.intensity =
    4.5 + Math.sin(time * 2.5) * 1.1;

  // الغبار

  dust.rotation.y += delta * 0.015;

}

// ============================================
// 28. تشغيل اللعبة
// ============================================

function animate() {

  requestAnimationFrame(animate);

  const delta = Math.min(clock.getDelta(), 0.05);

  updateEffects(delta);

  updatePlayer(delta);

  renderer.render(scene, camera);

}

animate();

// ============================================
// 29. تغيير حجم الشاشة
// ============================================

window.addEventListener('resize', () => {

  camera.aspect = window.innerWidth / window.innerHeight;

  camera.updateProjectionMatrix();

  renderer.setSize(
    window.innerWidth,
    window.innerHeight
  );

  renderer.setPixelRatio(
    Math.min(window.devicePixelRatio, 1.5)
  );

});

console.log('TIME GATE - Cinematic World Loaded');
