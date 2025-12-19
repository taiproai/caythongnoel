<!DOCTYPE html>
<html lang="vi">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>3D Particle Christmas Tree - Star & Gifts</title>
    <style>
        body {
            margin: 0;
            overflow: hidden;
            background-color: #000;
            font-family: 'Arial', sans-serif;
        }
        #info {
            position: absolute;
            top: 10px;
            width: 100%;
            text-align: center;
            color: rgba(255, 255, 255, 0.6);
            pointer-events: none;
            z-index: 10;
            text-shadow: 0 0 5px #fff;
        }
        canvas {
            display: block;
        }
    </style>
</head>
<body>

    <div id="info">Giáng Sinh An Lành - Star & Gifts Update<br><small>Di chuột để xoay - Lăn chuột để phóng to</small></div>

    <script type="importmap">
        {
            "imports": {
                "three": "https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js",
                "three/addons/": "https://cdn.jsdelivr.net/npm/three@0.160.0/examples/jsm/"
            }
        }
    </script>

    <script type="module">
        import * as THREE from 'three';
        import { OrbitControls } from 'three/addons/controls/OrbitControls.js';

        let scene, camera, renderer, controls;
        let treeParticles, snowParticles, ornamentParticles, magicParticles;
        let auraRings = []; 
        let presentParticles = [];
        const clock = new THREE.Clock();

        const COLORS = {
            tree: 0x00ff88,
            trunk: 0x8B4513,    
            snow: 0xffffff,
            star: 0xffdd00,
            magic: 0x00aaff,
            auraPink: 0xff69b4, 
            auraBlue: 0x00bfff, 
            ground: 0xccffff
        };

        init();
        animate();

        function init() {
            scene = new THREE.Scene();
            scene.fog = new THREE.FogExp2(0x020202, 0.002);

            camera = new THREE.PerspectiveCamera(60, window.innerWidth / window.innerHeight, 0.1, 1000);
            camera.position.set(0, 20, 50);

            renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
            renderer.setPixelRatio(window.devicePixelRatio);
            renderer.setSize(window.innerWidth, window.innerHeight);
            renderer.toneMapping = THREE.ReinhardToneMapping;
            document.body.appendChild(renderer.domElement);

            controls = new OrbitControls(camera, renderer.domElement);
            controls.enableDamping = true;
            controls.dampingFactor = 0.05;
            controls.autoRotate = true;
            controls.autoRotateSpeed = 0.5;
            controls.maxPolarAngle = Math.PI / 2 - 0.1; 

            const particleTexture = createSoftParticleTexture();

            // --- TẠO CÁC PHẦN ---
            createParticleTree(particleTexture);
            createTrunk(particleTexture);      
            createGround(particleTexture);     
            createOrnaments(particleTexture);
            createSnow(particleTexture);
            createMagicSpiral(particleTexture);
            createAuraRings(particleTexture);  
            createStar(particleTexture);      // Đã cập nhật ngôi sao
            createPresents(particleTexture);  // Đã cập nhật hộp quà

            const ambientLight = new THREE.AmbientLight(0xffffff, 0.6);
            scene.add(ambientLight);

            window.addEventListener('resize', onWindowResize);
        }

        function createSoftParticleTexture() {
            const canvas = document.createElement('canvas');
            canvas.width = 32;
            canvas.height = 32;
            const context = canvas.getContext('2d');
            const gradient = context.createRadialGradient(16, 16, 0, 16, 16, 16);
            gradient.addColorStop(0, 'rgba(255,255,255,1)');
            gradient.addColorStop(0.3, 'rgba(255,255,255,0.9)');
            gradient.addColorStop(0.6, 'rgba(255,255,255,0.3)');
            gradient.addColorStop(1, 'rgba(0,0,0,0)');
            context.fillStyle = gradient;
            context.fillRect(0, 0, 32, 32);
            return new THREE.CanvasTexture(canvas);
        }

        // --- CÂY THÔNG ---
        function createParticleTree(texture) {
            const geometry = new THREE.BufferGeometry();
            const count = 7000;
            const positions = [];
            const colors = [];
            
            for (let i = 0; i < count; i++) {
                const y = (i / count) * 25; 
                const radius = (25 - y) * 0.45 + Math.random() * 0.5;
                const angle = i * 0.15 + Math.random() * 0.5;

                const x = Math.cos(angle) * radius;
                const z = Math.sin(angle) * radius;

                positions.push(x, y - 8, z);

                const color = new THREE.Color();
                color.setHSL(0.33 + Math.random() * 0.05, 1.0, 0.5);
                colors.push(color.r, color.g, color.b);
            }

            geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
            geometry.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));

            const material = new THREE.PointsMaterial({
                size: 0.7,
                map: texture,
                transparent: true,
                // GIẢM ĐỘ SÁNG: Giảm opacity từ 1.0 xuống 0.75
                opacity: 0.75, 
                vertexColors: true,
                blending: THREE.AdditiveBlending,
                depthWrite: false
            });

            treeParticles = new THREE.Points(geometry, material);
            scene.add(treeParticles);
        }

        // --- THÂN CÂY ---
        function createTrunk(texture) {
            const geometry = new THREE.BufferGeometry();
            const count = 2500;
            const positions = [];
            const colors = [];
            for (let i = 0; i < count; i++) {
                const y = (Math.random() * 29) - 14; 
                const heightPercent = (y + 14) / 29;
                const maxRadiusAtY = (1 - heightPercent) * 1.2 + 0.1; 
                const radius = Math.random() * maxRadiusAtY;
                const angle = Math.random() * Math.PI * 2;
                const x = Math.cos(angle) * radius;
                const z = Math.sin(angle) * radius;
                positions.push(x, y, z);
                const color = new THREE.Color(COLORS.trunk);
                color.offsetHSL(0, 0, (Math.random() - 0.5) * 0.2);
                colors.push(color.r, color.g, color.b);
            }
            geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
            geometry.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
            const material = new THREE.PointsMaterial({
                size: 0.35,
                map: texture,
                transparent: true,
                opacity: 0.9,
                vertexColors: true,
                blending: THREE.NormalBlending, 
                depthWrite: true
            });
            const trunk = new THREE.Points(geometry, material);
            scene.add(trunk);
        }

        // --- MẶT ĐẤT ---
        function createGround(texture) {
            const geometry = new THREE.BufferGeometry();
            const count = 5000;
            const positions = [];
            const colors = [];
            for (let i = 0; i < count; i++) {
                const radius = Math.sqrt(Math.random()) * 40; 
                const angle = Math.random() * Math.PI * 2;
                const x = Math.cos(angle) * radius;
                const z = Math.sin(angle) * radius;
                const y = -14 + (Math.random() * 0.5);
                positions.push(x, y, z);
                const color = new THREE.Color(COLORS.ground);
                color.setHSL(0.5, 0.2, 0.5 + Math.random() * 0.5); 
                colors.push(color.r, color.g, color.b);
            }
            geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
            geometry.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
            const material = new THREE.PointsMaterial({
                size: 0.5,
                map: texture,
                transparent: true,
                opacity: 0.6,
                vertexColors: true,
                blending: THREE.AdditiveBlending,
                depthWrite: false
            });
            const ground = new THREE.Points(geometry, material);
            scene.add(ground);
        }

        // --- AURA RINGS ---
        function createAuraRings(texture) {
            const ringConfigs = [
                { y: -5, r: 18, color: COLORS.auraBlue, speed: 0.2 },
                { y: 0, r: 14, color: COLORS.auraPink, speed: -0.3 },
                { y: 5, r: 10, color: COLORS.auraBlue, speed: 0.25 },
                { y: 10, r: 6, color: COLORS.auraPink, speed: -0.4 }
            ];
            ringConfigs.forEach(config => {
                const geometry = new THREE.BufferGeometry();
                const count = 400;
                const positions = [];
                const colors = [];
                for (let i = 0; i < count; i++) {
                    const angle = (i / count) * Math.PI * 2;
                    const radius = config.r + (Math.random() - 0.5) * 0.5;
                    const y = config.y + (Math.random() - 0.5) * 0.5;
                    const x = Math.cos(angle) * radius;
                    const z = Math.sin(angle) * radius;
                    positions.push(x, y, z);
                    const color = new THREE.Color(config.color);
                    colors.push(color.r, color.g, color.b);
                }
                geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
                geometry.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
                const material = new THREE.PointsMaterial({
                    size: 0.5,
                    map: texture,
                    transparent: true,
                    opacity: 0.8,
                    vertexColors: true,
                    blending: THREE.AdditiveBlending,
                    depthWrite: false
                });
                const ring = new THREE.Points(geometry, material);
                ring.userData = { speed: config.speed }; 
                scene.add(ring);
                auraRings.push(ring);
            });
        }

        // --- HỘP QUÀ CÓ DÂY RUY BĂNG ---
        function createPresents(texture) {
            const gifts = [
                { x: 5, z: 5, color: 0xff0000, ribbon: 0xffffff, size: 3 },
                { x: -6, z: 4, color: 0x0000ff, ribbon: 0xffff00, size: 2.5 },
                { x: 0, z: -7, color: 0xffff00, ribbon: 0xff0000, size: 4 },
                { x: -5, z: -5, color: 0xff00ff, ribbon: 0x00ffff, size: 3 },
                { x: 6, z: -3, color: 0x00ff00, ribbon: 0xff0000, size: 2 }
            ];

            gifts.forEach(gift => {
                createBoxParticles(gift.x, -14 + gift.size/2, gift.z, gift.size, gift.color, gift.ribbon, texture);
            });
        }

        function createBoxParticles(cx, cy, cz, size, hexColor, hexRibbon, texture) {
            const geometry = new THREE.BufferGeometry();
            // Tăng số lượng hạt để hộp trông đặc hơn
            const count = 600; 
            const positions = [];
            const colors = [];

            const boxColor = new THREE.Color(hexColor);
            const ribbonColor = new THREE.Color(hexRibbon);
            
            // Độ rộng của dây ruy băng (20% kích thước hộp)
            const ribbonWidth = size * 0.2; 

            for(let i=0; i<count; i++) {
                const axis = Math.floor(Math.random() * 3); 
                let x, y, z;
                
                const r1 = (Math.random() - 0.5) * size;
                const r2 = (Math.random() - 0.5) * size;
                const half = size / 2;
                const side = Math.random() > 0.5 ? 1 : -1;

                if (axis === 0) { x = side * half; y = r1; z = r2; } // Mặt bên trái/phải
                else if (axis === 1) { y = side * half; x = r1; z = r2; } // Mặt trên/dưới
                else { z = side * half; x = r1; y = r2; } // Mặt trước/sau

                positions.push(cx + x, cy + y, cz + z);

                // Logic tạo màu ruy băng:
                // Ruy băng thường chạy dọc giữa các mặt, tức là khi tọa độ x hoặc z gần 0 (trên mặt y)
                // Hoặc y hoặc z gần 0 (trên mặt x), v.v.
                // Điều kiện đơn giản: Nếu tọa độ cục bộ nằm trong khoảng ribbonWidth ở trung tâm, tô màu ribbon
                let isRibbon = false;
                if (Math.abs(x) < ribbonWidth || Math.abs(z) < ribbonWidth) {
                     // Kiểm tra thêm để ruy băng không phủ kín hết (chỉ tạo hình chữ thập)
                     // Ruy băng chạy quanh hộp theo 2 trục chính
                     if (Math.abs(x) < ribbonWidth || Math.abs(z) < ribbonWidth) {
                         // Logic đơn giản hóa: Nếu 1 trong 2 tọa độ (không phải trục chính của mặt đó) nhỏ
                         if (axis === 1) { // Mặt trên/dưới: chữ thập
                             if (Math.abs(x) < ribbonWidth || Math.abs(z) < ribbonWidth) isRibbon = true;
                         } else if (axis === 0) { // Mặt bên X: sọc dọc
                             if (Math.abs(z) < ribbonWidth) isRibbon = true;
                         } else { // Mặt bên Z: sọc dọc
                             if (Math.abs(x) < ribbonWidth) isRibbon = true;
                         }
                     }
                }

                if (isRibbon) {
                    colors.push(ribbonColor.r, ribbonColor.g, ribbonColor.b);
                } else {
                    colors.push(boxColor.r, boxColor.g, boxColor.b);
                }
            }

            geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
            geometry.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
            
            const material = new THREE.PointsMaterial({
                size: 0.35,
                map: texture,
                transparent: true,
                opacity: 0.9,
                vertexColors: true,
                blending: THREE.AdditiveBlending
            });

            const box = new THREE.Points(geometry, material);
            scene.add(box);
            presentParticles.push(box);
        }

        function createOrnaments(texture) {
            const geometry = new THREE.BufferGeometry();
            const count = 700;
            const positions = [];
            const colors = [];
            for (let i = 0; i < count; i++) {
                const y = Math.random() * 24;
                const radius = (25 - y) * 0.5; 
                const angle = Math.random() * Math.PI * 2;
                const x = Math.cos(angle) * radius;
                const z = Math.sin(angle) * radius;
                positions.push(x, y - 8, z);
                const color = new THREE.Color();
                const type = Math.random();
                if(type < 0.33) color.setHex(0xff0055);
                else if (type < 0.66) color.setHex(0xffcc00);
                else color.setHex(0x00ccff);
                colors.push(color.r, color.g, color.b);
            }
            geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
            geometry.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
            const material = new THREE.PointsMaterial({ 
                size: 1.2, 
                map: texture, 
                transparent: true, 
                // GIẢM ĐỘ SÁNG: Giảm opacity từ 1.0 xuống 0.8
                opacity: 0.8, 
                vertexColors: true, 
                blending: THREE.AdditiveBlending, 
                depthWrite: false 
            });
            ornamentParticles = new THREE.Points(geometry, material);
            scene.add(ornamentParticles);
        }

        function createSnow(texture) {
            const geometry = new THREE.BufferGeometry();
            const count = 4000;
            const positions = [];
            const velocities = [];
            for (let i = 0; i < count; i++) {
                const x = (Math.random() - 0.5) * 120;
                const y = (Math.random() - 0.5) * 100;
                const z = (Math.random() - 0.5) * 120;
                positions.push(x, y, z);
                velocities.push((Math.random() * 0.05) + 0.03); 
            }
            geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
            geometry.userData = { velocities: velocities };
            const material = new THREE.PointsMaterial({ 
                size: 0.35, 
                map: texture, 
                color: 0xffffff, 
                transparent: true, 
                opacity: 0.7, 
                blending: THREE.AdditiveBlending, 
                depthWrite: false 
            });
            snowParticles = new THREE.Points(geometry, material);
            scene.add(snowParticles);
        }

        function createMagicSpiral(texture) {
            const geometry = new THREE.BufferGeometry();
            const count = 800;
            const positions = [];
            for (let i = 0; i < count; i++) {
                const percent = i / count;
                const y = percent * 30 - 8;
                const radius = (30 - (y + 8)) * 0.5 + 2; 
                const angle = percent * Math.PI * 10; 
                const x = Math.cos(angle) * radius;
                const z = Math.sin(angle) * radius;
                positions.push(x, y, z);
            }
            geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
            const material = new THREE.PointsMaterial({ size: 0.6, color: COLORS.magic, map: texture, transparent: true, opacity: 0.8, blending: THREE.AdditiveBlending, depthWrite: false });
            magicParticles = new THREE.Points(geometry, material);
            scene.add(magicParticles);
        }

        // --- NGÔI SAO 5 CÁNH ---
        function createStar(texture) {
            const geometry = new THREE.BufferGeometry();
            const positions = [];
            
            // Vẽ ngôi sao bằng cách nối các điểm
            const points = 5;
            const outerRadius = 2.5;
            const innerRadius = 1.2;
            const centerY = 17.5; // Đỉnh cây
            
            // Tạo nhiều lớp hạt để ngôi sao có độ dày
            for (let layer = 0; layer < 5; layer++) {
                const zOffset = (layer - 2) * 0.15; // Độ dày 3D
                
                for (let i = 0; i < points * 2; i++) {
                    const angle = (i / (points * 2)) * Math.PI * 2 - Math.PI / 2; // Xoay để đỉnh hướng lên
                    const r = (i % 2 === 0) ? outerRadius : innerRadius;
                    const nextAngle = ((i + 1) / (points * 2)) * Math.PI * 2 - Math.PI / 2;
                    const nextR = ((i + 1) % 2 === 0) ? outerRadius : innerRadius;

                    const x1 = Math.cos(angle) * r;
                    const y1 = Math.sin(angle) * r;
                    
                    const x2 = Math.cos(nextAngle) * nextR;
                    const y2 = Math.sin(nextAngle) * nextR;

                    // Nội suy (interpolate) các hạt giữa 2 điểm để tạo thành nét vẽ
                    const particlesPerLine = 15;
                    for (let j = 0; j <= particlesPerLine; j++) {
                        const t = j / particlesPerLine;
                        const px = x1 + (x2 - x1) * t;
                        const py = y1 + (y2 - y1) * t;
                        
                        // Thêm chút ngẫu nhiên để ngôi sao lấp lánh
                        const randomOffset = (Math.random() - 0.5) * 0.2;
                        
                        positions.push(px + randomOffset, centerY + py + randomOffset, zOffset + randomOffset);
                    }
                }
            }

            // Thêm một chùm hạt ở tâm ngôi sao cho sáng rực
            for(let i=0; i<100; i++) {
                 positions.push(
                     (Math.random()-0.5), 
                     centerY + (Math.random()-0.5), 
                     (Math.random()-0.5)
                 );
            }

            geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
            
            const material = new THREE.PointsMaterial({ 
                size: 0.5, 
                color: 0xffff00, 
                map: texture, 
                transparent: true, 
                opacity: 1, 
                blending: THREE.AdditiveBlending 
            });
            
            const star = new THREE.Points(geometry, material);
            scene.add(star);
            
            // Đèn tỏa sáng từ ngôi sao
            const pointLight = new THREE.PointLight(0xffaa00, 2.0, 50); 
            pointLight.position.set(0, centerY, 0);
            scene.add(pointLight);
        }

        function onWindowResize() {
            camera.aspect = window.innerWidth / window.innerHeight;
            camera.updateProjectionMatrix();
            renderer.setSize(window.innerWidth, window.innerHeight);
        }

        function animate() {
            requestAnimationFrame(animate);
            const time = clock.getElapsedTime();
            controls.update();

            auraRings.forEach(ring => {
                ring.rotation.y += ring.userData.speed * 0.02;
                const scale = 1 + Math.sin(time * 2 + ring.position.y) * 0.02;
                ring.scale.set(scale, 1, scale);
            });

            // Tuyết rơi
            const positions = snowParticles.geometry.attributes.position.array;
            const velocities = snowParticles.geometry.userData.velocities;
            for (let i = 0; i < positions.length; i += 3) {
                positions[i + 1] -= velocities[i / 3];
                positions[i] += Math.sin(time * 0.5 + positions[i+1] * 0.05) * 0.01; 
                if (positions[i + 1] < -20) {
                    positions[i + 1] = 30;
                    positions[i] = (Math.random() - 0.5) * 100;
                    positions[i + 2] = (Math.random() - 0.5) * 100;
                }
            }
            snowParticles.geometry.attributes.position.needsUpdate = true;

            magicParticles.rotation.y = -time * 0.5;

            presentParticles.forEach((box, index) => {
                box.rotation.y = Math.sin(time + index) * 0.1;
            });

            renderer.render(scene, camera);
        }
    </script>
</body>
</html>
