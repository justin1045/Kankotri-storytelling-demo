import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';

interface ThreadMotifCanvasProps {
  scrollProgressRef: React.MutableRefObject<number>;
  scrollVelocityRef: React.MutableRefObject<number>;
  isNocturnal: boolean;
  reducedMotion: boolean;
}

const BOKEH_VERTEX = /* glsl */ `
  attribute float aSize;
  attribute float aPhase;
  varying float vPhase;
  varying float vDepth;
  uniform float uTime;
  uniform float uPixelRatio;

  void main() {
    vPhase = aPhase;
    vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
    vDepth = clamp((-mvPos.z - 2.0) / 5.5, 0.0, 1.0);
    float pulse = 0.85 + 0.15 * sin(uTime * 1.4 + aPhase);
    gl_PointSize = aSize * uPixelRatio * pulse * (4.2 / max(1.0, -mvPos.z));
    gl_Position = projectionMatrix * mvPos;
  }
`;

const BOKEH_FRAGMENT = /* glsl */ `
  varying float vPhase;
  varying float vDepth;
  uniform float uTime;
  uniform vec3 uColor;
  uniform float uOpacity;

  void main() {
    float d = length(gl_PointCoord - vec2(0.5));
    if (d > 0.5) discard;
    float softCore = smoothstep(0.5, 0.04, d);
    float hotCenter = smoothstep(0.22, 0.0, d);
    float twinkle = 0.65 + 0.35 * sin(uTime * 1.8 + vPhase);
    vec3 col = mix(uColor, vec3(1.0, 0.96, 0.86), hotCenter * 0.55);
    float alpha = softCore * softCore * twinkle * uOpacity * (1.0 - vDepth * 0.35);
    gl_FragColor = vec4(col, alpha);
  }
`;

/**
 * Custom 3D WebGL Atmosphere & Braided Sacred Thread Layer:
 * 1) Dual sculptural 3D kanku-crimson and metallic-gold tubes weaving gently in depth
 * 2) Custom GLSL soft-radial bokeh & diya embers (zero harsh pixel squares)
 * 3) Subtle touch/gyroscope camera parallax synced to the Lenis/GSAP scroll clock.
 */
export function ThreadMotifCanvas({
  scrollProgressRef,
  scrollVelocityRef,
  isNocturnal,
  reducedMotion,
}: ThreadMotifCanvasProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const nocturnalRef = useRef(isNocturnal);
  nocturnalRef.current = isNocturnal;

  const [webglUnsupported, setWebglUnsupported] = useState(false);

  useEffect(() => {
    if (reducedMotion) return;
    const container = mountRef.current;
    if (!container) return;

    let renderer: THREE.WebGLRenderer | null = null;
    try {
      const testCanvas = document.createElement('canvas');
      const gl = testCanvas.getContext('webgl2') || testCanvas.getContext('webgl');
      if (!gl) {
        setWebglUnsupported(true);
        return;
      }
      renderer = new THREE.WebGLRenderer({
        alpha: true,
        antialias: true,
        powerPreference: 'low-power',
      });
    } catch {
      setWebglUnsupported(true);
      return;
    }

    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    const width = container.clientWidth || 390;
    const height = container.clientHeight || 780;
    renderer.setPixelRatio(dpr);
    renderer.setSize(width, height);
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    renderer.domElement.style.display = 'block';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(40, width / height, 0.1, 30);
    camera.position.set(0, 0, 6.2);

    // Warm studio rim lighting for metallic gold & crimson silk thread tubes
    const ambLight = new THREE.AmbientLight(0xfff1d6, 0.9);
    const keyLight = new THREE.DirectionalLight(0xffdca0, 1.8);
    keyLight.position.set(2.5, 3.5, 4);
    const rimLight = new THREE.PointLight(0xe07828, 1.4, 14);
    rimLight.position.set(-2, -1, 3);
    scene.add(ambLight, keyLight, rimLight);

    // 1) Sculptural 3D braided threads (CatmullRom curves -> TubeGeometry)
    const createThreadMesh = (phase: number, colorHex: number, radius: number, opacity: number) => {
      const pts: THREE.Vector3[] = [];
      for (let i = 0; i <= 26; i++) {
        const t = i / 26;
        const y = 3.8 - t * 7.6;
        const x = 1.38 + Math.sin(t * Math.PI * 3.2 + phase) * 0.12 + Math.cos(t * Math.PI * 1.1) * 0.08;
        const z = -0.3 + Math.cos(t * Math.PI * 3.2 + phase) * 0.28;
        pts.push(new THREE.Vector3(x, y, z));
      }
      const curve = new THREE.CatmullRomCurve3(pts);
      const geo = new THREE.TubeGeometry(curve, 64, radius, 6, false);
      const mat = new THREE.MeshStandardMaterial({
        color: colorHex,
        roughness: 0.35,
        metalness: 0.55,
        transparent: true,
        opacity,
      });
      return new THREE.Mesh(geo, mat);
    };

    const threadGroup = new THREE.Group();
    const crimsonTube = createThreadMesh(0, 0xb83227, 0.014, 0.38);
    const goldTube = createThreadMesh(Math.PI, 0xe2b35a, 0.011, 0.44);
    threadGroup.add(crimsonTube, goldTube);
    scene.add(threadGroup);

    // 2) Custom GLSL soft-radial glowing bokeh embers (zero square pixels!)
    const moteCount = 34;
    const positions = new Float32Array(moteCount * 3);
    const sizes = new Float32Array(moteCount);
    const phases = new Float32Array(moteCount);
    for (let i = 0; i < moteCount; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 4.2;
      positions[i * 3 + 1] = (Math.random() - 0.5) * 6.8;
      positions[i * 3 + 2] = (Math.random() - 0.5) * 3.0;
      sizes[i] = 16 + Math.random() * 28; // large soft optical bokeh
      phases[i] = Math.random() * Math.PI * 2;
    }

    const moteGeo = new THREE.BufferGeometry();
    moteGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    moteGeo.setAttribute('aSize', new THREE.BufferAttribute(sizes, 1));
    moteGeo.setAttribute('aPhase', new THREE.BufferAttribute(phases, 1));

    const dayColor = new THREE.Color('#df9936');
    const nightColor = new THREE.Color('#ffbe5c');

    const moteMat = new THREE.ShaderMaterial({
      vertexShader: BOKEH_VERTEX,
      fragmentShader: BOKEH_FRAGMENT,
      uniforms: {
        uTime: { value: 0 },
        uPixelRatio: { value: dpr },
        uColor: { value: dayColor.clone() },
        uOpacity: { value: 0.32 },
      },
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    const motes = new THREE.Points(moteGeo, moteMat);
    scene.add(motes);

    // Subtle pointer / touch tilt for true tactile 3D parallax
    let targetTiltX = 0;
    let targetTiltY = 0;
    const onPointerMove = (e: PointerEvent) => {
      targetTiltX = ((e.clientX / window.innerWidth) - 0.5) * 0.24;
      targetTiltY = ((e.clientY / window.innerHeight) - 0.5) * 0.16;
    };
    window.addEventListener('pointermove', onPointerMove, { passive: true });

    let rafId = 0;
    let paused = document.hidden;
    let lastTime = performance.now();

    const tick = (now: number) => {
      if (paused) return;
      const dt = Math.min(0.05, (now - lastTime) * 0.001);
      lastTime = now;

      const tSec = now * 0.001;
      const sp = scrollProgressRef.current;
      const vel = scrollVelocityRef.current;
      const night = nocturnalRef.current;

      moteMat.uniforms.uTime.value = tSec;
      (moteMat.uniforms.uColor.value as THREE.Color).lerp(night ? nightColor : dayColor, 0.04);
      moteMat.uniforms.uOpacity.value += ((night ? 0.52 : 0.26) - moteMat.uniforms.uOpacity.value) * 0.05;

      // Subtle 3D thread twist driven smoothly by scroll progress + pointer parallax
      threadGroup.rotation.y = Math.sin(sp * Math.PI * 2 + tSec * 0.25) * 0.18 + targetTiltX * 0.35;
      threadGroup.rotation.x = targetTiltY * 0.22;
      threadGroup.position.x = Math.sin(sp * Math.PI * 3) * 0.06;

      camera.position.x += (targetTiltX * 0.3 - camera.position.x) * 0.04;
      camera.position.y += (-targetTiltY * 0.25 - camera.position.y) * 0.04;
      camera.lookAt(0, 0, 0);

      const posAttr = moteGeo.getAttribute('position') as THREE.BufferAttribute;
      const driftDir = night ? 1 : -0.35;
      for (let i = 0; i < moteCount; i++) {
        let y = posAttr.getY(i) + dt * 0.11 * driftDir - vel * dt * 0.018;
        const x = posAttr.getX(i) + Math.sin(tSec * 0.65 + phases[i]) * dt * 0.05;
        if (y > 3.5) y = -3.5;
        if (y < -3.5) y = 3.5;
        posAttr.setXY(i, x, y);
      }
      posAttr.needsUpdate = true;

      renderer?.render(scene, camera);
      rafId = requestAnimationFrame(tick);
    };

    const onVisibility = () => {
      paused = document.hidden;
      if (!paused) {
        lastTime = performance.now();
        rafId = requestAnimationFrame(tick);
      } else {
        cancelAnimationFrame(rafId);
      }
    };

    const onResize = () => {
      if (!container || !renderer) return;
      const w = container.clientWidth || 390;
      const h = container.clientHeight || 780;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };

    document.addEventListener('visibilitychange', onVisibility);
    window.addEventListener('resize', onResize);
    if (!paused) rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('pointermove', onPointerMove);
      document.removeEventListener('visibilitychange', onVisibility);
      window.removeEventListener('resize', onResize);
      crimsonTube.geometry.dispose();
      goldTube.geometry.dispose();
      (crimsonTube.material as THREE.Material).dispose();
      (goldTube.material as THREE.Material).dispose();
      moteGeo.dispose();
      moteMat.dispose();
      if (renderer) {
        renderer.dispose();
        if (renderer.domElement.parentNode === container) {
          container.removeChild(renderer.domElement);
        }
      }
    };
  }, [reducedMotion, scrollProgressRef, scrollVelocityRef]);

  if (reducedMotion || webglUnsupported) {
    return (
      <div
        aria-hidden="true"
        style={{
          position: 'fixed',
          inset: 0,
          pointerEvents: 'none',
          zIndex: 22,
          display: 'flex',
          justifyContent: 'center',
        }}
      >
        <div style={{ width: '100%', maxWidth: 472, position: 'relative' }}>
          <svg
            viewBox="0 0 24 800"
            preserveAspectRatio="none"
            style={{
              position: 'absolute',
              right: 8,
              top: '14%',
              height: '72%',
              width: 9,
              opacity: isNocturnal ? 0.42 : 0.28,
            }}
          >
            <path
              d="M12 0 C18 80, 6 160, 12 240 C18 320, 6 400, 12 480 C18 560, 6 640, 12 800"
              fill="none"
              stroke="#b83227"
              strokeWidth="1.2"
            />
            <path
              d="M12 0 C6 80, 18 160, 12 240 C6 320, 18 400, 12 480 C6 560, 18 640, 12 800"
              fill="none"
              stroke="#df8b25"
              strokeWidth="1"
            />
          </svg>
        </div>
      </div>
    );
  }

  return (
    <div
      aria-hidden="true"
      style={{
        position: 'fixed',
        inset: 0,
        pointerEvents: 'none',
        zIndex: 22,
        display: 'flex',
        justifyContent: 'center',
      }}
    >
      <div ref={mountRef} style={{ width: '100%', maxWidth: 472, height: '100%' }} />
    </div>
  );
}
