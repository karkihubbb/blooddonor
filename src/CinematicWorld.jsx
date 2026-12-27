import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

export default function CinematicWorld() {
  const hostRef = useRef(null);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return undefined;

    let renderer;
    let frame = 0;
    let disposed = false;
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    try {
      const scene = new THREE.Scene();
      scene.background = new THREE.Color('#f4efeb');
      scene.fog = new THREE.Fog('#f4efeb', 12, 29);

      const camera = new THREE.PerspectiveCamera(38, 1, 0.1, 80);
      camera.position.set(0, 1.2, 9.5);
      camera.lookAt(0, -0.15, -3.2);

      renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true, powerPreference: 'high-performance' });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
      renderer.outputColorSpace = THREE.SRGBColorSpace;
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 1.05;
      renderer.shadowMap.enabled = true;
      renderer.shadowMap.type = THREE.PCFSoftShadowMap;
      renderer.setClearColor('#f4efeb', 0);
      renderer.domElement.setAttribute('aria-hidden', 'true');
      host.appendChild(renderer.domElement);

      const world = new THREE.Group();
      scene.add(world);

      scene.add(new THREE.HemisphereLight('#ffffff', '#d9c9c4', 1.35));
      const key = new THREE.DirectionalLight('#fff8f5', 2.3);
      key.position.set(-4, 8, 6);
      key.castShadow = true;
      key.shadow.mapSize.set(1024, 1024);
      key.shadow.camera.near = 0.5;
      key.shadow.camera.far = 25;
      key.shadow.bias = -0.00015;
      scene.add(key);

      const rim = new THREE.DirectionalLight('#d7193f', 1.15);
      rim.position.set(5, 3, -5);
      scene.add(rim);

      const warmFill = new THREE.PointLight('#ffd5d8', 26, 18, 2);
      warmFill.position.set(-2.5, 1.5, 1.5);
      scene.add(warmFill);

      const redGlow = new THREE.PointLight('#d31339', 38, 9, 2);
      redGlow.position.set(0, -0.6, -0.2);
      scene.add(redGlow);

      const ivory = new THREE.MeshPhysicalMaterial({ color: '#f7f3ef', roughness: 0.24, metalness: 0.08, clearcoat: 0.45 });
      const pearl = new THREE.MeshPhysicalMaterial({ color: '#e7dfdc', roughness: 0.3, metalness: 0.18, clearcoat: 0.35 });
      const crimson = new THREE.MeshPhysicalMaterial({ color: '#a80d2b', roughness: 0.2, metalness: 0.18, clearcoat: 1, clearcoatRoughness: 0.06 });
      const redGlass = new THREE.MeshPhysicalMaterial({
        color: '#c41337', roughness: 0.09, metalness: 0.08, transmission: 0.42,
        thickness: 1.1, ior: 1.33, clearcoat: 1, clearcoatRoughness: 0.035,
        transparent: true, opacity: 0.98
      });
      const innerRed = new THREE.MeshPhysicalMaterial({ color: '#e21d48', emissive: '#70051e', emissiveIntensity: 0.38, roughness: 0.22, metalness: 0.08 });

      // Reflective architectural floor and a raised circular stage.
      const floor = new THREE.Mesh(new THREE.PlaneGeometry(34, 34), new THREE.MeshPhysicalMaterial({ color: '#eee8e4', roughness: 0.26, metalness: 0.08 }));
      floor.rotation.x = -Math.PI / 2;
      floor.position.set(0, -2.45, -6);
      floor.receiveShadow = true;
      world.add(floor);

      const stage = new THREE.Mesh(new THREE.CylinderGeometry(1.2, 1.36, 0.24, 96), ivory);
      stage.position.set(0, -2.28, -0.35);
      stage.castShadow = true;
      stage.receiveShadow = true;
      world.add(stage);

      const stageLine = new THREE.Mesh(new THREE.TorusGeometry(1.25, 0.018, 12, 100), crimson);
      stageLine.rotation.x = Math.PI / 2;
      stageLine.position.set(0, -2.14, -0.35);
      world.add(stageLine);

      // Monumental elliptical frames establish a deep architectural vanishing point.
      const corridor = new THREE.Group();
      world.add(corridor);
      for (let i = 0; i < 5; i += 1) {
        const frame = new THREE.Mesh(
          new THREE.TorusGeometry(1, 0.045 + (i === 0 ? 0.012 : 0), 18, 128),
          i % 2 === 0 ? ivory : pearl
        );
        frame.scale.set(3.35 - i * 0.19, 4.1 - i * 0.22, 1);
        frame.position.set(0, 0.35, -2.4 - i * 2.65);
        frame.castShadow = true;
        frame.receiveShadow = true;
        corridor.add(frame);

        const crown = new THREE.Mesh(new THREE.BoxGeometry(6.8 - i * 0.35, 0.075, 0.11), i % 2 === 0 ? crimson : pearl);
        crown.position.set(0, 4.47 - i * 0.22, -2.4 - i * 2.65);
        corridor.add(crown);
      }

      // Structural fins and narrow red inlays create scale and perspective.
      for (const side of [-1, 1]) {
        for (let i = 0; i < 4; i += 1) {
          const pillar = new THREE.Mesh(new THREE.BoxGeometry(0.16, 5.15 - i * 0.18, 0.2), i === 0 ? crimson : ivory);
          pillar.position.set(side * (3.15 - i * 0.14), 0.08, -0.7 - i * 2.55);
          pillar.castShadow = true;
          pillar.receiveShadow = true;
          corridor.add(pillar);

          const inlay = new THREE.Mesh(new THREE.BoxGeometry(0.025, 4.8 - i * 0.16, 0.215), pearl);
          inlay.position.set(side * (3.03 - i * 0.14), 0.08, -0.7 - i * 2.55);
          corridor.add(inlay);
        }
      }

      // The hero is a true lathed glass form, not a particle or a sphere.
      const dropGroup = new THREE.Group();
      dropGroup.position.set(0, -0.18, -0.45);
      world.add(dropGroup);
      const profile = [
        new THREE.Vector2(0.018, -1.34), new THREE.Vector2(0.34, -1.28),
        new THREE.Vector2(0.66, -1.02), new THREE.Vector2(0.86, -0.62),
        new THREE.Vector2(0.84, -0.14), new THREE.Vector2(0.66, 0.34),
        new THREE.Vector2(0.38, 0.78), new THREE.Vector2(0.12, 1.16),
        new THREE.Vector2(0.012, 1.38)
      ];
      const drop = new THREE.Mesh(new THREE.LatheGeometry(profile, 96), redGlass);
      drop.castShadow = true;
      drop.receiveShadow = true;
      dropGroup.add(drop);

      const inner = new THREE.Mesh(new THREE.SphereGeometry(0.47, 48, 36), innerRed);
      inner.scale.set(0.78, 1.05, 0.78);
      inner.position.set(0, -0.34, 0.015);
      dropGroup.add(inner);

      const halo = new THREE.Mesh(new THREE.TorusGeometry(1.46, 0.018, 16, 160), new THREE.MeshPhysicalMaterial({ color: '#d21b40', metalness: 0.68, roughness: 0.18, emissive: '#450414', emissiveIntensity: 0.24 }));
      halo.rotation.x = Math.PI / 2.6;
      halo.rotation.y = -0.2;
      halo.position.set(0, -0.08, -0.45);
      world.add(halo);

      const orbit = new THREE.Mesh(new THREE.TorusGeometry(1.72, 0.009, 10, 160), new THREE.MeshPhysicalMaterial({ color: '#fffdfb', metalness: 0.78, roughness: 0.14 }));
      orbit.rotation.x = Math.PI / 2.15;
      orbit.rotation.z = 0.35;
      orbit.position.copy(halo.position);
      world.add(orbit);

      // Two long, restrained glass ribbons add a cinematic foreground-to-background path.
      for (let i = 0; i < 2; i += 1) {
        const points = [];
        for (let j = 0; j <= 28; j += 1) {
          const t = j / 28;
          const angle = t * Math.PI * 2.25 + i * Math.PI;
          const radius = 1.55 + t * 0.55;
          points.push(new THREE.Vector3(Math.cos(angle) * radius, -0.12 + t * 1.7, -0.45 - t * 1.3));
        }
        const curve = new THREE.CatmullRomCurve3(points);
        const ribbon = new THREE.Mesh(new THREE.TubeGeometry(curve, 100, 0.014, 8, false), i === 0 ? crimson : pearl);
        ribbon.castShadow = true;
        world.add(ribbon);
      }

      // Fine floor guides draw the eye toward the vanishing point.
      for (let i = -5; i <= 5; i += 1) {
        const guide = new THREE.Mesh(new THREE.BoxGeometry(0.012, 0.012, 20), new THREE.MeshBasicMaterial({ color: i === 0 ? '#c31a3b' : '#cfc3bf', transparent: true, opacity: i === 0 ? 0.65 : 0.38 }));
        guide.position.set(i * 0.47, -2.425, -7);
        world.add(guide);
      }

      const resize = () => {
        if (!host || disposed) return;
        const width = Math.max(host.clientWidth, 1);
        const height = Math.max(host.clientHeight, 1);
        camera.aspect = width / height;
        camera.updateProjectionMatrix();
        renderer.setSize(width, height, false);
      };
      resize();
      const observer = new ResizeObserver(resize);
      observer.observe(host);

      let context;
      if (!reducedMotion) {
        context = gsap.context(() => {
          gsap.fromTo('.hero-copy .eyebrow', { clipPath: 'inset(0 100% 0 0)' }, { clipPath: 'inset(0 0 0 0)', duration: 0.85, ease: 'power3.out' });
          gsap.fromTo('.hero h1', { clipPath: 'inset(0 0 100% 0)', y: 34 }, { clipPath: 'inset(0 0 0 0)', y: 0, duration: 1.15, delay: 0.1, ease: 'power4.out' });
          gsap.fromTo('.hero-intro,.hero-actions,.hero-proof', { clipPath: 'inset(100% 0 0 0)', y: 22 }, { clipPath: 'inset(0 0 0 0)', y: 0, duration: 0.8, delay: 0.24, stagger: 0.12, ease: 'power3.out' });
          gsap.fromTo('.hero-awareness', { clipPath: 'inset(0 0 100% 0)', y: 38 }, { clipPath: 'inset(0 0 0 0)', y: 0, duration: 1.05, delay: 0.18, ease: 'power3.out' });
          gsap.utils.toArray('.section-heading').forEach((element) => {
            gsap.fromTo(element, { clipPath: 'inset(0 0 100% 0)' }, { clipPath: 'inset(0 0 0 0)', duration: 0.9, ease: 'power2.out', scrollTrigger: { trigger: element, start: 'top 84%', toggleActions: 'play none none reverse' } });
          });
          gsap.fromTo('.donor-card', { y: 26, clipPath: 'inset(0 0 100% 0)' }, { y: 0, clipPath: 'inset(0 0 0 0)', duration: 0.72, stagger: 0.08, ease: 'power3.out', scrollTrigger: { trigger: '.donor-grid', start: 'top 82%', toggleActions: 'play none none reverse' } });
          gsap.fromTo('.awareness-grid article', { y: 34, clipPath: 'inset(0 0 100% 0)' }, { y: 0, clipPath: 'inset(0 0 0 0)', duration: 0.78, stagger: 0.1, ease: 'power3.out', scrollTrigger: { trigger: '.awareness-grid', start: 'top 82%', toggleActions: 'play none none reverse' } });
          gsap.to(dropGroup.rotation, { y: Math.PI * 0.72, z: 0.035, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: '+=1050', scrub: 1 } });
          gsap.to(camera.position, { x: -0.9, y: 0.9, z: 7.1, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: '+=1050', scrub: 1 } });
          gsap.to(corridor.rotation, { y: 0.075, ease: 'none', scrollTrigger: { trigger: '#about', start: 'top bottom', end: 'bottom top', scrub: 1 } });
          gsap.to(halo.rotation, { z: Math.PI * 0.55, ease: 'none', scrollTrigger: { trigger: '#awareness', start: 'top bottom', end: 'bottom top', scrub: 1 } });
        }, host);
      }

      const clock = new THREE.Clock();
      renderer.setAnimationLoop(() => {
        if (disposed) return;
        const elapsed = clock.getElapsedTime();
        if (!reducedMotion) {
          dropGroup.position.y = -0.18 + Math.sin(elapsed * 0.72) * 0.055;
          halo.rotation.y = -0.2 + elapsed * 0.12;
          orbit.rotation.y = 0.35 - elapsed * 0.08;
          warmFill.intensity = 22 + Math.sin(elapsed * 0.55) * 2;
        }
        renderer.render(scene, camera);
      });

      return () => {
        disposed = true;
        observer.disconnect();
        context?.revert();
        renderer?.setAnimationLoop(null);
        scene.traverse((item) => {
          if (item.geometry) item.geometry.dispose();
          if (item.material) {
            const materials = Array.isArray(item.material) ? item.material : [item.material];
            materials.forEach((material) => material.dispose());
          }
        });
        renderer?.dispose();
        renderer?.domElement.remove();
      };
    } catch (error) {
      console.warn('Cinematic 3D scene unavailable; keeping the page usable.', error);
      if (renderer) renderer.dispose();
    }

    return () => {
      disposed = true;
      if (renderer) {
        renderer.setAnimationLoop(null);
        renderer.dispose();
        renderer.domElement.remove();
      }
    };
  }, []);

  return <div className="cinematic-world" ref={hostRef} aria-hidden="true" />;
}
