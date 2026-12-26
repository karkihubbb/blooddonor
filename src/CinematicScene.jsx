import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';

function tube(points, radius, material, group) {
  const curve = new THREE.CatmullRomCurve3(points.map(p => new THREE.Vector3(...p)));
  const mesh = new THREE.Mesh(new THREE.TubeGeometry(curve, 72, radius, 8, false), material);
  group.add(mesh);
  return curve;
}

function segment(a, b, radius, material, group) {
  const start = new THREE.Vector3(...a), end = new THREE.Vector3(...b);
  const direction = new THREE.Vector3().subVectors(end, start);
  const mesh = new THREE.Mesh(new THREE.CylinderGeometry(radius, radius, direction.length(), 16), material);
  mesh.position.copy(start).add(end).multiplyScalar(.5);
  mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), direction.normalize());
  group.add(mesh);
}

export default function CinematicScene() {
  const host = useRef(null);

  useEffect(() => {
    const root = host.current;
    if (!root) return;
    let renderer;
    try {
      const scene = new THREE.Scene();
      const camera = new THREE.PerspectiveCamera(34, 1, .1, 100);
      camera.position.set(0, .1, 8.6);
      renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true, powerPreference: 'low-power' });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
      renderer.setClearColor(0x000000, 0);
      renderer.outputColorSpace = THREE.SRGBColorSpace;
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 1.12;
      root.appendChild(renderer.domElement);

      scene.add(new THREE.AmbientLight(0x9b5360, 1.7));
      const key = new THREE.PointLight(0xffb3a8, 42, 18); key.position.set(3, 4, 5); scene.add(key);
      const rim = new THREE.PointLight(0x9c1837, 55, 16); rim.position.set(-4, 1, -2); scene.add(rim);
      const group = new THREE.Group(); scene.add(group);

      const bodyMat = new THREE.MeshPhysicalMaterial({ color: 0x8d4855, roughness: .28, metalness: .22, transparent: true, opacity: .2, transmission: .22, thickness: .8, side: THREE.DoubleSide });
      const edgeMat = new THREE.MeshBasicMaterial({ color: 0xe4a0a0, transparent: true, opacity: .52, wireframe: true });
      const vesselMat = new THREE.MeshStandardMaterial({ color: 0xc83a50, emissive: 0x6e1026, emissiveIntensity: 1.8, metalness: .22, roughness: .3 });
      const veinMat = new THREE.MeshStandardMaterial({ color: 0x597d9a, emissive: 0x102d4b, emissiveIntensity: .8, metalness: .15, roughness: .38 });
      const heartMat = new THREE.MeshPhysicalMaterial({ color: 0xc82e48, emissive: 0x5e071d, emissiveIntensity: 1.2, roughness: .24, metalness: .12, clearcoat: .8 });

      const torso = new THREE.Mesh(new THREE.SphereGeometry(1, 48, 32), bodyMat);
      torso.scale.set(1.02, 1.68, .48); torso.position.y = .35; group.add(torso);
      const torsoWire = new THREE.Mesh(new THREE.SphereGeometry(1.012, 28, 20), edgeMat);
      torsoWire.scale.copy(torso.scale); torsoWire.position.copy(torso.position); group.add(torsoWire);
      const pelvis = new THREE.Mesh(new THREE.SphereGeometry(1, 32, 24), bodyMat);
      pelvis.scale.set(.74, .56, .42); pelvis.position.y = -1.35; group.add(pelvis);
      const neck = new THREE.Mesh(new THREE.CylinderGeometry(.22, .3, .55, 24), bodyMat); neck.position.y = 2.08; group.add(neck);
      const head = new THREE.Mesh(new THREE.SphereGeometry(.42, 32, 24), bodyMat); head.scale.set(.82, 1.08, .78); head.position.y = 2.68; group.add(head);
      const headWire = new THREE.Mesh(new THREE.SphereGeometry(.425, 22, 18), edgeMat); headWire.scale.copy(head.scale); headWire.position.copy(head.position); group.add(headWire);
      segment([-0.92,1.5,0],[ -1.38,.1,0],.19,bodyMat,group);
      segment([.92,1.5,0],[1.38,.1,0],.19,bodyMat,group);
      segment([-1.38,.1,0],[-1.45,-.65,0],.14,bodyMat,group);
      segment([1.38,.1,0],[1.45,-.65,0],.14,bodyMat,group);
      segment([-.42,-1.45,0],[-.5,-2.65,0],.23,bodyMat,group);
      segment([.42,-1.45,0],[.5,-2.65,0],.23,bodyMat,group);

      const heartShape = new THREE.Shape();
      heartShape.moveTo(0, -.24);
      heartShape.bezierCurveTo(-.56, .1, -.52, .64, -.16, .58);
      heartShape.bezierCurveTo(.02, .56, .12, .42, .16, .34);
      heartShape.bezierCurveTo(.48, .74, .83, .38, .62, .02);
      heartShape.bezierCurveTo(.48, -.2, .2, -.46, 0, -.68);
      heartShape.bezierCurveTo(-.2, -.46, -.48, -.2, 0, -.24);
      const heart = new THREE.Mesh(new THREE.ExtrudeGeometry(heartShape, { depth: .28, bevelEnabled: true, bevelSegments: 4, steps: 1, bevelSize: .07, bevelThickness: .07 }), heartMat);
      heart.scale.set(.64,.64,.64); heart.position.set(.15,.78,.48); group.add(heart);

      const vesselCurves = [];
      vesselCurves.push(tube([[.14,.72,.65],[.12,1.08,.34],[.08,1.5,.22],[.02,1.88,.12],[.04,2.12,.08]],.045,vesselMat,group));
      vesselCurves.push(tube([[.08,1.45,.2],[-.52,1.7,.18],[-.9,1.48,.12],[-1.22,.9,.1],[-1.42,.12,.08]],.035,vesselMat,group));
      vesselCurves.push(tube([[.08,1.45,.2],[.62,1.7,.18],[.94,1.46,.12],[1.24,.88,.1],[1.43,.12,.08]],.035,vesselMat,group));
      vesselCurves.push(tube([[.1,.68,.7],[.12,.12,.4],[.08,-.52,.3],[0,-1.05,.2],[-.42,-1.55,.14],[-.5,-2.5,.1]],.042,vesselMat,group));
      vesselCurves.push(tube([[.12,.12,.38],[.55,-.35,.2],[.7,-.9,.15],[.48,-1.48,.12],[.5,-2.5,.1]],.035,veinMat,group));
      vesselCurves.push(tube([[.04,1.85,.14],[-.42,2.05,.1],[-.5,2.25,.1]],.025,veinMat,group));
      vesselCurves.push(tube([[.04,1.85,.14],[.48,2.05,.1],[.55,2.25,.1]],.025,veinMat,group));

      const particles = [];
      vesselCurves.forEach((curve, curveIndex) => {
        const count = curveIndex < 4 ? 7 : 4;
        for (let i=0;i<count;i++) {
          const dot = new THREE.Mesh(new THREE.SphereGeometry(.035, 10, 10), new THREE.MeshBasicMaterial({ color: curveIndex===4 || curveIndex===5 ? 0x8eb8d0 : 0xff9a9e }));
          group.add(dot); particles.push({ mesh: dot, curve, offset: i/count, speed: .055 + (i%3)*.012 });
        }
      });

      const haloMat = new THREE.MeshBasicMaterial({ color: 0xd77883, transparent: true, opacity: .25, side: THREE.DoubleSide });
      const halo = new THREE.Mesh(new THREE.TorusGeometry(2.25,.006,8,160),haloMat); halo.rotation.x = Math.PI/2.6; halo.position.z = -.7; group.add(halo);
      const halo2 = new THREE.Mesh(new THREE.TorusGeometry(2.65,.004,8,160),haloMat); halo2.rotation.x = Math.PI/2.2; halo2.rotation.y = .25; halo2.position.z = -.9; group.add(halo2);

      const dustGeo = new THREE.BufferGeometry();
      const dust = new Float32Array(180 * 3);
      for(let i=0;i<180;i++){ dust[i*3]=(Math.random()-.5)*7; dust[i*3+1]=(Math.random()-.5)*7; dust[i*3+2]=(Math.random()-.5)*3-1; }
      dustGeo.setAttribute('position',new THREE.BufferAttribute(dust,3));
      const dustPoints = new THREE.Points(dustGeo,new THREE.PointsMaterial({ color:0xe6a1a3,size:.018,transparent:true,opacity:.52 }));
      scene.add(dustPoints);

      let width = 0, height = 0, frame = 0, pointerX = 0, pointerY = 0, scroll = 0;
      const resize = () => {
        width = root.clientWidth; height = root.clientHeight;
        if (!width || !height) return;
        renderer.setSize(width,height,false); camera.aspect = width/height; camera.updateProjectionMatrix();
      };
      const observer = new ResizeObserver(resize); observer.observe(root); resize();
      const move = e => { const rect=root.getBoundingClientRect(); pointerX=((e.clientX-rect.left)/rect.width-.5)*.3; pointerY=((e.clientY-rect.top)/rect.height-.5)*.2; };
      const onScroll = () => { const rect=root.getBoundingClientRect(); scroll=Math.max(0,Math.min(1,(window.innerHeight-rect.top)/(window.innerHeight+rect.height))); };
      root.addEventListener('pointermove',move); window.addEventListener('scroll',onScroll,{passive:true}); onScroll();
      const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      const clock = new THREE.Clock();
      const animate = () => {
        frame = requestAnimationFrame(animate);
        const t = clock.getElapsedTime();
        const pulse = 1 + Math.pow((Math.sin(t*2.1)+1)/2, 12)*.055;
        heart.scale.set(.64*pulse,.64*pulse,.64*pulse);
        group.rotation.y += ((pointerX + Math.sin(t*.22)*.035 + scroll*.12)-group.rotation.y)*.025;
        group.rotation.x += ((pointerY + scroll*.05)-group.rotation.x)*.025;
        group.position.y = Math.sin(t*.45)*.045;
        particles.forEach(p => { const u=(p.offset + (reduced?0:t*p.speed))%1; p.mesh.position.copy(p.curve.getPointAt(u)); });
        halo.rotation.z = t*.035;
        dustPoints.rotation.y = t*.012;
        renderer.render(scene,camera);
        if (reduced) cancelAnimationFrame(frame);
      };
      animate();

      return () => {
        cancelAnimationFrame(frame); observer.disconnect(); root.removeEventListener('pointermove',move); window.removeEventListener('scroll',onScroll);
        scene.traverse(obj=>{ if(obj.geometry) obj.geometry.dispose(); if(obj.material) (Array.isArray(obj.material)?obj.material:[obj.material]).forEach(m=>m.dispose()); });
        renderer.dispose(); if(renderer.domElement.parentNode===root) root.removeChild(renderer.domElement);
      };
    } catch (error) {
      console.warn('3D scene unavailable:', error);
      if(renderer) renderer.dispose();
    }
  }, []);

  return <div className="cinematic-scene" ref={host} aria-label="Interactive illustrative 3D circulatory system" role="img"><div className="scene-fallback"><span>THE CIRCULATORY SYSTEM</span><b>One system. Countless connections.</b></div></div>;
}
