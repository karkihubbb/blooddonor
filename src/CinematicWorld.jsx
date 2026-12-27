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
    let observer;
    let context;
    let disposed = false;
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    try {
      const scene = new THREE.Scene();
      scene.background = new THREE.Color('#f4efeb');
      scene.fog = new THREE.FogExp2('#f4efeb', 0.018);

      const camera = new THREE.PerspectiveCamera(36, 1, 0.1, 100);
      camera.position.set(0.35, 1.15, 10.8);
      camera.lookAt(0.65, -0.15, -3.2);

      renderer = new THREE.WebGLRenderer({
        alpha: true,
        antialias: true,
        powerPreference: 'high-performance'
      });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
      renderer.outputColorSpace = THREE.SRGBColorSpace;
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 1.12;
      renderer.shadowMap.enabled = true;
      renderer.shadowMap.type = THREE.PCFSoftShadowMap;
      renderer.setClearColor('#f4efeb', 0);
      renderer.domElement.setAttribute('aria-hidden', 'true');
      host.appendChild(renderer.domElement);

      const world = new THREE.Group();
      scene.add(world);

      const ivory = new THREE.MeshPhysicalMaterial({
        color: '#f7f3ef', roughness: 0.28, metalness: 0.06, clearcoat: 0.35
      });
      const limestone = new THREE.MeshPhysicalMaterial({
        color: '#e4dad5', roughness: 0.42, metalness: 0.04
      });
      const crimson = new THREE.MeshPhysicalMaterial({
        color: '#a90e30', roughness: 0.2, metalness: 0.22,
        clearcoat: 1, clearcoatRoughness: 0.055
      });
      const glass = new THREE.MeshPhysicalMaterial({
        color: '#c5153b', roughness: 0.085, metalness: 0.08,
        transmission: 0.34, thickness: 1.1, ior: 1.34,
        clearcoat: 1, clearcoatRoughness: 0.035,
        transparent: true, opacity: 0.98
      });
      const pearlMetal = new THREE.MeshStandardMaterial({
        color: '#fffaf7', metalness: 0.72, roughness: 0.2
      });
      const darkRed = new THREE.MeshStandardMaterial({
        color: '#6f0a22', metalness: 0.35, roughness: 0.28
      });

      scene.add(new THREE.HemisphereLight('#ffffff', '#bca9a5', 1.55));
      const key = new THREE.DirectionalLight('#fff8f2', 3.1);
      key.position.set(-5, 9, 6);
      key.castShadow = true;
      key.shadow.mapSize.set(1536, 1536);
      key.shadow.camera.near = 0.5;
      key.shadow.camera.far = 32;
      key.shadow.bias = -0.00012;
      scene.add(key);

      const rim = new THREE.DirectionalLight('#e21a45', 1.65);
      rim.position.set(6, 4, -7);
      scene.add(rim);

      const warm = new THREE.PointLight('#ffe1d9', 36, 22, 2);
      warm.position.set(-3.4, 2.4, 1.8);
      scene.add(warm);
      const redBounce = new THREE.PointLight('#c20e35', 44, 12, 2);
      redBounce.position.set(1.8, -0.2, -3.2);
      scene.add(redBounce);

      // Full-scale architectural shell: polished floor, side walls and ceiling.
      const floor = new THREE.Mesh(
        new THREE.PlaneGeometry(28, 36),
        new THREE.MeshPhysicalMaterial({ color: '#eae3df', roughness: 0.22, metalness: 0.08 })
      );
      floor.rotation.x = -Math.PI / 2;
      floor.position.set(0, -2.5, -7);
      floor.receiveShadow = true;
      world.add(floor);

      // A shallow liquid-glass basin sits flush with the polished floor.
      // Its shader creates broad, restrained concentric ripples rather than particle effects.
      const rippleUniforms = {
        uTime: { value: 0 },
        uStrength: { value: 0.22 },
        uScroll: { value: 0 }
      };
      const rippleMaterial = new THREE.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        uniforms: rippleUniforms,
        vertexShader: `
          varying vec2 vUv;
          varying float vWave;
          uniform float uTime;
          uniform float uStrength;
          uniform float uScroll;
          void main() {
            vUv = uv;
            vec3 p = position;
            float d = length(p.xy);
            float waveA = sin(d * 5.2 - uTime * 1.45) * 0.035;
            float waveB = sin(d * 9.0 - uTime * 1.05 + 0.8) * 0.012;
            float swell = sin(p.x * 1.3 + uTime * 0.34) * 0.018;
            p.z += (waveA + waveB + swell) * uStrength * (1.0 + uScroll * 1.2);
            vWave = waveA + waveB;
            gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
          }
        `,
        fragmentShader: `
          varying vec2 vUv;
          varying float vWave;
          uniform float uTime;
          uniform float uScroll;
          void main() {
            vec2 centered = vUv - 0.5;
            float edge = smoothstep(0.5, 0.12, length(centered));
            float bands = 0.5 + 0.5 * sin(length(centered) * 78.0 - uTime * 1.4);
            float sheen = smoothstep(0.25, 0.85, bands) * 0.14;
            vec3 deep = vec3(0.28, 0.012, 0.055);
            vec3 light = vec3(0.86, 0.20, 0.31);
            vec3 color = mix(deep, light, bands * 0.32 + sheen);
            float alpha = edge * (0.20 + sheen + abs(vWave) * 1.4) * (0.72 + uScroll * 0.2);
            gl_FragColor = vec4(color, alpha);
          }
        `
      });
      const liquidBasin = new THREE.Mesh(new THREE.PlaneGeometry(8.8, 8.8, 120, 120), rippleMaterial);
      liquidBasin.rotation.x = -Math.PI / 2;
      liquidBasin.position.set(0.65, -2.455, -1.15);
      world.add(liquidBasin);

      const rippleRings = [];
      for (let i = 0; i < 4; i += 1) {
        const ringMaterial = new THREE.MeshBasicMaterial({
          color: i % 2 ? '#d52a4b' : '#fff2ed',
          transparent: true,
          opacity: 0.17 - i * 0.025,
          depthWrite: false
        });
        const ring = new THREE.Mesh(new THREE.TorusGeometry(1.0 + i * 0.12, 0.012, 8, 128), ringMaterial);
        ring.rotation.x = Math.PI / 2;
        ring.position.set(0.65, -2.438 + i * 0.001, -1.15);
        world.add(ring);
        rippleRings.push(ring);
      }

      const ceiling = new THREE.Mesh(new THREE.PlaneGeometry(13, 31), ivory);
      ceiling.rotation.x = Math.PI / 2;
      ceiling.position.set(0, 4.9, -7);
      world.add(ceiling);

      for (const side of [-1, 1]) {
        const wall = new THREE.Mesh(
          new THREE.PlaneGeometry(31, 7.4),
          limestone
        );
        wall.rotation.y = side < 0 ? Math.PI / 2 : -Math.PI / 2;
        wall.position.set(side * 6.4, 1.1, -7);
        wall.receiveShadow = true;
        world.add(wall);

        // Deep wall reveals and vertical pilasters create a real sense of scale.
        for (let i = 0; i < 6; i += 1) {
          const z = 1.2 - i * 4.25;
          const pier = new THREE.Mesh(
            new THREE.BoxGeometry(0.28, 6.9, 0.42),
            i === 0 ? crimson : ivory
          );
          pier.position.set(side * 5.95, 0.92, z);
          pier.castShadow = true;
          pier.receiveShadow = true;
          world.add(pier);

          const reveal = new THREE.Mesh(
            new THREE.BoxGeometry(0.055, 5.95, 0.48),
            pearlMetal
          );
          reveal.position.set(side * 5.78, 0.92, z);
          world.add(reveal);
        }
      }

      // Receding elliptical portals and ceiling coffers form the main cinematic perspective.
      const architecture = new THREE.Group();
      world.add(architecture);
      for (let i = 0; i < 7; i += 1) {
        const z = -1.5 - i * 2.75;
        const scale = 1 - i * 0.072;
        const arch = new THREE.Mesh(
          new THREE.TorusGeometry(1, i === 0 ? 0.085 : 0.06, 20, 144),
          i % 2 === 0 ? ivory : limestone
        );
        arch.scale.set(4.95 * scale, 3.72 * scale, 1);
        arch.position.set(0, 0.45, z);
        arch.castShadow = true;
        arch.receiveShadow = true;
        architecture.add(arch);

        const crown = new THREE.Mesh(
          new THREE.BoxGeometry(9.8 * scale, 0.09, 0.18),
          i % 2 === 0 ? crimson : pearlMetal
        );
        crown.position.set(0, 4.18 * scale, z);
        architecture.add(crown);

        const floorLine = new THREE.Mesh(
          new THREE.BoxGeometry(8.7 * scale, 0.025, 0.035),
          crimson
        );
        floorLine.position.set(0, -2.43, z);
        architecture.add(floorLine);
      }

      for (let i = 0; i < 11; i += 1) {
        const z = 0.2 - i * 2.55;
        const rib = new THREE.Mesh(
          new THREE.BoxGeometry(0.055, 0.08, 2.15),
          i % 3 === 0 ? pearlMetal : limestone
        );
        rib.position.set(0, 4.72, z);
        architecture.add(rib);
      }

      // Monumental side plinths and stepped platforms anchor the environment.
      for (const side of [-1, 1]) {
        for (let i = 0; i < 3; i += 1) {
          const plinth = new THREE.Mesh(
            new THREE.BoxGeometry(0.78 - i * 0.1, 0.34, 1.2 - i * 0.12),
            i === 0 ? ivory : limestone
          );
          plinth.position.set(side * (4.55 - i * 0.18), -2.27, -0.8 - i * 4.6);
          plinth.castShadow = true;
          plinth.receiveShadow = true;
          world.add(plinth);
          const inset = new THREE.Mesh(
            new THREE.BoxGeometry(0.8 - i * 0.1, 0.035, 1.22 - i * 0.12),
            crimson
          );
          inset.position.set(plinth.position.x, -2.08, plinth.position.z);
          world.add(inset);
        }
      }

      // Central dais with concentric machined rings.
      const dais = new THREE.Mesh(new THREE.CylinderGeometry(1.42, 1.58, 0.3, 112), ivory);
      dais.position.set(0.65, -2.29, -1.15);
      dais.castShadow = true;
      dais.receiveShadow = true;
      world.add(dais);

      const daisRing = new THREE.Mesh(new THREE.TorusGeometry(1.48, 0.025, 14, 128), crimson);
      daisRing.rotation.x = Math.PI / 2;
      daisRing.position.set(0.65, -2.11, -1.15);
      world.add(daisRing);

      // The hero is a sculpted glass droplet with a solid inner core.
      const hero = new THREE.Group();
      hero.position.set(0.65, -0.12, -1.15);
      hero.scale.setScalar(1.12);
      world.add(hero);

      const profile = [
        new THREE.Vector2(0.018, -1.42), new THREE.Vector2(0.3, -1.34),
        new THREE.Vector2(0.62, -1.1), new THREE.Vector2(0.86, -0.72),
        new THREE.Vector2(0.9, -0.25), new THREE.Vector2(0.74, 0.2),
        new THREE.Vector2(0.48, 0.62), new THREE.Vector2(0.22, 1.02),
        new THREE.Vector2(0.04, 1.4), new THREE.Vector2(0.012, 1.48)
      ];
      const drop = new THREE.Mesh(new THREE.LatheGeometry(profile, 112), glass);
      drop.castShadow = true;
      drop.receiveShadow = true;
      hero.add(drop);

      const core = new THREE.Mesh(new THREE.SphereGeometry(0.56, 56, 40), new THREE.MeshPhysicalMaterial({
        color: '#df2048', emissive: '#65051c', emissiveIntensity: 0.32,
        roughness: 0.24, metalness: 0.1, clearcoat: 0.75
      }));
      core.scale.set(0.78, 1.05, 0.78);
      core.position.set(0, -0.36, 0.02);
      hero.add(core);

      const halo = new THREE.Mesh(
        new THREE.TorusGeometry(1.62, 0.022, 16, 180),
        crimson
      );
      halo.rotation.x = Math.PI / 2.55;
      halo.rotation.y = -0.24;
      halo.position.set(0.65, -0.1, -1.15);
      world.add(halo);

      const orbit = new THREE.Mesh(
        new THREE.TorusGeometry(1.95, 0.012, 12, 180),
        pearlMetal
      );
      orbit.rotation.x = Math.PI / 2.2;
      orbit.rotation.z = 0.42;
      orbit.position.copy(halo.position);
      world.add(orbit);

      // A continuous crimson conduit winds through the architecture.
      const conduitPoints = [];
      for (let i = 0; i <= 100; i += 1) {
        const t = i / 100;
        conduitPoints.push(new THREE.Vector3(
          -4.25 + t * 8.5,
          1.65 + Math.sin(t * Math.PI * 4) * 0.34,
          0.5 - t * 18
        ));
      }
      const conduitCurve = new THREE.CatmullRomCurve3(conduitPoints);
      const conduit = new THREE.Mesh(
        new THREE.TubeGeometry(conduitCurve, 260, 0.045, 12, false),
        crimson
      );
      conduit.castShadow = true;
      world.add(conduit);

      // Foreground glass ribs add parallax and frame the central object.
      for (const side of [-1, 1]) {
        for (let i = 0; i < 3; i += 1) {
          const fin = new THREE.Mesh(
            new THREE.BoxGeometry(0.08, 5.1 - i * 0.3, 0.16),
            i === 0 ? crimson : pearlMetal
          );
          fin.position.set(side * (4.9 - i * 0.28), 0.12, 1.4 - i * 3.3);
          fin.rotation.z = side * -0.035;
          fin.castShadow = true;
          world.add(fin);
        }
      }

      // Floor inlays and subtle directional guides lead to the vanishing point.
      for (let i = -7; i <= 7; i += 1) {
        const guide = new THREE.Mesh(
          new THREE.BoxGeometry(0.012, 0.012, 25),
          new THREE.MeshBasicMaterial({
            color: i === 0 ? '#b20f31' : '#cfc3bf',
            transparent: true,
            opacity: i === 0 ? 0.58 : 0.27
          })
        );
        guide.position.set(i * 0.54, -2.475, -7);
        world.add(guide);
      }

      const resize = () => {
        if (disposed || !host) return;
        const width = Math.max(host.clientWidth, 1);
        const height = Math.max(host.clientHeight, 1);
        camera.aspect = width / height;
        camera.updateProjectionMatrix();
        renderer.setSize(width, height, false);
      };
      resize();
      observer = new ResizeObserver(resize);
      observer.observe(host);

      if (!reduceMotion) {
        context = gsap.context(() => {
          gsap.fromTo('.hero-copy .eyebrow',
            { clipPath: 'inset(0 100% 0 0)' },
            { clipPath: 'inset(0 0 0 0)', duration: 0.9, ease: 'power3.out' }
          );
          gsap.fromTo('.hero h1',
            { clipPath: 'inset(0 0 100% 0)', y: 38 },
            { clipPath: 'inset(0 0 0 0)', y: 0, duration: 1.15, delay: 0.1, ease: 'power4.out' }
          );
          gsap.fromTo('.hero-intro,.hero-actions,.hero-proof',
            { clipPath: 'inset(100% 0 0 0)', y: 24 },
            { clipPath: 'inset(0 0 0 0)', y: 0, duration: 0.82, delay: 0.24, stagger: 0.12, ease: 'power3.out' }
          );
          gsap.fromTo('.hero-awareness',
            { clipPath: 'inset(0 0 100% 0)', y: 36 },
            { clipPath: 'inset(0 0 0 0)', y: 0, duration: 1, delay: 0.2, ease: 'power3.out' }
          );

          gsap.utils.toArray('.section-heading').forEach((element) => {
            gsap.fromTo(element,
              { clipPath: 'inset(0 0 100% 0)' },
              {
                clipPath: 'inset(0 0 0 0)', duration: 0.85, ease: 'power2.out',
                scrollTrigger: { trigger: element, start: 'top 84%', toggleActions: 'play none none reverse' }
              }
            );
          });

          gsap.fromTo('.donor-card',
            { y: 28, clipPath: 'inset(0 0 100% 0)' },
            {
              y: 0, clipPath: 'inset(0 0 0 0)', duration: 0.72, stagger: 0.08, ease: 'power3.out',
              scrollTrigger: { trigger: '.donor-grid', start: 'top 82%', toggleActions: 'play none none reverse' }
            }
          );

          // Layered parallax: the near liquid, hero object and distant architecture move at different rates.
          gsap.to(rippleUniforms.uScroll, {
            value: 1, ease: 'none',
            scrollTrigger: { trigger: '.hero', start: 'top top', end: '+=1450', scrub: 1.2 }
          });
          gsap.to(liquidBasin.position, {
            z: -3.8, ease: 'none',
            scrollTrigger: { trigger: '.hero', start: 'top top', end: '+=1450', scrub: 1.2 }
          });
          gsap.to(rippleRings.map((ring) => ring.scale), {
            x: 2.35, y: 2.35, z: 2.35, ease: 'none',
            scrollTrigger: { trigger: '.hero', start: 'top top', end: '+=1200', scrub: 1.1 }
          });
          gsap.to(architecture.position, {
            z: -1.15, ease: 'none',
            scrollTrigger: { trigger: '.hero', start: 'top top', end: '+=1450', scrub: 1.25 }
          });
          gsap.to(conduit.position, {
            y: -0.72, ease: 'none',
            scrollTrigger: { trigger: '.hero', start: 'top top', end: '+=1450', scrub: 1.15 }
          });

          gsap.to(hero.rotation, {
            y: Math.PI * 0.82, z: 0.025, ease: 'none',
            scrollTrigger: { trigger: '.hero', start: 'top top', end: '+=1100', scrub: 1.15 }
          });
          gsap.to(camera.position, {
            x: -0.65, y: 0.95, z: 7.3, ease: 'none',
            scrollTrigger: { trigger: '.hero', start: 'top top', end: '+=1100', scrub: 1.15 }
          });
          gsap.to(architecture.rotation, {
            y: 0.045, ease: 'none',
            scrollTrigger: { trigger: '#about', start: 'top bottom', end: 'bottom top', scrub: 1 }
          });
          gsap.to(halo.rotation, {
            z: Math.PI * 0.52, ease: 'none',
            scrollTrigger: { trigger: '#awareness', start: 'top bottom', end: 'bottom top', scrub: 1 }
          });
        }, host);
      }

      const clock = new THREE.Clock();
      renderer.setAnimationLoop(() => {
        if (disposed) return;
        const elapsed = clock.getElapsedTime();
        if (!reduceMotion) {
          rippleUniforms.uTime.value = elapsed;
          rippleRings.forEach((ring, index) => {
            const phase = (elapsed * 0.18 + index * 0.24) % 1;
            const scale = 0.72 + phase * 1.35;
            ring.scale.setScalar(scale);
            ring.material.opacity = (1 - phase) * (0.13 - index * 0.018);
          });
          hero.position.y = -0.12 + Math.sin(elapsed * 0.64) * 0.045;
          halo.rotation.y = -0.24 + elapsed * 0.11;
          orbit.rotation.y = 0.42 - elapsed * 0.075;
          warm.intensity = 34 + Math.sin(elapsed * 0.42) * 2.2;
        }
        renderer.render(scene, camera);
      });

      return () => {
        disposed = true;
        observer?.disconnect();
        context?.revert();
        renderer?.setAnimationLoop(null);
        scene.traverse((item) => {
          item.geometry?.dispose?.();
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
      observer?.disconnect();
      renderer?.setAnimationLoop(null);
      renderer?.dispose();
      renderer?.domElement.remove();
      return undefined;
    }
  }, []);

  return <div className="cinematic-world" ref={hostRef} aria-hidden="true" />;
}
