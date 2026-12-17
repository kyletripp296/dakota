import * as THREE from "../node_modules/three/build/three.module.js";

const canvas = document.querySelector("#companion");
const photoInput = document.querySelector("#photo-input");
const stage = document.querySelector("#stage");

const renderer = new THREE.WebGLRenderer({
  canvas,
  alpha: true,
  antialias: true,
});
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.outputColorSpace = THREE.SRGBColorSpace;

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(34, 320 / 240, 0.1, 100);
camera.position.set(0, 1.7, 7);

scene.add(new THREE.HemisphereLight(0xddeeff, 0x553322, 2));
const keyLight = new THREE.DirectionalLight(0xfff1d6, 3);
keyLight.position.set(-3, 5, 4);
scene.add(keyLight);

const dog = new THREE.Group();
scene.add(dog);

const palette = {
  coat: 0xb77745,
  patch: 0x40291f,
  nose: 0x171114,
  eye: 0x0b0a0a,
};

function material(color, roughness = 0.78) {
  return new THREE.MeshStandardMaterial({ color, roughness });
}

const coatMaterial = () => material(palette.coat);
const patchMaterial = () => material(palette.patch);

const body = new THREE.Mesh(
  new THREE.CapsuleGeometry(0.9, 1.4, 8, 16),
  coatMaterial(),
);
body.rotation.z = Math.PI / 2;
body.position.set(0, 1.15, 0);
body.scale.set(1, 0.78, 0.78);
dog.add(body);

const chest = new THREE.Mesh(
  new THREE.SphereGeometry(0.72, 20, 16),
  patchMaterial(),
);
chest.position.set(-0.9, 1.28, 0.42);
chest.scale.set(0.75, 1.1, 0.25);
dog.add(chest);

const head = new THREE.Mesh(
  new THREE.SphereGeometry(0.78, 24, 18),
  coatMaterial(),
);
head.position.set(-1.05, 2.05, 0);
head.scale.set(0.95, 1.05, 0.92);
dog.add(head);

const muzzle = new THREE.Mesh(
  new THREE.SphereGeometry(0.48, 20, 16),
  patchMaterial(),
);
muzzle.position.set(-1.48, 1.83, 0);
muzzle.scale.set(1.05, 0.62, 0.95);
dog.add(muzzle);

const nose = new THREE.Mesh(
  new THREE.SphereGeometry(0.17, 16, 12),
  material(palette.nose),
);
nose.position.set(-1.91, 1.92, 0);
nose.scale.set(0.7, 0.55, 0.72);
dog.add(nose);

for (const side of [-1, 1]) {
  const ear = new THREE.Mesh(
    new THREE.CapsuleGeometry(0.25, 0.8, 6, 10),
    patchMaterial(),
  );
  ear.position.set(-0.95, 2.45, side * 0.58);
  ear.rotation.x = side * 0.25;
  ear.rotation.z = -0.12;
  ear.scale.set(0.9, 1.18, 0.55);
  dog.add(ear);

  const eye = new THREE.Mesh(
    new THREE.SphereGeometry(0.09, 12, 10),
    material(palette.eye),
  );
  eye.position.set(-1.42, 2.18, side * 0.43);
  dog.add(eye);

  const leg = new THREE.Mesh(
    new THREE.CapsuleGeometry(0.18, 0.75, 5, 10),
    coatMaterial(),
  );
  leg.position.set(0.52 - side * 0.02, 0.4, side * 0.48);
  leg.name = side > 0 ? "front-right" : "front-left";
  dog.add(leg);

  const backLeg = leg.clone();
  backLeg.position.set(0.78, 0.42, side * 0.48);
  backLeg.name = side > 0 ? "back-right" : "back-left";
  dog.add(backLeg);
}

const tail = new THREE.Mesh(
  new THREE.CapsuleGeometry(0.12, 1.05, 6, 10),
  patchMaterial(),
);
tail.position.set(1.55, 1.42, 0);
tail.rotation.z = 1.05;
tail.rotation.x = 0.18;
dog.add(tail);

dog.rotation.y = -0.14;
dog.position.y = -0.32;

function refreshMaterials() {
  dog.traverse((object) => {
    if (!object.isMesh) return;
    if (object === nose) object.material = material(palette.nose);
  });

  body.material = coatMaterial();
  head.material = coatMaterial();
  chest.material = patchMaterial();
  muzzle.material = patchMaterial();
  tail.material = patchMaterial();
  dog.children.forEach((child) => {
    if (child.geometry?.type === "CapsuleGeometry" && child !== tail) {
      if (child.position.y > 1.8) child.material = patchMaterial();
      else child.material = coatMaterial();
    }
  });
}

function estimatePalette(file) {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const image = new Image();
    image.onload = () => {
      const sample = document.createElement("canvas");
      sample.width = 48;
      sample.height = 48;
      const context = sample.getContext("2d", { willReadFrequently: true });
      context.drawImage(image, 0, 0, 48, 48);
      const pixels = context.getImageData(0, 0, 48, 48).data;
      let red = 0;
      let green = 0;
      let blue = 0;
      let count = 0;

      for (let index = 0; index < pixels.length; index += 16) {
        if (pixels[index + 3] < 128) continue;
        red += pixels[index];
        green += pixels[index + 1];
        blue += pixels[index + 2];
        count += 1;
      }

      if (count > 0) {
        red = Math.round(red / count);
        green = Math.round(green / count);
        blue = Math.round(blue / count);
      }

      URL.revokeObjectURL(url);
      resolve((red << 16) | (green << 8) | blue);
    };
    image.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error("Could not read the selected photo."));
    };
    image.src = url;
  });
}

photoInput.addEventListener("change", async () => {
  const [file] = photoInput.files;
  if (!file) return;
  try {
    palette.coat = await estimatePalette(file);
    const patchColor = new THREE.Color(palette.coat).multiplyScalar(0.52);
    palette.patch = patchColor.getHex();
    refreshMaterials();
  } finally {
    photoInput.value = "";
  }
});

window.dakota.onOpenPhotoPicker(() => photoInput.click());

stage.addEventListener("mouseenter", () => {
  window.dakota.setClickThrough(false);
});
stage.addEventListener("mouseleave", () => {
  window.dakota.setClickThrough(true);
});

const clock = new THREE.Clock();
let walkPhase = 0;

function animate() {
  requestAnimationFrame(animate);
  const elapsed = clock.getElapsedTime();
  walkPhase += 0.018;

  dog.position.x = Math.sin(walkPhase * 0.8) * 0.16;
  dog.position.y = -0.32 + Math.abs(Math.sin(walkPhase * 2)) * 0.035;
  dog.rotation.y = -0.14 + Math.sin(walkPhase * 0.5) * 0.08;

  tail.rotation.z = 1.05 + Math.sin(elapsed * 3.2) * 0.18;
  tail.rotation.x = 0.18 + Math.sin(elapsed * 2.1) * 0.08;

  dog.children.forEach((child) => {
    if (!child.name.includes("leg")) return;
    const direction = child.name.includes("left") ? 1 : -1;
    child.rotation.z = Math.sin(elapsed * 2.4) * 0.12 * direction;
  });

  renderer.render(scene, camera);
}

animate();
