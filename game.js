
import * as THREE from 'three';
alert('تم تحميل ملف game.js');
// =================================
// إعداد عالم اللعبة
// =================================

const container = document.getElementById('gameContainer');

window.onerror = function(message, source, lineno, colno) {
  alert(
    'خطأ في اللعبة:\n' +
    message +
    '\nالسطر: ' + lineno
  );
};

window.onunhandledrejection = function(event) {
  alert('خطأ في تحميل اللعبة:\n' + event.reason);
};

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x081322);
scene.fog = new THREE.Fog(0x081322, 15, 100);

const camera = new THREE.PerspectiveCamera(
  70,
  window.innerWidth / window.innerHeight,
  0.1,
  500
);

const renderer = new THREE.WebGLRenderer({
  antialias: true
});

renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.shadowMap.enabled = true;

container.appendChild(renderer.domElement);

// =================================
// الإضاءة
// =================================

const ambientLight = new THREE.HemisphereLight(
  0x9bcfff,
  0x252015,
  2
);

scene.add(ambientLight);

const moonLight = new THREE.DirectionalLight(
  0xffffff,
  2
);

moonLight.position.set(10, 20, 10);
moonLight.castShadow = true;
scene.add(moonLight);

// =================================
// الأرض
// =================================

const ground = new THREE.Mesh(
  new THREE.PlaneGeometry(200, 200),
  new THREE.MeshStandardMaterial({
    color: 0x343b39,
    roughness: 1
  })
);

ground.rotation.x = -Math.PI / 2;
ground.receiveShadow = true;
scene.add(ground);


// ============================================
// عالم المعبد القديم - التفاصيل الكاملة
// ============================================

// مواد الأحجار

const stoneMaterials = [
  new THREE.MeshStandardMaterial({
    color: 0x68675e,
    roughness: 1
  }),
  new THREE.MeshStandardMaterial({
    color: 0x858174,
    roughness: 1
  }),
  new THREE.MeshStandardMaterial({
    color: 0x494b49,
    roughness: 1
  })
];

// إنشاء حجر أرضي

function createFloorStone(x, z, width, depth) {

  const material = stoneMaterials[
    Math.floor(Math.random() * stoneMaterials.length)
  ];

  const stone = new THREE.Mesh(
    new THREE.BoxGeometry(width, 0.18, depth),
    material
  );

  stone.position.set(x, 0.05, z);
  stone.rotation.y = Math.random() * 0.08;
  stone.receiveShadow = true;

  scene.add(stone);
}

// ممر حجري أمام البطل

for (let z = 12; z >= -23; z -= 2.2) {

  for (let x = -3; x <= 3; x += 2) {

    createFloorStone(
      x,
      z,
      1.9,
      2
    );

  }

}

// إنشاء أنقاض حجرية

function createRubble(x, z, scale = 1) {

  const geometry = new THREE.DodecahedronGeometry(
    0.7 * scale,
    0
  );

  const material = stoneMaterials[
    Math.floor(Math.random() * stoneMaterials.length)
  ];

  const rock = new THREE.Mesh(geometry, material);

  rock.position.set(
    x,
    0.35 * scale,
    z
  );

  rock.rotation.set(
    Math.random(),
    Math.random() * Math.PI,
    Math.random()
  );

  rock.scale.set(
    1 + Math.random() * 0.5,
    0.6 + Math.random() * 0.4,
    0.8 + Math.random() * 0.5
  );

  rock.castShadow = true;
  rock.receiveShadow = true;

  scene.add(rock);
}

// توزيع الأنقاض على جانبي الممر

for (let i = 0; i < 45; i++) {

  const side = Math.random() < 0.5 ? -1 : 1;

  const x = side * (4 + Math.random() * 11);
  const z = -22 + Math.random() * 40;

  createRubble(
    x,
    z,
    0.5 + Math.random() * 1.2
  );

}

// إنشاء عمود مكسور

function createBrokenColumn(x, z, height, tilt) {

  const column = new THREE.Group();

  const material = stoneMaterials[1];

  const base = new THREE.Mesh(
    new THREE.CylinderGeometry(
      0.8,
      0.95,
      height,
      8
    ),
    material
  );

  base.position.y = height / 2;
  column.add(base);

  const brokenTop = new THREE.Mesh(
    new THREE.CylinderGeometry(
      0.7,
      0.8,
      0.35,
      7
    ),
    stoneMaterials[2]
  );

  brokenTop.position.y = height;
  brokenTop.rotation.z = 0.15;
  column.add(brokenTop);

  column.position.set(x, 0, z);
  column.rotation.z = tilt;

  column.traverse(object => {

    if (object.isMesh) {
      object.castShadow = true;
      object.receiveShadow = true;
    }

  });

  scene.add(column);
}

// الأعمدة المكسورة

createBrokenColumn(-11, -5, 3, 0.15);
createBrokenColumn(11, -5, 2.5, -0.2);
createBrokenColumn(-12, 5, 2, 0.3);
createBrokenColumn(12, 6, 3.5, -0.12);
createBrokenColumn(-10, -18, 2.5, 0.25);
createBrokenColumn(10, -18, 3, -0.18);

// أعمدة ساقطة على الأرض

function createFallenColumn(x, z, length, rotation) {

  const fallen = new THREE.Mesh(
    new THREE.CylinderGeometry(
      0.55,
      0.65,
      length,
      8
    ),
    stoneMaterials[0]
  );

  fallen.position.set(x, 0.55, z);
  fallen.rotation.z = Math.PI / 2;
  fallen.rotation.y = rotation;

  fallen.castShadow = true;
  fallen.receiveShadow = true;

  scene.add(fallen);
}

createFallenColumn(-13, -12, 5, 0.4);
createFallenColumn(13, 10, 4, -0.3);

// ============================================
// المشاعل القديمة
// ============================================

const torches = [];

function createTorch(x, z) {

  const torch = new THREE.Group();

  // قاعدة المشعل

  const base = new THREE.Mesh(
    new THREE.CylinderGeometry(0.22, 0.35, 0.5, 8),
    new THREE.MeshStandardMaterial({
      color: 0x51402d,
      roughness: 0.9
    })
  );

  base.position.y = 0.25;
  torch.add(base);

  // حامل المشعل

  const handle = new THREE.Mesh(
    new THREE.CylinderGeometry(0.09, 0.13, 1.7, 8),
    new THREE.MeshStandardMaterial({
      color: 0x51301e,
      roughness: 0.9
    })
  );

  handle.position.y = 1.25;
  torch.add(handle);

  // النار

  const flame = new THREE.Mesh(
    new THREE.ConeGeometry(0.32, 0.9, 8),
    new THREE.MeshBasicMaterial({
      color: 0xff8a18
    })
  );

  flame.position.y = 2.5;
  torch.add(flame);

  // قلب النار

  const innerFlame = new THREE.Mesh(
    new THREE.SphereGeometry(0.18, 12, 12),
    new THREE.MeshBasicMaterial({
      color: 0xffe89a
    })
  );

  innerFlame.position.y = 2.35;
  torch.add(innerFlame);

  // ضوء المشعل

  const fireLight = new THREE.PointLight(
    0xff8a32,
    2.5,
    13
  );

  fireLight.position.y = 2.5;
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

// توزيع المشاعل

createTorch(-6, 0);
createTorch(6, 0);
createTorch(-7, -12);
createTorch(7, -12);
createTorch(-6, -21);
createTorch(6, -21);

// ============================================
// البلورات الزرقاء الغامضة
// ============================================

const crystals = [];

function createCrystal(x, z, scale = 1) {

  const crystal = new THREE.Mesh(
    new THREE.OctahedronGeometry(0.8 * scale, 0),
    new THREE.MeshStandardMaterial({
      color: 0x25cfff,
      emissive: 0x0077ff,
      emissiveIntensity: 2.5,
      metalness: 0.4,
      roughness: 0.2
    })
  );

  crystal.position.set(x, 1.1 * scale, z);
  crystal.rotation.z = Math.random();

  crystal.castShadow = true;

  scene.add(crystal);

  const light = new THREE.PointLight(
    0x16baff,
    1.8,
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
// تحسين أجواء المعبد
// ============================================

scene.fog = new THREE.FogExp2(
  0x081322,
  0.009
);

console.log('Temple world loaded successfully');

// =================================
// النجوم
// =================================

const starGeometry = new THREE.BufferGeometry();
const starPositions = [];

for (let i = 0; i < 700; i++) {
  starPositions.push(
    (Math.random() - 0.5) * 200,
    Math.random() * 70 + 10,
    (Math.random() - 0.5) * 200
  );
}

starGeometry.setAttribute(
  'position',
  new THREE.Float32BufferAttribute(starPositions, 3)
);

const stars = new THREE.Points(
  starGeometry,
  new THREE.PointsMaterial({
    color: 0xffffff,
    size: 0.35
  })
);

scene.add(stars);

// =================================
// أطلال المعبد
// =================================

function createPillar(x, z, height = 5) {

  const pillar = new THREE.Mesh(
    new THREE.BoxGeometry(1.5, height, 1.5),
    new THREE.MeshStandardMaterial({
      color: 0x77766b,
      roughness: 0.9
    })
  );

  pillar.position.set(x, height / 2, z);
  pillar.castShadow = true;
  pillar.receiveShadow = true;

  scene.add(pillar);
}

createPillar(-8, -8, 7);
createPillar(8, -8, 7);
createPillar(-8, 8, 5);
createPillar(8, 8, 6);
createPillar(-14, -2, 4);
createPillar(14, -2, 4);

// =================================
// البوابة الزمنية
// =================================

const portal = new THREE.Group();

portal.position.set(0, 3.5, -12);

const portalRing = new THREE.Mesh(
  new THREE.TorusGeometry(3, 0.25, 20, 100),
  new THREE.MeshStandardMaterial({
    color: 0x36dfff,
    emissive: 0x00aaff,
    emissiveIntensity: 3
  })
);

portal.add(portalRing);

const innerRing = new THREE.Mesh(
  new THREE.TorusGeometry(2.5, 0.08, 16, 100),
  new THREE.MeshStandardMaterial({
    color: 0x9cfaff,
    emissive: 0x00ddff,
    emissiveIntensity: 4
  })
);

portal.add(innerRing);

const portalCore = new THREE.Mesh(
  new THREE.CircleGeometry(2.7, 64),
  new THREE.MeshBasicMaterial({
    color: 0x124b89,
    transparent: true,
    opacity: 0.65,
    side: THREE.DoubleSide
  })
);

portal.add(portalCore);
scene.add(portal);

// =================================
// شخصية البطل
// =================================

const player = new THREE.Group();

const clothes = new THREE.MeshStandardMaterial({
  color: 0x263d59,
  roughness: 0.8
});

const leather = new THREE.MeshStandardMaterial({
  color: 0x69432b,
  roughness: 0.9
});

const skin = new THREE.MeshStandardMaterial({
  color: 0xc98e68
});

const dark = new THREE.MeshStandardMaterial({
  color: 0x17202b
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
  new THREE.SphereGeometry(0.34, 32, 32),
  skin
);

head.position.y = 2.42;
player.add(head);

// الشعر

const hair = new THREE.Mesh(
  new THREE.SphereGeometry(
    0.35,
    24,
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
  new THREE.CylinderGeometry(0.13, 0.15, 0.2, 16),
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

const capeMaterial = new THREE.MeshStandardMaterial({
  color: 0x8b1727,
  roughness: 0.9,
  side: THREE.DoubleSide
});

const cape = new THREE.Mesh(
  new THREE.BoxGeometry(0.85, 1.25, 0.08),
  capeMaterial
);

cape.position.set(0, 1.45, -0.48);
cape.rotation.x = -0.12;
player.add(cape);

// الذراعان والساقان

const arms = [];
const legs = [];

for (let i = 0; i < 2; i++) {

  const side = i === 0 ? -1 : 1;

  // الذراع

  const arm = new THREE.Group();

  arm.position.set(side * 0.53, 1.92, 0);

  const upperArm = new THREE.Mesh(
    new THREE.CylinderGeometry(0.13, 0.16, 0.65, 12),
    clothes
  );

  upperArm.position.y = -0.3;
  arm.add(upperArm);

  const hand = new THREE.Mesh(
    new THREE.SphereGeometry(0.13, 16, 16),
    skin
  );

  hand.position.y = -0.68;
  arm.add(hand);

  player.add(arm);
  arms.push(arm);

  // الساق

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


// ============================================
// العالم الثاني: عصر المستقبل
// ============================================

const futureWorld = new THREE.Group();
scene.add(futureWorld);

// أرضية العالم المستقبلي

const futureGround = new THREE.Mesh(
  new THREE.PlaneGeometry(200, 200),
  new THREE.MeshStandardMaterial({
    color: 0x101d35,
    roughness: 0.35,
    metalness: 0.65
  })
);

futureGround.rotation.x = -Math.PI / 2;
futureGround.position.set(120, 0, 0);
futureGround.receiveShadow = true;
futureWorld.add(futureGround);

// منصة مركزية

const futurePlatform = new THREE.Mesh(
  new THREE.CylinderGeometry(9, 10, 0.6, 12),
  new THREE.MeshStandardMaterial({
    color: 0x263b58,
    metalness: 0.8,
    roughness: 0.3
  })
);

futurePlatform.position.set(120, 0.25, 0);
futurePlatform.receiveShadow = true;
futureWorld.add(futurePlatform);

// خطوط ضوئية على المنصة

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

// أبراج المستقبل

function createFutureTower(x, z, height) {

  const tower = new THREE.Group();

  const body = new THREE.Mesh(
    new THREE.BoxGeometry(2, height, 2),
    new THREE.MeshStandardMaterial({
      color: 0x263b55,
      metalness: 0.8,
      roughness: 0.25
    })
  );

  body.position.y = height / 2;
  tower.add(body);

  const lightStrip = new THREE.Mesh(
    new THREE.BoxGeometry(2.08, 0.16, 2.08),
    new THREE.MeshBasicMaterial({
      color: 0x00cfff
    })
  );

  lightStrip.position.y = height * 0.7;
  tower.add(lightStrip);

  const towerLight = new THREE.PointLight(
    0x00aaff,
    2,
    12
  );

  towerLight.position.y = height * 0.7;
  tower.add(towerLight);

  tower.position.set(x, 0, z);
  futureWorld.add(tower);
}

createFutureTower(108, -10, 9);
createFutureTower(132, -10, 12);
createFutureTower(108, 10, 7);
createFutureTower(132, 10, 10);
createFutureTower(120, -22, 15);

// أعمدة تقنية مضيئة

for (let i = 0; i < 12; i++) {

  const angle = (i / 12) * Math.PI * 2;

  const x = 120 + Math.cos(angle) * 16;
  const z = Math.sin(angle) * 16;

  const pillar = new THREE.Mesh(
    new THREE.CylinderGeometry(0.3, 0.5, 5, 8),
    new THREE.MeshStandardMaterial({
      color: 0x29496a,
      emissive: 0x0066bb,
      emissiveIntensity: 1.5,
      metalness: 0.7
    })
  );

  pillar.position.set(x, 2.5, z);
  futureWorld.add(pillar);

  const light = new THREE.PointLight(
    0x168cff,
    1.2,
    8
  );

  light.position.set(x, 3, z);
  futureWorld.add(light);
}

// بوابة العودة من المستقبل

const futurePortal = new THREE.Group();

futurePortal.position.set(120, 3.5, -12);

const futurePortalRing = new THREE.Mesh(
  new THREE.TorusGeometry(3, 0.25, 20, 100),
  new THREE.MeshStandardMaterial({
    color: 0x00eaff,
    emissive: 0x0088ff,
    emissiveIntensity: 4,
    metalness: 0.5
  })
);

futurePortal.add(futurePortalRing);

const futurePortalCore = new THREE.Mesh(
  new THREE.CircleGeometry(2.7, 64),
  new THREE.MeshBasicMaterial({
    color: 0x123b75,
    transparent: true,
    opacity: 0.8,
    side: THREE.DoubleSide
  })
);

futurePortal.add(futurePortalCore);

futureWorld.add(futurePortal);

// إضاءة العالم المستقبلي

const futureLight = new THREE.PointLight(
  0x168cff,
  4,
  35
);

futureLight.position.set(120, 8, 0);
futureWorld.add(futureLight);

console.log('Future world created');

// =================================
// هالة الضوء حول البطل
// =================================

const heroLight = new THREE.PointLight(
  0x48bfff,
  1.5,
  7
);

heroLight.position.set(0, 2.5, 0.5);
player.add(heroLight);


/* =================================
   الانتقال بين العصور
================================= */

let currentEra = 'ancient';

function changeEra() {

  if (currentEra === 'ancient') {

    currentEra = 'future';

    player.position.set(120, 0, 5);

    document.getElementById('eraName').textContent =
      'عصر المستقبل';

    document.getElementById('mission').textContent =
      'استكشف العالم المستقبلي';

    scene.background.set(0x020b20);

    scene.fog = new THREE.FogExp2(0x06152c, 0.006);

    ambientLight.intensity = 1.5;

  } else {

    currentEra = 'ancient';

    player.position.set(0, 0, 5);

    document.getElementById('eraName').textContent =
      'العصر القديم';

    document.getElementById('mission').textContent =
      'اكتشف أسرار المعبد';

    scene.background.set(0x081322);

    scene.fog = new THREE.FogExp2(0x081322, 0.009);

    ambientLight.intensity = 2;

  }

  // إعادة ضبط حركة اللاعب

  velocityY = 0;
  onGround = true;

  // نقل الكاميرا مباشرة إلى العالم الجديد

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

// =================================
// التحكم
// =================================

const keys = {};

let touchX = 0;
let touchY = 0;

let playing = false;
let velocityY = 0;
let onGround = true;
let portalActivated = false;

window.addEventListener('keydown', (event) => {

  keys[event.code] = true;

  if (event.code === 'Space') {
    event.preventDefault();
  }

});

window.addEventListener('keyup', (event) => {
  keys[event.code] = false;
});

// =================================
// عصا التحكم باللمس
// =================================

const joystick = document.getElementById('joystick');
const joystickStick = document.getElementById('joystickStick');

let joystickPointer = null;

function moveJoystick(event) {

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

  joystickStick.style.left = '50%';
  joystickStick.style.top = '50%';
}

joystick.addEventListener('pointerdown', (event) => {

  event.preventDefault();

  joystickPointer = event.pointerId;

  joystick.setPointerCapture(event.pointerId);

  moveJoystick(event);

});

joystick.addEventListener('pointermove', (event) => {

  if (event.pointerId !== joystickPointer) return;

  moveJoystick(event);

});

joystick.addEventListener('pointerup', resetJoystick);
joystick.addEventListener('pointercancel', resetJoystick);

// =================================
// تفعيل أزرار القفز والتفاعل
// =================================

const jumpButton = document.getElementById('jumpButton');
const interactButton = document.getElementById('interactButton');


function setupTouchButton(button, key) {

  if (!button) {
    console.error('زر غير موجود:', key);
    return;
  }

  button.addEventListener('pointerdown', (event) => {
    event.preventDefault();
    keys[key] = true;
  });

  button.addEventListener('pointerup', (event) => {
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


// =================================
// زر بدء المغامرة
// =================================

const startButton = document.getElementById('startButton');

startButton.addEventListener('click', function () {

  alert('تم تشغيل كود اللعبة');

  document.getElementById('startScreen').style.display = 'none';
  document.getElementById('gameUI').style.display = 'flex';
  document.getElementById('controls').style.display = 'none';
  document.getElementById('mobileControls').style.display = 'block';

  playing = true;

});

  document.getElementById('startScreen').style.display = 'none';

  document.getElementById('gameUI').style.display = 'flex';

  document.getElementById('controls').style.display = 'none';

  document.getElementById('mobileControls').style.display = 'block';

  playing = true;

};

// =================================
// حركة اللاعب والكاميرا
// =================================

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

  // المشي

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

    // حركة الأطراف والجسم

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

  // الهبوط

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

  // نبض ضوء البطل

  heroLight.intensity =
    1.2 + Math.sin(clock.elapsedTime * 2) * 0.35;

  // الكاميرا تتبع اللاعب

  
const cameraTarget = new THREE.Vector3(
  player.position.x,
  player.position.y + 4.5,
  player.position.z + 7
);

camera.position.lerp(cameraTarget, 4 * delta);

camera.lookAt(
  player.position.x,
  player.position.y + 1.5,
  player.position.z - 2
);



  // التفاعل مع البوابة الزمنية

  const activePortal =
    currentEra === 'ancient' ? portal : futurePortal;

  const distance = Math.hypot(
    player.position.x - activePortal.position.x,
    player.position.z - activePortal.position.z
  );

  const mission = document.getElementById('mission');

  if (distance < 5) {

    mission.textContent =
      'اضغط E للانتقال عبر بوابة الزمن';

    if (keys['KeyE']) {

      keys['KeyE'] = false;

      changeEra();

    }

  } else {

    mission.textContent =
      currentEra === 'ancient'
        ? 'اكتشف البوابة الزمنية'
        : 'ابحث عن بوابة العودة';

  }
}

// =================================
// تشغيل اللعبة
// =================================

function animate() {

  requestAnimationFrame(animate);

  const delta = Math.min(clock.getDelta(), 0.05);

  // حركة ألسنة النار

torches.forEach(torch => {

  const t = clock.elapsedTime + torch.offset;

  torch.flame.scale.y = 0.9 + Math.sin(t * 8) * 0.15;
  torch.flame.rotation.y += delta * 1.5;

  torch.innerFlame.scale.setScalar(
    0.9 + Math.sin(t * 10) * 0.15
  );

  torch.fireLight.intensity =
    2.2 + Math.sin(t * 12) * 0.6;

});

// حركة البلورات

crystals.forEach(item => {

  const t = clock.elapsedTime + item.offset;

  item.crystal.position.y =
    item.baseY + Math.sin(t * 2) * 0.2;

  item.crystal.rotation.y += delta;

  item.light.intensity =
    1.5 + Math.sin(t * 3) * 0.5;

});
  
  // دوران البوابة

  portalRing.rotation.z += delta * 0.5;
  innerRing.rotation.z -= delta * 0.8;

  portalCore.rotation.z += delta * 0.15;

  futurePortalRing.rotation.z += delta * 0.6;
futurePortalCore.rotation.z -= delta * 0.2;
  // تحديث اللاعب

  updatePlayer(delta);

  renderer.render(scene, camera);

}

animate();

// =================================
// تغيير حجم الشاشة
// =================================

window.addEventListener('resize', () => {

  camera.aspect = window.innerWidth / window.innerHeight;

  camera.updateProjectionMatrix();

  renderer.setSize(
    window.innerWidth,
    window.innerHeight
  );

});
