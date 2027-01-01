import { useEffect, useRef } from "react";

export default function ThreeHeroCanvas() {
  const containerRef = useRef(null);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return undefined;
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches) return undefined;
    // Skip heavy 3D WebGL on mobile viewports or Save-Data to keep LCP/TBT fast
    if (window.innerWidth < 768) return undefined;
    if (navigator.connection?.saveData) return undefined;

    let disposed = false;
    let rafId = 0;
    let idleId = 0;
    let timerId = 0;
    let renderer;
    let onResize;
    let onMove;

    const loadThree = () => {
      if (disposed || !containerRef.current) return;
      import("three")
      .then((THREE) => {
        if (disposed || !containerRef.current) return;

        const width = el.clientWidth || 1280;
        const height = el.clientHeight || 680;

        const scene = new THREE.Scene();
        const camera = new THREE.PerspectiveCamera(50, width / height, 0.1, 100);
        camera.position.set(0, 0, 7.5);

        renderer = new THREE.WebGLRenderer({
          alpha: true,
          antialias: true,
          powerPreference: "high-performance",
        });
        renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
        renderer.setSize(width, height);
        renderer.setClearColor(0x000000, 0);
        el.appendChild(renderer.domElement);

        const group = new THREE.Group();
        group.position.set(1.6, 0.1, 0);
        scene.add(group);

        // Primary 10% Accent Indigo wireframe icosahedron
        const icoGeo = new THREE.IcosahedronGeometry(2.15, 1);
        const icoMat = new THREE.MeshBasicMaterial({
          color: 0x6366f1,
          wireframe: true,
          transparent: true,
          opacity: 0.24,
        });
        const ico = new THREE.Mesh(icoGeo, icoMat);
        group.add(ico);

        // Inner Cyan orbital core
        const innerGeo = new THREE.OctahedronGeometry(1.05, 0);
        const innerMat = new THREE.MeshBasicMaterial({
          color: 0x06b6d4,
          wireframe: true,
          transparent: true,
          opacity: 0.28,
        });
        const inner = new THREE.Mesh(innerGeo, innerMat);
        group.add(inner);

        // Crisp subtle particle starfield
        const count = 420;
        const positions = new Float32Array(count * 3);
        const colors = new Float32Array(count * 3);
        const cIndigo = new THREE.Color(0x818cf8);
        const cCyan = new THREE.Color(0x22d3ee);
        const cWhite = new THREE.Color(0xe2e8f0);

        for (let i = 0; i < count; i++) {
          const i3 = i * 3;
          positions[i3] = (Math.random() - 0.5) * 14;
          positions[i3 + 1] = (Math.random() - 0.5) * 8;
          positions[i3 + 2] = (Math.random() - 0.5) * 8;
          const pick = i % 5 === 0 ? cCyan : i % 3 === 0 ? cIndigo : cWhite;
          colors[i3] = pick.r;
          colors[i3 + 1] = pick.g;
          colors[i3 + 2] = pick.b;
        }
        const pGeo = new THREE.BufferGeometry();
        pGeo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
        pGeo.setAttribute("color", new THREE.BufferAttribute(colors, 3));
        const pMat = new THREE.PointsMaterial({
          size: 0.048,
          vertexColors: true,
          transparent: true,
          opacity: 0.65,
          depthWrite: false,
        });
        const points = new THREE.Points(pGeo, pMat);
        scene.add(points);

        // Subtle orbital ring
        const ringGeo = new THREE.TorusGeometry(2.9, 0.008, 8, 96);
        const ringMat = new THREE.MeshBasicMaterial({
          color: 0x38bdf8,
          transparent: true,
          opacity: 0.22,
        });
        const ring = new THREE.Mesh(ringGeo, ringMat);
        ring.rotation.x = Math.PI * 0.36;
        ring.rotation.y = Math.PI * 0.14;
        group.add(ring);

        let targetX = 0;
        let targetY = 0;
        onMove = (e) => {
          targetX = (e.clientX / window.innerWidth - 0.5) * 0.9;
          targetY = (e.clientY / window.innerHeight - 0.5) * 0.6;
        };
        window.addEventListener("pointermove", onMove, { passive: true });

        onResize = () => {
          if (!el || !renderer) return;
          const w = el.clientWidth || 1280;
          const h = el.clientHeight || 680;
          camera.aspect = w / h;
          camera.updateProjectionMatrix();
          renderer.setSize(w, h);
        };
        window.addEventListener("resize", onResize, { passive: true });

        const clock = new THREE.Clock();
        const animate = () => {
          if (disposed) return;
          rafId = requestAnimationFrame(animate);
          const t = clock.getElapsedTime();
          ico.rotation.y = t * 0.12 + targetX * 0.35;
          ico.rotation.x = t * 0.07 + targetY * 0.25;
          inner.rotation.y = -t * 0.24;
          inner.rotation.z = t * 0.14;
          ring.rotation.z = t * 0.08;
          points.rotation.y = t * 0.018 + targetX * 0.08;
          points.rotation.x = targetY * 0.05;
          group.position.x = window.innerWidth >= 1024 ? 1.85 : 0;
          renderer.render(scene, camera);
        };
        animate();

        el._cleanupThree = () => {
          icoGeo.dispose();
          icoMat.dispose();
          innerGeo.dispose();
          innerMat.dispose();
          ringGeo.dispose();
          ringMat.dispose();
          pGeo.dispose();
          pMat.dispose();
        };
      })
      .catch(() => {
        // Gracefully skip WebGL if unavailable
      });
    };

    // Defer WebGL initialization until after initial paint to protect LCP & TBT
    if (typeof window.requestIdleCallback === "function") {
      idleId = window.requestIdleCallback(loadThree, { timeout: 1500 });
    } else {
      timerId = window.setTimeout(loadThree, 700);
    }

    return () => {
      disposed = true;
      cancelAnimationFrame(rafId);
      if (idleId && typeof window.cancelIdleCallback === "function") {
        window.cancelIdleCallback(idleId);
      }
      if (timerId) window.clearTimeout(timerId);
      if (onMove) window.removeEventListener("pointermove", onMove);
      if (onResize) window.removeEventListener("resize", onResize);
      if (el._cleanupThree) el._cleanupThree();
      if (renderer) {
        renderer.dispose();
        if (renderer.domElement?.parentNode === el) {
          el.removeChild(renderer.domElement);
        }
      }
    };
  }, []);

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 overflow-hidden opacity-90"
    />
  );
}
