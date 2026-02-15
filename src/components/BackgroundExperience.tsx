
import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { gsap } from 'gsap';

const BackgroundExperience: React.FC = () => {
  const containerRef = useRef<HTMLDivElement>(null);
  const mouse = useRef({ x: 0, y: 0 });
  const animationData = useRef({
    lerpVal: 0, // 0 is heart, 1 is scattered
  });

  useEffect(() => {
    if (!containerRef.current) return;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    containerRef.current.appendChild(renderer.domElement);

    const particlesCount = 8000;
    const initialPos = new Float32Array(particlesCount * 3);
    const scatterPos = new Float32Array(particlesCount * 3);
    const currentPos = new Float32Array(particlesCount * 3);
    const colorArray = new Float32Array(particlesCount * 3);
    const sizes = new Float32Array(particlesCount);

    for (let i = 0; i < particlesCount; i++) {
      // Heart Shape Logic
      const t = Math.random() * Math.PI * 2;
      const x = 16 * Math.pow(Math.sin(t), 3);
      const y = 13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t);
      const z = (Math.random() - 0.5) * 10;
      const scale = 0.5 + Math.random() * 0.2;

      initialPos[i * 3] = x * scale;
      initialPos[i * 3 + 1] = y * scale;
      initialPos[i * 3 + 2] = z * scale;

      // Scatter Logic (Explosion destinations)
      scatterPos[i * 3] = (Math.random() - 0.5) * 150;
      scatterPos[i * 3 + 1] = (Math.random() - 0.5) * 150;
      scatterPos[i * 3 + 2] = (Math.random() - 0.5) * 150;

      // Start at heart
      currentPos[i * 3] = initialPos[i * 3];
      currentPos[i * 3 + 1] = initialPos[i * 3 + 1];
      currentPos[i * 3 + 2] = initialPos[i * 3 + 2];

      const isPink = Math.random() > 0.5;
      colorArray[i * 3] = isPink ? 1 : 0.8; 
      colorArray[i * 3 + 1] = isPink ? 0.4 : 0.1; 
      colorArray[i * 3 + 2] = isPink ? 0.6 : 0.2; 

      sizes[i] = Math.random() * 2;
    }

    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.BufferAttribute(currentPos, 3));
    geometry.setAttribute('color', new THREE.BufferAttribute(colorArray, 3));
    geometry.setAttribute('size', new THREE.BufferAttribute(sizes, 1));

    const material = new THREE.PointsMaterial({
      size: 0.15,
      vertexColors: true,
      transparent: true,
      opacity: 0.8,
      blending: THREE.AdditiveBlending,
    });

    const particles = new THREE.Points(geometry, material);
    scene.add(particles);

    camera.position.z = 40;

    const handleMouseMove = (event: MouseEvent) => {
      mouse.current.x = (event.clientX / window.innerWidth) * 2 - 1;
      mouse.current.y = -(event.clientY / window.innerHeight) * 2 + 1;
    };

    const handleClick = () => {
      // Scatter the heart
      gsap.to(animationData.current, {
        lerpVal: 1,
        duration: 0.5,
        ease: 'power4.out',
        onComplete: () => {
          // Reform the heart
          gsap.to(animationData.current, {
            lerpVal: 0,
            duration: 1.2,
            delay: 0.3,
            ease: 'elastic.out(1, 0.4)',
          });
        }
      });
    };

    const handleResize = () => {
      camera.aspect = window.innerWidth / window.innerHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(window.innerWidth, window.innerHeight);
    };

    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('mousedown', handleClick);
    window.addEventListener('resize', handleResize);

    const clock = new THREE.Clock();

    const animate = () => {
      const elapsedTime = clock.getElapsedTime();
      const positions = geometry.attributes.position.array as Float32Array;
      const lv = animationData.current.lerpVal;

      for (let i = 0; i < particlesCount; i++) {
        const i3 = i * 3;
        // Smoothly interpolate between heart and scatter positions
        positions[i3] = initialPos[i3] * (1 - lv) + scatterPos[i3] * lv;
        positions[i3 + 1] = initialPos[i3 + 1] * (1 - lv) + scatterPos[i3 + 1] * lv;
        positions[i3 + 2] = initialPos[i3 + 2] * (1 - lv) + scatterPos[i3 + 2] * lv;
      }
      geometry.attributes.position.needsUpdate = true;

      particles.rotation.y = elapsedTime * 0.05;
      particles.rotation.x = Math.sin(elapsedTime * 0.2) * 0.1;

      // Mouse influence
      particles.position.x += (mouse.current.x * 2 - particles.position.x) * 0.05;
      particles.position.y += (mouse.current.y * 2 - particles.position.y) * 0.05;

      renderer.render(scene, camera);
      requestAnimationFrame(animate);
    };

    animate();

    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mousedown', handleClick);
      window.removeEventListener('resize', handleResize);
      containerRef.current?.removeChild(renderer.domElement);
    };
  }, []);

  return <div ref={containerRef} className="fixed inset-0 cursor-pointer" />;
};

export default BackgroundExperience;
