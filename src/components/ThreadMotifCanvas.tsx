import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';

interface ThreadMotifCanvasProps {
  /** Overall page scroll progress [0..1] updated by the unified GSAP+Lenis clock. */
  scrollProgressRef: React.MutableRefObject<number>;
  /** Scroll velocity impulse updated by Lenis. */
  scrollVelocityRef: React.MutableRefObject<number>;
  /** Switches particle warmth from daylight marigold to twilight diya embers. */
  isNocturnal: boolean;
  /** Disables WebGL animation and renders a subtle static SVG ornament. */
  reducedMotion: boolean;
}

/**
 * Single purposeful Three.js motif layer:
 * renders a whisper-thin 3D braided kanku-gold thread ribbon along the margin
 * and 28 floating marigold / diya embers driven by the shared scroll clock.
 * Falls back cleanly to a static SVG crest if WebGL is unavailable or reduced motion is active.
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

    const width = container.clientWidth || 390;
    const height = container.clientHeight || 780;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
    renderer.setSize(width, height);
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    renderer.domElement.style.display = 'block';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 30);
    camera.position.set(0, 0, 6);

    // 1) Delicate twin braided threads (kanku red + antique gold) whispering along viewport side
    const segs = 64;
    const buildThreadGeo = (phaseOffset: number) => {
      const pts: THREE.Vector3[] = [];
      for (let i = 0; i <= segs; i++) {
        const t = i / segs;
        const y = 3.2 - t * 6.4;
        const x = 1.48 + Math.sin(t * Math.PI * 3.0 + phaseOffset) * 0.065;
        const z = Math.cos(t * Math.PI * 3.0 + phaseOffset) * 0.065;
        pts.push(new THREE.Vector3(x, y, z));
      }
      return new THREE.BufferGeometry().setFromPoints(pts);
    };

    const redMat = new THREE.LineBasicMaterial({
      color: new THREE.Color('#b83227'),
      transparent: true,
      opacity: 0.32,
    });
    const goldMat = new THREE.LineBasicMaterial({
      color: new THREE.Color('#df8b25'),
      transparent: true,
      opacity: 0.36,
    });

    const redLine = new THREE.Line(buildThreadGeo(0), redMat);
    const goldLine = new THREE.Line(buildThreadGeo(Math.PI), goldMat);
    scene.add(redLine, goldLine);

    // 2) 28 floating marigold motes / nocturnal diya embers
    const moteCount = 28;
    const positions = new Float32Array(moteCount * 3);
    const seeds = new Float32Array(moteCount);
    for (let i = 0; i < moteCount; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 3.8;
      positions[i * 3 + 1] = (Math.random() - 0.5) * 6.0;
      positions[i * 3 + 2] = (Math.random() - 0.5) * 1.4;
      seeds[i] = Math.random() * Math.PI * 2;
    }

    const moteGeo = new THREE.BufferGeometry();
    moteGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));

    const moteMat = new THREE.PointsMaterial({
      color: new THREE.Color('#df8b25'),
      size: 0.055,
      transparent: true,
      opacity: 0.55,
      depthWrite: false,
    });
    const motes = new THREE.Points(moteGeo, moteMat);
    scene.add(motes);

    const dayColor = new THREE.Color('#df8b25');
    const nightColor = new THREE.Color('#ffbe5c');

    let rafId = 0;
    let paused = document.hidden;
    let lastTime = performance.now();

    const updateThreadCurve = (line: THREE.Line, phase: number, scrollP: number, vel: number) => {
      const attr = line.geometry.getAttribute('position') as THREE.BufferAttribute;
      for (let i = 0; i <= segs; i++) {
        const t = i / segs;
        const twist = t * Math.PI * 4.5 + scrollP * 5.0 + phase;
        const amp = 0.045 + Math.min(0.06, Math.abs(vel) * 0.0025);
        attr.setX(i, 1.46 + Math.sin(twist) * amp);
        attr.setZ(i, Math.cos(twist) * amp);
      }
      attr.needsUpdate = true;
    };

    const tick = (now: number) => {
      if (paused) return;
      const dt = Math.min(0.05, (now - lastTime) * 0.001);
      lastTime = now;

      const sp = scrollProgressRef.current;
      const vel = scrollVelocityRef.current;
      const night = nocturnalRef.current;

      moteMat.color.lerp(night ? nightColor : dayColor, 0.05);
      moteMat.opacity = night ? 0.68 : 0.42;
      redMat.opacity = night ? 0.24 : 0.34;
      goldMat.opacity = night ? 0.48 : 0.32;

      updateThreadCurve(redLine, now * 0.0008, sp, vel);
      updateThreadCurve(goldLine, now * 0.0008 + Math.PI, sp, vel);

      const posAttr = moteGeo.getAttribute('position') as THREE.BufferAttribute;
      const driftDir = night ? 1 : -0.4; // Diya embers gently rise at night
      for (let i = 0; i < moteCount; i++) {
        let y = posAttr.getY(i) + dt * 0.14 * driftDir - vel * dt * 0.02;
        const x = posAttr.getX(i) + Math.sin(now * 0.0009 + seeds[i]) * dt * 0.08;
        if (y > 3.1) y = -3.1;
        if (y < -3.1) y = 3.1;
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
      document.removeEventListener('visibilitychange', onVisibility);
      window.removeEventListener('resize', onResize);
      redLine.geometry.dispose();
      goldLine.geometry.dispose();
      redMat.dispose();
      goldMat.dispose();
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

  // Static lightweight SVG fallback when WebGL is unavailable or reduced motion is enabled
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
        <div style={{ width: '100%', maxWidth: 480, position: 'relative' }}>
          <svg
            viewBox="0 0 24 800"
            preserveAspectRatio="none"
            style={{
              position: 'absolute',
              right: 8,
              top: '12%',
              height: '76%',
              width: 10,
              opacity: isNocturnal ? 0.45 : 0.3,
            }}
          >
            <path
              d="M12 0 C18 80, 6 160, 12 240 C18 320, 6 400, 12 480 C18 560, 6 640, 12 800"
              fill="none"
              stroke="#b83227"
              strokeWidth="1.5"
            />
            <path
              d="M12 0 C6 80, 18 160, 12 240 C6 320, 18 400, 12 480 C6 560, 18 640, 12 800"
              fill="none"
              stroke="#df8b25"
              strokeWidth="1.2"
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
      <div ref={mountRef} style={{ width: '100%', maxWidth: 480, height: '100%' }} />
    </div>
  );
}
