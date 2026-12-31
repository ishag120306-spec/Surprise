import { useEffect, useRef } from 'react';
import * as THREE from 'three';

// Creates a soft glowing radial particle sprite texture in-memory (no external images needed)
function createGlowTexture(inner = 'rgba(255,255,255,1)', mid = 'rgba(255,230,190,0.45)') {
  const size = 64;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  const grad = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  grad.addColorStop(0, inner);
  grad.addColorStop(0.28, mid);
  grad.addColorStop(0.65, 'rgba(255,210,160,0.08)');
  grad.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);
  const texture = new THREE.CanvasTexture(canvas);
  texture.needsUpdate = true;
  return texture;
}

// Samples 3D points forming a volumetric beating heart
function generateHeartPoints(count) {
  const positions = new Float32Array(count * 3);
  const colors = new Float32Array(count * 3);
  const cGold = new THREE.Color('#f4c97a');
  const cRose = new THREE.Color('#ff6b8b');
  const cBlush = new THREE.Color('#ffafc5');
  const temp = new THREE.Color();

  for (let i = 0; i < count; i += 1) {
    const t = Math.random() * Math.PI * 2;
    const fill = Math.pow(Math.random(), 0.42); // denser near glowing outer shell
    const xBase = 16 * Math.pow(Math.sin(t), 3);
    const yBase =
      13 * Math.cos(t) -
      5 * Math.cos(2 * t) -
      2 * Math.cos(3 * t) -
      Math.cos(4 * t);

    const scale = 0.21 * fill;
    const zThickness = (1 - Math.abs(xBase) / 22) * 3.8 * fill;
    const z = (Math.random() - 0.5) * zThickness * 2;

    positions[i * 3] = xBase * scale;
    positions[i * 3 + 1] = (yBase + 1.5) * scale;
    positions[i * 3 + 2] = z * 0.48;

    const mix = Math.random();
    if (mix < 0.52) temp.lerpColors(cRose, cBlush, Math.random());
    else if (mix < 0.82) temp.lerpColors(cRose, cGold, Math.random() * 0.85);
    else temp.copy(cGold);

    colors[i * 3] = temp.r;
    colors[i * 3 + 1] = temp.g;
    colors[i * 3 + 2] = temp.b;
  }
  return { positions, colors };
}

// Samples 3D points forming crisp glowing "2027" text using an offscreen 2D canvas
function generateTextPoints(text, count) {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 180;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#000';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 140px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, canvas.width / 2, canvas.height / 2 + 4);

  const img = ctx.getImageData(0, 0, canvas.width, canvas.height).data;
  const validPixels = [];
  for (let y = 0; y < canvas.height; y += 2) {
    for (let x = 0; x < canvas.width; x += 2) {
      const idx = (y * canvas.width + x) * 4;
      if (img[idx] > 140) {
        validPixels.push([x, y]);
      }
    }
  }

  const positions = new Float32Array(count * 3);
  const colors = new Float32Array(count * 3);
  const cGold = new THREE.Color('#ffe09e');
  const cRose = new THREE.Color('#ff8ea8');
  const cLav = new THREE.Color('#c8b6ff');
  const temp = new THREE.Color();

  for (let i = 0; i < count; i += 1) {
    const px = validPixels.length
      ? validPixels[Math.floor(Math.random() * validPixels.length)]
      : [256, 90];
    const x = (px[0] - canvas.width / 2) * 0.025 + (Math.random() - 0.5) * 0.04;
    const y = -(px[1] - canvas.height / 2) * 0.025 + (Math.random() - 0.5) * 0.04;
    const z = (Math.random() - 0.5) * 0.45;

    positions[i * 3] = x;
    positions[i * 3 + 1] = y + 0.15;
    positions[i * 3 + 2] = z;

    const ratio = (x + 5) / 10;
    if (ratio < 0.5) temp.lerpColors(cGold, cRose, Math.max(0, ratio * 2));
    else temp.lerpColors(cRose, cLav, Math.min(1, (ratio - 0.5) * 2));

    colors[i * 3] = temp.r;
    colors[i * 3 + 1] = temp.g;
    colors[i * 3 + 2] = temp.b;
  }
  return { positions, colors };
}

export default function CelestialCanvas({
  sceneIndex = 0,
  morphShape = 'heart', // 'heart' | '2027'
  warpSignal = 0,
  celebrateEntry = false,
  lanternTrigger = null, // { id, text }
  fireworkTrigger = null, // { id, x, y }
  onFireworkBloom,
}) {
  const containerRef = useRef(null);
  const stateRef = useRef({
    sceneIndex,
    morphShape,
    celebrateEntry,
    warpStrength: 0,
    pointerX: 0,
    pointerY: 0,
    targetPointerX: 0,
    targetPointerY: 0,
  });
  const onBloomRef = useRef(onFireworkBloom);
  const lastLanternIdRef = useRef(null);
  const lastFireworkIdRef = useRef(null);
  const launchWishLanternRef = useRef(null);
  const launchFireworkRef = useRef(null);

  useEffect(() => {
    stateRef.current.sceneIndex = sceneIndex;
  }, [sceneIndex]);

  useEffect(() => {
    stateRef.current.morphShape = morphShape;
  }, [morphShape]);

  useEffect(() => {
    stateRef.current.celebrateEntry = celebrateEntry;
  }, [celebrateEntry]);

  useEffect(() => {
    onBloomRef.current = onFireworkBloom;
  }, [onFireworkBloom]);

  // Trigger brief star-warp burst when envelope opens
  useEffect(() => {
    if (warpSignal > 0) {
      stateRef.current.warpStrength = 1.0;
    }
  }, [warpSignal]);

  // Spawn special golden wish lantern
  useEffect(() => {
    if (lanternTrigger && lanternTrigger.id !== lastLanternIdRef.current) {
      lastLanternIdRef.current = lanternTrigger.id;
      launchWishLanternRef.current?.();
    }
  }, [lanternTrigger]);

  // Spawn user-clicked firework at normalized screen coords
  useEffect(() => {
    if (fireworkTrigger && fireworkTrigger.id !== lastFireworkIdRef.current) {
      lastFireworkIdRef.current = fireworkTrigger.id;
      launchFireworkRef.current?.(fireworkTrigger.x, fireworkTrigger.y);
    }
  }, [fireworkTrigger]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return undefined;

    let animationFrameId = 0;
    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: 'high-performance',
      });
    } catch {
      return undefined;
    }

    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || window.innerHeight;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height);
    renderer.setClearColor(0x050712, 0);
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(58, width / height, 0.1, 220);
    camera.position.set(0, 0, 12.5);

    const glowTex = createGlowTexture();

    // ------------------------------------------------------------------
    // 1. MULTI-COLOR TWINKLING STARFIELD
    // ------------------------------------------------------------------
    const STAR_COUNT = 1650;
    const starPositions = new Float32Array(STAR_COUNT * 3);
    const starBaseZ = new Float32Array(STAR_COUNT);
    const starColors = new Float32Array(STAR_COUNT * 3);
    const starPalette = [
      new THREE.Color('#fff9ee'),
      new THREE.Color('#ffe2a8'),
      new THREE.Color('#ffc1d2'),
      new THREE.Color('#cbbaff'),
      new THREE.Color('#b9d4ff'),
    ];

    for (let i = 0; i < STAR_COUNT; i += 1) {
      starPositions[i * 3] = (Math.random() - 0.5) * 95;
      starPositions[i * 3 + 1] = (Math.random() - 0.5) * 65;
      const z = (Math.random() - 0.5) * 80 - 10;
      starPositions[i * 3 + 2] = z;
      starBaseZ[i] = z;

      const c = starPalette[Math.floor(Math.random() * starPalette.length)];
      starColors[i * 3] = c.r;
      starColors[i * 3 + 1] = c.g;
      starColors[i * 3 + 2] = c.b;
    }

    const starGeo = new THREE.BufferGeometry();
    starGeo.setAttribute('position', new THREE.BufferAttribute(starPositions, 3));
    starGeo.setAttribute('color', new THREE.BufferAttribute(starColors, 3));
    const starMat = new THREE.PointsMaterial({
      size: 0.24,
      map: glowTex,
      vertexColors: true,
      transparent: true,
      opacity: 0.88,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    const stars = new THREE.Points(starGeo, starMat);
    scene.add(stars);

    // ------------------------------------------------------------------
    // 2. MORPHING 3D SCULPTURE (Heart <-> 2027) — featured in Scene 1
    // ------------------------------------------------------------------
    const SCULPT_COUNT = 2200;
    const heartData = generateHeartPoints(SCULPT_COUNT);
    const textData = generateTextPoints('2027', SCULPT_COUNT);
    const nameData = generateTextPoints('DHRUV', SCULPT_COUNT);

    const sculptPos = new Float32Array(heartData.positions);
    const sculptCol = new Float32Array(heartData.colors);
    const sculptGeo = new THREE.BufferGeometry();
    sculptGeo.setAttribute('position', new THREE.BufferAttribute(sculptPos, 3));
    sculptGeo.setAttribute('color', new THREE.BufferAttribute(sculptCol, 3));

    const sculptMat = new THREE.PointsMaterial({
      size: 0.16,
      map: glowTex,
      vertexColors: true,
      transparent: true,
      opacity: 0,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    const sculpture = new THREE.Points(sculptGeo, sculptMat);
    sculpture.position.set(0, 0.35, 0);
    scene.add(sculpture);

    // ------------------------------------------------------------------
    // 3. FLOATING 3D SKY LANTERNS — featured in Scene 3 (and warm aura)
    // ------------------------------------------------------------------
    const lanternGroup = new THREE.Group();
    scene.add(lanternGroup);

    const lanternGeo = new THREE.CylinderGeometry(0.24, 0.17, 0.56, 12, 1, true);
    const lanterns = [];

    function createLantern(isSpecial = false) {
      const mat = new THREE.MeshBasicMaterial({
        color: isSpecial ? 0xffe49c : 0xffb35c,
        transparent: true,
        opacity: isSpecial ? 0.96 : 0.72,
        side: THREE.DoubleSide,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      });
      const mesh = new THREE.Mesh(lanternGeo, mat);

      // Soft inner glow sprite
      const spriteMat = new THREE.SpriteMaterial({
        map: glowTex,
        color: isSpecial ? 0xfff0be : 0xffa855,
        transparent: true,
        opacity: isSpecial ? 0.98 : 0.6,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      });
      const glow = new THREE.Sprite(spriteMat);
      glow.scale.set(isSpecial ? 2.4 : 1.35, isSpecial ? 2.4 : 1.35, 1);
      mesh.add(glow);

      const x = isSpecial ? (Math.random() - 0.5) * 3.5 : (Math.random() - 0.5) * 26;
      const y = isSpecial ? -6.5 : Math.random() * 20 - 9;
      const z = isSpecial ? 1.5 : -Math.random() * 20 - 1;
      mesh.position.set(x, y, z);
      const baseScale = isSpecial ? 1.5 : 0.55 + Math.random() * 0.75;
      mesh.scale.setScalar(baseScale);

      lanternGroup.add(mesh);
      return {
        mesh,
        mat,
        glow,
        spriteMat,
        speed: isSpecial ? 1.85 : 0.45 + Math.random() * 0.55,
        driftPhase: Math.random() * Math.PI * 2,
        driftAmp: 0.35 + Math.random() * 0.45,
        isSpecial,
        baseOpacity: isSpecial ? 0.96 : 0.65,
        age: 0,
      };
    }

    for (let i = 0; i < 24; i += 1) {
      lanterns.push(createLantern(false));
    }

    launchWishLanternRef.current = () => {
      const special = createLantern(true);
      lanterns.push(special);
      // Spawn a subtle sparkle burst around the release point
      spawnFirework(
        (special.mesh.position.x / 10) * 0.5 + 0.5,
        0.72,
        ['#ffe8a6', '#f4c97a', '#ff9eb5'],
        42,
        0.38
      );
    };

    // ------------------------------------------------------------------
    // 4. 3D SHOOTING STARS
    // ------------------------------------------------------------------
    const shootingStars = [];
    const shootGeo = new THREE.BufferGeometry().setFromPoints([
      new THREE.Vector3(0, 0, 0),
      new THREE.Vector3(-2.6, 1.1, 0),
    ]);
    let nextShootTime = 1.5;

    function spawnShootingStar() {
      const mat = new THREE.LineBasicMaterial({
        color: 0xffe9c2,
        transparent: true,
        opacity: 0.9,
        blending: THREE.AdditiveBlending,
      });
      const line = new THREE.Line(shootGeo, mat);
      line.position.set(
        Math.random() * 24 - 4,
        Math.random() * 10 + 4,
        -12 - Math.random() * 15
      );
      scene.add(line);
      shootingStars.push({
        line,
        mat,
        vx: 15 + Math.random() * 9,
        vy: -6 - Math.random() * 4,
        life: 1.0,
      });
    }

    // ------------------------------------------------------------------
    // 5. 3D FIREWORKS SYMPHONY — featured in Scene 4 (and tap-to-launch)
    // ------------------------------------------------------------------
    const fireworks = [];
    const fwPalettes = [
      ['#ffe5a3', '#f4c97a', '#ff8aa6'],
      ['#ff6b8b', '#ffb5c9', '#fff0d4'],
      ['#a68aff', '#d4c4ff', '#ffe0a3'],
      ['#7de2d1', '#ffe6b3', '#ff9eb5'],
      ['#fff7df', '#f4c97a', '#ff986b'],
    ];

    function spawnFirework(normX = null, normY = null, palette = null, particleCount = 115, scale = 1) {
      const x = normX !== null ? (normX - 0.5) * 20 : (Math.random() - 0.5) * 18;
      const y = normY !== null ? (0.5 - normY) * 11 : Math.random() * 6.5 - 0.5;
      const z = -2 - Math.random() * 9;

      const colorsChoice = palette || fwPalettes[Math.floor(Math.random() * fwPalettes.length)];
      const positions = new Float32Array(particleCount * 3);
      const velocities = new Float32Array(particleCount * 3);
      const colors = new Float32Array(particleCount * 3);
      const colorObjs = colorsChoice.map((hex) => new THREE.Color(hex));

      for (let i = 0; i < particleCount; i += 1) {
        positions[i * 3] = x;
        positions[i * 3 + 1] = y;
        positions[i * 3 + 2] = z;

        // Uniform spherical burst distribution
        const u = Math.random();
        const v = Math.random();
        const theta = 2 * Math.PI * u;
        const phi = Math.acos(2 * v - 1);
        const speed = (2.8 + Math.random() * 4.2) * scale;

        velocities[i * 3] = Math.sin(phi) * Math.cos(theta) * speed;
        velocities[i * 3 + 1] = Math.cos(phi) * speed;
        velocities[i * 3 + 2] = Math.sin(phi) * Math.sin(theta) * speed * 0.6;

        const c = colorObjs[Math.floor(Math.random() * colorObjs.length)];
        colors[i * 3] = c.r;
        colors[i * 3 + 1] = c.g;
        colors[i * 3 + 2] = c.b;
      }

      const geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
      geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));

      const mat = new THREE.PointsMaterial({
        size: 0.28 * scale + 0.08,
        map: glowTex,
        vertexColors: true,
        transparent: true,
        opacity: 1,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      });

      const points = new THREE.Points(geo, mat);
      scene.add(points);
      fireworks.push({
        points,
        geo,
        mat,
        velocities,
        life: 1.0,
        decay: 0.36 + Math.random() * 0.16,
      });

      if (scale >= 0.85) {
        onBloomRef.current?.();
      }
    }

    launchFireworkRef.current = (normX, normY) => {
      spawnFirework(normX, normY, null, 125, 1.05);
    };

    let nextFireworkTime = 0.3;
    let lanternVisibility = 0;

    // Mouse / Touch parallax handler
    const handlePointerMove = (e) => {
      const clientX = e.touches ? e.touches[0].clientX : e.clientX;
      const clientY = e.touches ? e.touches[0].clientY : e.clientY;
      stateRef.current.targetPointerX = (clientX / window.innerWidth) * 2 - 1;
      stateRef.current.targetPointerY = -(clientY / window.innerHeight) * 2 + 1;
    };

    const handleResize = () => {
      const w = container.clientWidth || window.innerWidth;
      const h = container.clientHeight || window.innerHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };

    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    window.addEventListener('touchmove', handlePointerMove, { passive: true });
    window.addEventListener('resize', handleResize);

    const clock = new THREE.Clock();
    let elapsed = 0;

    const animate = () => {
      animationFrameId = window.requestAnimationFrame(animate);
      const dt = Math.min(clock.getDelta(), 0.05);
      elapsed += dt;

      const s = stateRef.current;
      s.pointerX += (s.targetPointerX - s.pointerX) * 0.06;
      s.pointerY += (s.targetPointerY - s.pointerY) * 0.06;

      // Subtle camera parallax
      camera.position.x = s.pointerX * 1.15;
      camera.position.y = s.pointerY * 0.72;
      camera.lookAt(0, 0, 0);

      // Decay warp rush
      if (s.warpStrength > 0.001) {
        s.warpStrength *= Math.pow(0.24, dt);
      } else {
        s.warpStrength = 0;
      }

      // 1. Update Stars + Warp speed
      const sPosAttr = starGeo.getAttribute('position');
      const sArr = sPosAttr.array;
      const driftSpeed = 0.3 + s.warpStrength * 38;
      for (let i = 0; i < STAR_COUNT; i += 1) {
        sArr[i * 3 + 2] += driftSpeed * dt;
        if (sArr[i * 3 + 2] > 15) {
          sArr[i * 3 + 2] = -65;
          sArr[i * 3] = (Math.random() - 0.5) * 95;
          sArr[i * 3 + 1] = (Math.random() - 0.5) * 65;
        }
      }
      sPosAttr.needsUpdate = true;
      stars.rotation.z = elapsed * 0.008;
      starMat.size = 0.24 + s.warpStrength * 0.45;
      starMat.opacity = 0.78 + Math.sin(elapsed * 1.3) * 0.08;

      // 2. Update Morphing Sculpture (softly glowing in Scene 0, hero in Scene 1)
      const targetSculptOpacity = s.sceneIndex === 1 ? 0.92 : s.sceneIndex === 0 ? 0.44 : 0.0;
      sculptMat.opacity += (targetSculptOpacity - sculptMat.opacity) * Math.min(1, dt * 3.8);

      if (sculptMat.opacity > 0.01) {
        sculpture.visible = true;
        const targetObj =
          s.morphShape === '2027'
            ? textData
            : s.morphShape === 'dhruv'
            ? nameData
            : heartData;
        const targetPos = targetObj.positions;
        const targetCol = targetObj.colors;

        const pAttr = sculptGeo.getAttribute('position');
        const cAttr = sculptGeo.getAttribute('color');
        const pArr = pAttr.array;
        const cArr = cAttr.array;
        const lerpRate = Math.min(1, dt * 3.6);

        for (let i = 0; i < SCULPT_COUNT * 3; i += 1) {
          pArr[i] += (targetPos[i] - pArr[i]) * lerpRate;
          cArr[i] += (targetCol[i] - cArr[i]) * lerpRate;
        }
        pAttr.needsUpdate = true;
        cAttr.needsUpdate = true;

        // Gentle heartbeat pulse on heart mode
        const pulse =
          s.morphShape === 'heart'
            ? 1 + Math.pow(Math.max(0, Math.sin(elapsed * 2.4)), 6) * 0.085
            : 1 + Math.sin(elapsed * 1.8) * 0.025;
        const mobileScale = window.innerWidth < 640 ? 0.68 : 1.0;
        sculpture.scale.setScalar(pulse * mobileScale);
        sculpture.rotation.y =
          s.morphShape === 'heart'
            ? Math.sin(elapsed * 0.48) * 0.28 + s.pointerX * 0.45
            : s.pointerX * 0.22;
        sculpture.rotation.x = s.pointerY * 0.2;
      } else {
        sculpture.visible = false;
      }

      // 3. Update Floating Sky Lanterns (strong in Scene 3, subtle warm glow in Scene 4)
      const targetLanternVis = s.sceneIndex === 3 ? 1.0 : s.sceneIndex === 4 ? 0.28 : 0.0;
      lanternVisibility += (targetLanternVis - lanternVisibility) * Math.min(1, dt * 2.8);

      for (let i = lanterns.length - 1; i >= 0; i -= 1) {
        const l = lanterns[i];
        l.age += dt;
        l.mesh.position.y += l.speed * dt;
        l.mesh.position.x += Math.sin(elapsed * 0.7 + l.driftPhase) * l.driftAmp * dt;

        const flicker = 0.88 + Math.sin(elapsed * 7 + l.driftPhase * 3) * 0.12;
        const vis = l.isSpecial ? 1 : lanternVisibility;
        l.mat.opacity = l.baseOpacity * vis * flicker;
        l.spriteMat.opacity = (l.isSpecial ? 0.96 : 0.56) * vis * flicker;
        l.mesh.visible = l.mat.opacity > 0.01;

        if (l.mesh.position.y > 14) {
          if (l.isSpecial) {
            lanternGroup.remove(l.mesh);
            l.mat.dispose();
            l.spriteMat.dispose();
            lanterns.splice(i, 1);
          } else {
            l.mesh.position.y = -11 - Math.random() * 3;
            l.mesh.position.x = (Math.random() - 0.5) * 26;
          }
        }
      }

      // 4. Shooting Stars
      nextShootTime -= dt;
      if (nextShootTime <= 0) {
        spawnShootingStar();
        nextShootTime = 3.2 + Math.random() * 5.0;
      }
      for (let i = shootingStars.length - 1; i >= 0; i -= 1) {
        const st = shootingStars[i];
        st.line.position.x += st.vx * dt;
        st.line.position.y += st.vy * dt;
        st.life -= dt * 0.85;
        st.mat.opacity = Math.max(0, st.life);
        if (st.life <= 0) {
          scene.remove(st.line);
          st.mat.dispose();
          shootingStars.splice(i, 1);
        }
      }

      // 5. Auto-choreographed 3D Fireworks in Finale (Scene 4) AND midnight-unlocked Entry (Scene 0)
      if (s.sceneIndex === 4 || (s.sceneIndex === 0 && s.celebrateEntry)) {
        nextFireworkTime -= dt;
        if (nextFireworkTime <= 0) {
          spawnFirework();
          nextFireworkTime = s.sceneIndex === 4 ? 0.65 + Math.random() * 1.1 : 1.35 + Math.random() * 1.4;
        }
      }

      for (let i = fireworks.length - 1; i >= 0; i -= 1) {
        const fw = fireworks[i];
        fw.life -= fw.decay * dt;
        if (fw.life <= 0) {
          scene.remove(fw.points);
          fw.geo.dispose();
          fw.mat.dispose();
          fireworks.splice(i, 1);
          continue;
        }
        const attr = fw.geo.getAttribute('position');
        const arr = attr.array;
        const vel = fw.velocities;
        const drag = Math.pow(0.45, dt);

        for (let p = 0; p < arr.length; p += 3) {
          vel[p] *= drag;
          vel[p + 1] = vel[p + 1] * drag - 1.6 * dt; // soft gravity droop
          vel[p + 2] *= drag;

          arr[p] += vel[p] * dt;
          arr[p + 1] += vel[p + 1] * dt;
          arr[p + 2] += vel[p + 2] * dt;
        }
        attr.needsUpdate = true;
        fw.mat.opacity = Math.max(0, Math.pow(fw.life, 1.35));
      }

      renderer.render(scene, camera);
    };

    animate();

    return () => {
      window.cancelAnimationFrame(animationFrameId);
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('touchmove', handlePointerMove);
      window.removeEventListener('resize', handleResize);

      starGeo.dispose();
      starMat.dispose();
      sculptGeo.dispose();
      sculptMat.dispose();
      lanternGeo.dispose();
      shootGeo.dispose();
      glowTex.dispose();
      lanterns.forEach((l) => {
        l.mat.dispose();
        l.spriteMat.dispose();
      });
      shootingStars.forEach((st) => st.mat.dispose());
      fireworks.forEach((fw) => {
        fw.geo.dispose();
        fw.mat.dispose();
      });
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  return (
    <div
      ref={containerRef}
      className="fixed inset-0 z-0 pointer-events-none"
      aria-hidden="true"
    />
  );
}
