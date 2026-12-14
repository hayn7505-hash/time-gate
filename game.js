
import * as THREE from 'three';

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

document.getElementById('startButton').addEventListener('click', () => {

  document.getElementById('startScreen').style.display = 'none';

  document.getElementById('gameUI').style.display = 'flex';

  document.getElementById('controls').style.display = 'flex';

  playing = true;

});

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
    45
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
    player.position.y + 4,
    player.position.z + 9
  );

  camera.position.lerp(cameraTarget, 5 * delta);

  camera.lookAt(
    player.position.x,
    player.position.y + 1.2,
    player.position.z
  );

  // التفاعل مع البوابة

  const distance = player.position.distanceTo(
    portal.position
  );

  const mission = document.getElementById('mission');

  if (distance < 5 && !portalActivated) {

    mission.textContent = 'اضغط E للتفاعل مع البوابة';

    if (keys['KeyE']) {

      portalActivated = true;

      document.getElementById('eraName').textContent =
        'تم اكتشاف البوابة الزمنية';

      mission.textContent =
        'لقد بدأت رحلتك عبر الزمن!';

      portalRing.material.emissiveIntensity = 8;

    }

  } else if (!portalActivated) {

    mission.textContent = 'اكتشف البوابة الزمنية';

  }

}

// =================================
// تشغيل اللعبة
// =================================

function animate() {

  requestAnimationFrame(animate);

  const delta = Math.min(clock.getDelta(), 0.05);

  // دوران البوابة

  portalRing.rotation.z += delta * 0.5;
  innerRing.rotation.z -= delta * 0.8;

  portalCore.rotation.z += delta * 0.15;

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
