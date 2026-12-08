import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';

interface CoverTactileCanvasProps {
  /** Current normalized progress of Ch. 01 cover reveal [0..1]; Three.js pauses offscreen */
  coverProgressRef: React.MutableRefObject<number>;
  envelopeOpened?: boolean;
  reducedMotion: boolean;
}

const COVER_LIGHT_VERTEX = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = vec4(position, 1.0);
  }
`;

/**
 * Tactile Handmade Cotton-Paper Sunbeam & Wax Rim Light Shader:
 * Casts subtle breathing afternoon foliage shadow dappled shimmer + subtle golden
 * highlight sweep across the handmade envelope cover, lifting smoothly away
 * as the card unfolds into Story chapters (0 GPU cost below Ch. 01!).
 */
const COVER_LIGHT_FRAGMENT = /* glsl */ `
  varying vec2 vUv;
  uniform float uTime;
  uniform float uTiltX;
  uniform float uTiltY;
  uniform float uAspect;
  uniform float uCoverFade;
  uniform float uSealFade;

  void main() {
    if (uCoverFade <= 0.01) discard;
    vec2 uv = vUv;
    // Diagonal windowpane afternoon foliage sunbeam across handmade cotton paper
    float diag = (uv.x * 0.68 + (1.0 - uv.y) * 0.66) - 0.56 + uTiltX * 0.06 + sin(uTime * 0.42) * 0.018;
    float beam = exp(-diag * diag * 18.0);

    // Aspect-corrected delicate pearl highlight tracking sealed wax rim ONLY while sealed
    vec2 sc = uv - vec2(0.5 + uTiltX * 0.02, 0.493 - uTiltY * 0.02);
    sc.x *= max(0.35, uAspect);
    float dSeal = length(sc);
    float sealRim = smoothstep(0.068, 0.052, dSeal) * smoothstep(0.038, 0.050, dSeal) * uSealFade;

    vec3 warmSun = vec3(1.0, 0.96, 0.86);
    vec3 goldGleam = vec3(0.96, 0.82, 0.50);
    float alpha = (beam * 0.065 + sealRim * 0.085) * uCoverFade;
    vec3 col = mix(warmSun, goldGleam, clamp(sealRim * 2.4, 0.0, 1.0));
    gl_FragColor = vec4(col, alpha);
  }
`;

/**
 * Focused Three.js tactile depth & stationery shimmer layer specifically for the Cover Envelope (#top).
 * Runs only while Ch. 01 is in view, using custom single-pass GLSL with clean static SVG fallback.
 */
export function CoverTactileCanvas({
  coverProgressRef,
  envelopeOpened = false,
  reducedMotion,
}: CoverTactileCanvasProps) {
  const hostRef = useRef<HTMLDivElement | null>(null);
  const openedRef = useRef(envelopeOpened);
  openedRef.current = envelopeOpened;
  const [webglUnsupported, setWebglUnsupported] = useState(false);

  useEffect(() => {
    if (reducedMotion) return;
    const container = hostRef.current;
    if (!container) return;

    let renderer: THREE.WebGLRenderer | null = null;
    try {
      const probe = document.createElement('canvas');
      const gl = probe.getContext('webgl2') || probe.getContext('webgl');
      if (!gl) {
        setWebglUnsupported(true);
        return;
      }
      renderer = new THREE.WebGLRenderer({ alpha: true, antialias: false, powerPreference: 'low-power' });
    } catch {
      setWebglUnsupported(true);
      return;
    }

    const w = container.clientWidth || 390;
    const h = container.clientHeight || 844;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.25));
    renderer.setSize(w, h);
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    renderer.domElement.style.display = 'block';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);

    const geo = new THREE.PlaneGeometry(2, 2);
    const mat = new THREE.ShaderMaterial({
      vertexShader: COVER_LIGHT_VERTEX,
      fragmentShader: COVER_LIGHT_FRAGMENT,
      uniforms: {
        uTime: { value: 0 },
        uTiltX: { value: 0 },
        uTiltY: { value: 0 },
        uAspect: { value: w / Math.max(1, h) },
        uCoverFade: { value: 1 },
        uSealFade: { value: 1 },
      },
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    const quad = new THREE.Mesh(geo, mat);
    scene.add(quad);

    let targetTiltX = 0;
    let targetTiltY = 0;
    const onPointer = (e: PointerEvent) => {
      targetTiltX = e.clientX / Math.max(1, window.innerWidth) - 0.5;
      targetTiltY = e.clientY / Math.max(1, window.innerHeight) - 0.5;
    };
    window.addEventListener('pointermove', onPointer, { passive: true });

    let raf = 0;
    let paused = document.hidden;
    let inViewport = true;
    let lastDraw = 0;

    const tick = (now: number) => {
      if (paused || !inViewport) {
        raf = 0;
        return;
      }
      raf = requestAnimationFrame(tick);
      if (now - lastDraw < 32) return;
      lastDraw = now;

      const cp = coverProgressRef.current;
      // Drop wax rim glow immediately on click or scroll untying; fade sunbeam smoothly past Ch. 01
      const sealFade = openedRef.current ? 0 : 1 - Math.min(1, Math.max(0, (cp - 0.02) / 0.14));
      const coverAlpha = Math.max(0, 1 - Math.max(0, (cp - 0.65) / 0.35));
      if (coverAlpha <= 0.01) return;

      mat.uniforms.uTime.value = now * 0.001;
      mat.uniforms.uCoverFade.value = coverAlpha;
      mat.uniforms.uSealFade.value = sealFade;
      mat.uniforms.uTiltX.value += (targetTiltX - mat.uniforms.uTiltX.value) * 0.08;
      mat.uniforms.uTiltY.value += (targetTiltY - mat.uniforms.uTiltY.value) * 0.08;

      renderer?.render(scene, camera);
    };

    const resumeRaf = () => {
      if (!paused && inViewport && !raf) {
        lastDraw = 0;
        raf = requestAnimationFrame(tick);
      }
    };

    const onVis = () => {
      paused = document.hidden;
      if (paused) {
        cancelAnimationFrame(raf);
        raf = 0;
      } else {
        resumeRaf();
      }
    };

    const io =
      typeof IntersectionObserver !== 'undefined'
        ? new IntersectionObserver(
            (entries) => {
              inViewport = !!entries[0]?.isIntersecting;
              if (inViewport) {
                resumeRaf();
              } else {
                cancelAnimationFrame(raf);
                raf = 0;
              }
            },
            { threshold: 0.01 }
          )
        : null;
    io?.observe(container);

    const onResize = () => {
      if (!renderer || !container) return;
      const rw = container.clientWidth || 390;
      const rh = container.clientHeight || 844;
      renderer.setSize(rw, rh);
      mat.uniforms.uAspect.value = rw / Math.max(1, rh);
    };

    document.addEventListener('visibilitychange', onVis);
    window.addEventListener('resize', onResize);
    resumeRaf();

    return () => {
      io?.disconnect();
      cancelAnimationFrame(raf);
      window.removeEventListener('pointermove', onPointer);
      document.removeEventListener('visibilitychange', onVis);
      window.removeEventListener('resize', onResize);
      geo.dispose();
      mat.dispose();
      renderer?.dispose();
      if (renderer && renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [coverProgressRef, reducedMotion]);

  if (reducedMotion || webglUnsupported) {
    // Crisp SVG tactile cover light & thread fallback when WebGL is disabled
    return (
      <div
        aria-hidden="true"
        style={{
          position: 'absolute',
          inset: 0,
          pointerEvents: 'none',
          zIndex: 3,
          overflow: 'hidden',
        }}
      >
        <svg viewBox="0 0 390 844" preserveAspectRatio="none" style={{ width: '100%', height: '100%' }}>
          <defs>
            <linearGradient id="coverSunBeam" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#fff7e2" stopOpacity="0.22" />
              <stop offset="48%" stopColor="#f2d590" stopOpacity="0.06" />
              <stop offset="100%" stopColor="#efe9db" stopOpacity="0" />
            </linearGradient>
          </defs>
          <polygon points="0,0 240,0 390,460 390,844 120,844 0,340" fill="url(#coverSunBeam)" />
        </svg>
      </div>
    );
  }

  return (
    <div
      ref={hostRef}
      aria-hidden="true"
      style={{
        position: 'absolute',
        inset: 0,
        pointerEvents: 'none',
        zIndex: 3,
      }}
    />
  );
}
