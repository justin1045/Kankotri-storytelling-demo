import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';

interface ThreadMotifCanvasProps {
  scrollProgressRef: React.MutableRefObject<number>;
  isNocturnal: boolean;
  reducedMotion: boolean;
}

const RIBBON_VERTEX = /* glsl */ `
  varying vec3 vNormalView;
  void main() {
    vNormalView = normalize(normalMatrix * normal);
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const RIBBON_FRAGMENT = /* glsl */ `
  varying vec3 vNormalView;
  uniform vec3 uBaseColor;
  uniform vec3 uSheenColor;
  uniform float uOpacity;

  void main() {
    float rim = 1.0 - max(0.0, abs(vNormalView.z));
    vec3 col = mix(uBaseColor, uSheenColor, pow(rim, 1.5) * 0.72 + 0.14);
    gl_FragColor = vec4(col, uOpacity);
  }
`;

const BOKEH_VERTEX = /* glsl */ `
  attribute float aSize;
  attribute float aPhase;
  varying float vPhase;
  varying float vDepth;
  uniform float uTime;
  uniform float uScroll;
  uniform float uDriftDir;

  void main() {
    vPhase = aPhase;
    vec3 p = position;
    // All drifting & parallax computed on GPU (zero CPU vertex buffer uploads!)
    float cycle = mod(p.y + (uTime * 0.14 * uDriftDir) + (uScroll * 1.4) + aPhase * 0.5, 7.0) - 3.5;
    p.y = cycle;
    p.x += sin(uTime * 0.55 + aPhase) * 0.18;

    vec4 mvPos = modelViewMatrix * vec4(p, 1.0);
    vDepth = clamp((-mvPos.z - 2.0) / 5.5, 0.0, 1.0);
    float pulse = 0.86 + 0.14 * sin(uTime * 1.3 + aPhase);
    gl_PointSize = aSize * pulse * (4.0 / max(1.0, -mvPos.z));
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
    float softCore = smoothstep(0.5, 0.05, d);
    float hotCenter = smoothstep(0.22, 0.0, d);
    float twinkle = 0.65 + 0.35 * sin(uTime * 1.6 + vPhase);
    vec3 col = mix(uColor, vec3(1.0, 0.96, 0.86), hotCenter * 0.55);
    float alpha = softCore * softCore * twinkle * uOpacity * (1.0 - vDepth * 0.35);
    gl_FragColor = vec4(col, alpha);
  }
`;

/**
 * Featherweight 3D WebGL Silk & Bokeh Atmosphere (v4):
 * - Custom analytic Fresnel silk shader (compiles in ~1ms — zero PBR multi-light startup hitch!)
 * - GPU-only vertex-shader bokeh drift (zero per-frame Float32Array CPU buffer uploads!)
 * - DPR capped at 1.0 and antialias disabled so video scrubbing stays locked smoothly at 60fps on mobile.
 */
export function ThreadMotifCanvas({
  scrollProgressRef,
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
        antialias: false,
        powerPreference: 'low-power',
      });
    } catch {
      setWebglUnsupported(true);
      return;
    }

    const width = container.clientWidth || 390;
    const height = container.clientHeight || 780;
    renderer.setPixelRatio(1);
    renderer.setSize(width, height);
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    renderer.domElement.style.display = 'block';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(40, width / height, 0.1, 24);
    camera.position.set(0, 0, 6.2);

    const createThreadMesh = (phase: number, baseHex: number, sheenHex: number, radius: number, opacity: number) => {
      const pts: THREE.Vector3[] = [];
      for (let i = 0; i <= 22; i++) {
        const t = i / 22;
        const y = 3.8 - t * 7.6;
        const x = 1.38 + Math.sin(t * Math.PI * 3.2 + phase) * 0.11 + Math.cos(t * Math.PI * 1.1) * 0.07;
        const z = -0.3 + Math.cos(t * Math.PI * 3.2 + phase) * 0.24;
        pts.push(new THREE.Vector3(x, y, z));
      }
      const curve = new THREE.CatmullRomCurve3(pts);
      const geo = new THREE.TubeGeometry(curve, 48, radius, 5, false);
      const mat = new THREE.ShaderMaterial({
        vertexShader: RIBBON_VERTEX,
        fragmentShader: RIBBON_FRAGMENT,
        uniforms: {
          uBaseColor: { value: new THREE.Color(baseHex) },
          uSheenColor: { value: new THREE.Color(sheenHex) },
          uOpacity: { value: opacity },
        },
        transparent: true,
      });
      return new THREE.Mesh(geo, mat);
    };

    const threadGroup = new THREE.Group();
    const crimsonTube = createThreadMesh(0, 0x9b241b, 0xeb6a58, 0.015, 0.4);
    const goldTube = createThreadMesh(Math.PI, 0xc79238, 0xffeaab, 0.012, 0.45);
    threadGroup.add(crimsonTube, goldTube);
    scene.add(threadGroup);

    const moteCount = 30;
    const positions = new Float32Array(moteCount * 3);
    const sizes = new Float32Array(moteCount);
    const phases = new Float32Array(moteCount);
    for (let i = 0; i < moteCount; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 4.2;
      positions[i * 3 + 1] = (Math.random() - 0.5) * 7.0;
      positions[i * 3 + 2] = (Math.random() - 0.5) * 2.8;
      sizes[i] = 16 + Math.random() * 26;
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
        uScroll: { value: 0 },
        uDriftDir: { value: -0.35 },
        uColor: { value: dayColor.clone() },
        uOpacity: { value: 0.28 },
      },
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    const motes = new THREE.Points(moteGeo, moteMat);
    scene.add(motes);

    let rafId = 0;
    let paused = document.hidden;
    let lastRender = 0;

    const tick = (now: number) => {
      if (paused) return;
      rafId = requestAnimationFrame(tick);

      // Gentle ~33fps ambient atmosphere so main mobile canvas scrubbing owns top GPU/VSync budget
      if (now - lastRender < 28) return;
      lastRender = now;

      const tSec = now * 0.001;
      const sp = scrollProgressRef.current;
      const night = nocturnalRef.current;

      moteMat.uniforms.uTime.value = tSec;
      moteMat.uniforms.uScroll.value = sp;
      moteMat.uniforms.uDriftDir.value += ((night ? 1.0 : -0.35) - moteMat.uniforms.uDriftDir.value) * 0.08;
      (moteMat.uniforms.uColor.value as THREE.Color).lerp(night ? nightColor : dayColor, 0.06);
      moteMat.uniforms.uOpacity.value += ((night ? 0.5 : 0.26) - moteMat.uniforms.uOpacity.value) * 0.06;

      threadGroup.rotation.y = Math.sin(sp * Math.PI * 2 + tSec * 0.25) * 0.18;
      threadGroup.position.x = Math.sin(sp * Math.PI * 3) * 0.05;

      renderer?.render(scene, camera);
    };

    const onVisibility = () => {
      paused = document.hidden;
      if (!paused) {
        lastRender = 0;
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
  }, [reducedMotion, scrollProgressRef]);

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
