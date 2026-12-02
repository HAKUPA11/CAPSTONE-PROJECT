/**
 * HeartModel3D.jsx - Interactive 3D Human Heart viewer using Three.js.
 * Loads `/models/heart.glb` with transparent background so it sits cleanly
 * in the hero section of the home page, with auto-centering, auto-scaling,
 * smooth Y-axis rotation, and drag-to-rotate OrbitControls.
 */
import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { useLanguage } from '@/context/LanguageContext';

export default function HeartModel3D() {
  const containerRef = useRef(null);
  const { t } = useLanguage();
  const [status, setStatus] = useState('loading'); // 'loading' | 'ready' | 'error'

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return undefined;

    let frameId = 0;
    let disposed = false;
    let renderer;
    let controls;
    let scene;
    let resizeObserver;

    try {
      const width = container.clientWidth || 320;
      const height = container.clientHeight || 340;

      scene = new THREE.Scene();

      const camera = new THREE.PerspectiveCamera(40, width / height, 0.1, 100);
      camera.position.set(0, 0.1, 4.4);

      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      renderer.setSize(width, height);
      renderer.setClearColor(0x000000, 0);
      renderer.outputColorSpace = THREE.SRGBColorSpace;
      container.appendChild(renderer.domElement);

      // Balanced medical-grade lighting
      scene.add(new THREE.AmbientLight(0xffffff, 1.5));

      const keyLight = new THREE.DirectionalLight(0xffffff, 2.3);
      keyLight.position.set(4, 5, 5);
      scene.add(keyLight);

      const fillLight = new THREE.DirectionalLight(0xffdfe3, 1.1);
      fillLight.position.set(-4, -2, 3);
      scene.add(fillLight);

      const rimLight = new THREE.PointLight(0x7aa8ff, 1.4);
      rimLight.position.set(-3, 2, -4);
      scene.add(rimLight);

      controls = new OrbitControls(camera, renderer.domElement);
      controls.enablePan = false;
      controls.enableZoom = false; // Keep page scroll smooth over the hero banner
      controls.enableRotate = true;
      controls.enableDamping = true;
      controls.dampingFactor = 0.06;

      const pivot = new THREE.Group();
      scene.add(pivot);

      const loader = new GLTFLoader();
      loader.load(
        '/models/heart.glb',
        (gltf) => {
          if (disposed) return;
          const model = gltf.scene;

          // Compute bounding box so any GLB coordinate scale is normalized and centered
          const box = new THREE.Box3().setFromObject(model);
          const size = new THREE.Vector3();
          const center = new THREE.Vector3();
          box.getSize(size);
          box.getCenter(center);

          const maxDim = Math.max(size.x, size.y, size.z) || 1;
          const scale = 2.6 / maxDim;
          model.scale.setScalar(scale);
          model.position.set(-center.x * scale, -center.y * scale, -center.z * scale);

          pivot.add(model);
          setStatus('ready');
        },
        undefined,
        () => {
          if (!disposed) setStatus('error');
        }
      );

      const prefersReducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
      const clock = new THREE.Clock();

      const animate = () => {
        if (disposed) return;
        frameId = requestAnimationFrame(animate);
        const delta = Math.min(clock.getDelta(), 0.05);
        if (!prefersReducedMotion) {
          pivot.rotation.y += delta * 0.45;
        }
        controls.update();
        renderer.render(scene, camera);
      };
      animate();

      resizeObserver = new ResizeObserver((entries) => {
        if (disposed || !entries.length) return;
        const { width: w, height: h } = entries[0].contentRect;
        if (w > 0 && h > 0) {
          camera.aspect = w / h;
          camera.updateProjectionMatrix();
          renderer.setSize(w, h);
        }
      });
      resizeObserver.observe(container);
    } catch {
      setStatus('error');
    }

    return () => {
      disposed = true;
      if (frameId) cancelAnimationFrame(frameId);
      resizeObserver?.disconnect();
      controls?.dispose();
      if (scene) {
        scene.traverse((obj) => {
          if (obj.geometry) obj.geometry.dispose();
          if (obj.material) {
            const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
            mats.forEach((m) => m.dispose());
          }
        });
      }
      if (renderer) {
        renderer.dispose();
        renderer.domElement?.remove();
      }
    };
  }, []);

  if (status === 'error') return null;

  return (
    <div className="hero-heart" aria-label={t('home.heartAlt')}>
      <div className="hero-heart-stage" ref={containerRef}>
        {status === 'loading' && (
          <div className="hero-heart-loading" role="status">
            <span className="spinner" aria-hidden="true" />
            <span>{t('home.heartLoading')}</span>
          </div>
        )}
      </div>
      <span className="hero-heart-badge">{t('home.heartHint')}</span>
    </div>
  );
}
