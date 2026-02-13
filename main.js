import * as THREE from 'three';

// --- Configuration ---
const HEART_COUNT = 40;
const FLOATING_SPEED = 0.008;
const ROTATION_SPEED = 0.008;

// --- Scene Setup ---
const container = document.getElementById('canvas-container');
const scene = new THREE.Scene();
scene.background = new THREE.Color(0xffe6e6);
scene.fog = new THREE.FogExp2(0xffe6e6, 0.015);

const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
camera.position.z = 20;

const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
container.appendChild(renderer.domElement);

// --- Lighting ---
const ambientLight = new THREE.AmbientLight(0xffffff, 0.7);
scene.add(ambientLight);

const pointLight1 = new THREE.PointLight(0xff6b6b, 1.5);
pointLight1.position.set(15, 15, 15);
scene.add(pointLight1);

const pointLight2 = new THREE.PointLight(0xff4081, 1);
pointLight2.position.set(-15, -10, 10);
scene.add(pointLight2);

// --- Heart Geometry ---
const x = 0, y = 0;
const heartShape = new THREE.Shape();
heartShape.moveTo(x + 2.5, y + 2.5);
heartShape.bezierCurveTo(x + 2.5, y + 2.5, x + 2.0, y, x, y);
heartShape.bezierCurveTo(x - 3.0, y, x - 3.0, y + 3.5, x - 3.0, y + 3.5);
heartShape.bezierCurveTo(x - 3.0, y + 5.5, x - 1.0, y + 7.7, x + 2.5, y + 9.5);
heartShape.bezierCurveTo(x + 6.0, y + 7.7, x + 8.0, y + 5.5, x + 8.0, y + 3.5);
heartShape.bezierCurveTo(x + 8.0, y + 3.5, x + 8.0, y, x + 5.0, y);
heartShape.bezierCurveTo(x + 3.5, y, x + 2.5, y + 2.5, x + 2.5, y + 2.5);

const extrudeSettings = {
    depth: 1.5,
    bevelEnabled: true,
    bevelSegments: 3,
    steps: 2,
    bevelSize: 0.6,
    bevelThickness: 0.6
};

const geometry = new THREE.ExtrudeGeometry(heartShape, extrudeSettings);
geometry.center();

// Multiple red materials for variety
const materials = [
    new THREE.MeshStandardMaterial({
        color: 0xff0000,
        roughness: 0.3,
        metalness: 0.2,
        emissive: 0x330000,
        emissiveIntensity: 0.2
    }),
    new THREE.MeshStandardMaterial({
        color: 0xd32f2f,
        roughness: 0.25,
        metalness: 0.3,
        emissive: 0x220000,
        emissiveIntensity: 0.15
    }),
    new THREE.MeshStandardMaterial({
        color: 0xff4081,
        roughness: 0.35,
        metalness: 0.15,
        emissive: 0x440022,
        emissiveIntensity: 0.2
    }),
    new THREE.MeshStandardMaterial({
        color: 0xc62828,
        roughness: 0.2,
        metalness: 0.4,
        emissive: 0x220000,
        emissiveIntensity: 0.1
    }),
];

const hearts = [];

function createHearts() {
    for (let i = 0; i < HEART_COUNT; i++) {
        const material = materials[Math.floor(Math.random() * materials.length)].clone();
        const mesh = new THREE.Mesh(geometry, material);

        // Spread across the viewport
        mesh.position.x = (Math.random() - 0.5) * 50;
        mesh.position.y = (Math.random() - 0.5) * 50;
        mesh.position.z = (Math.random() - 0.5) * 40 - 15;

        mesh.rotation.x = Math.random() * Math.PI;
        mesh.rotation.y = Math.random() * Math.PI;
        mesh.rotation.z = Math.random() * Math.PI * 0.5;

        const scale = Math.random() * 0.6 + 0.15;
        mesh.scale.set(scale, scale, scale);

        mesh.userData = {
            rotationSpeedX: (Math.random() - 0.5) * ROTATION_SPEED,
            rotationSpeedY: (Math.random() - 0.5) * ROTATION_SPEED,
            floatSpeed: Math.random() * FLOATING_SPEED + 0.01,
            initialX: mesh.position.x,
            wobbleOffset: Math.random() * Math.PI * 2
        };

        scene.add(mesh);
        hearts.push(mesh);
    }
}

createHearts();

// --- Animation Loop ---
let time = 0;
function animate() {
    requestAnimationFrame(animate);
    time += 0.01;

    hearts.forEach(heart => {
        // Rotate
        heart.rotation.x += heart.userData.rotationSpeedX;
        heart.rotation.y += heart.userData.rotationSpeedY;

        // Float Up
        heart.position.y += heart.userData.floatSpeed;

        // Gentle side-to-side wobble
        heart.position.x = heart.userData.initialX + Math.sin(time + heart.userData.wobbleOffset) * 0.5;

        // Reset when too high
        if (heart.position.y > 30) {
            heart.position.y = -30;
            heart.position.x = (Math.random() - 0.5) * 50;
            heart.userData.initialX = heart.position.x;
        }
    });

    renderer.render(scene, camera);
}

animate();

// --- Window Resize ---
window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
});

// --- UI Logic ---
const noBtn = document.getElementById('no-btn');
const yesBtn = document.getElementById('yes-btn');
const uiLayer = document.getElementById('ui-layer');
const celebration = document.getElementById('celebration');

const moveNoButton = () => {
    const viewportWidth = window.innerWidth;
    const viewportHeight = window.innerHeight;

    const btnRect = noBtn.getBoundingClientRect();
    const btnWidth = btnRect.width;
    const btnHeight = btnRect.height;

    const padding = 30;
    const maxLeft = viewportWidth - btnWidth - padding;
    const maxTop = viewportHeight - btnHeight - padding;

    const newLeft = Math.max(padding, Math.random() * maxLeft);
    const newTop = Math.max(padding, Math.random() * maxTop);

    noBtn.style.position = 'fixed';
    noBtn.style.left = `${newLeft}px`;
    noBtn.style.top = `${newTop}px`;
    noBtn.style.zIndex = '100';
};

// Desktop
noBtn.addEventListener('mouseenter', moveNoButton);

// Mobile - Prevent tap and move
noBtn.addEventListener('touchstart', (e) => {
    e.preventDefault();
    moveNoButton();
}, { passive: false });

// Yes Button - Celebration!
yesBtn.addEventListener('click', () => {
    uiLayer.style.display = 'none';
    celebration.classList.remove('hidden');

    // Make hearts go wild!
    hearts.forEach(heart => {
        heart.userData.floatSpeed *= 4;
        heart.userData.rotationSpeedX *= 5;
        heart.userData.rotationSpeedY *= 5;
    });

    // Spawn floating kisses!
    const kissesContainer = document.getElementById('kisses');
    const kissEmojis = ['💋', '❤️', '💕', '💗', '💖', '😘', '🥰', '💘'];

    function spawnKiss() {
        const kiss = document.createElement('div');
        kiss.className = 'floating-kiss';
        kiss.textContent = kissEmojis[Math.floor(Math.random() * kissEmojis.length)];
        kiss.style.left = Math.random() * 100 + '%';
        kiss.style.bottom = '-50px';
        kiss.style.fontSize = (Math.random() * 1.5 + 1.5) + 'rem';
        kiss.style.animationDuration = (Math.random() * 2 + 3) + 's';
        kiss.style.animationDelay = '0s';
        kissesContainer.appendChild(kiss);

        // Remove after animation
        setTimeout(() => kiss.remove(), 5000);
    }

    // Initial burst of kisses
    for (let i = 0; i < 20; i++) {
        setTimeout(() => spawnKiss(), i * 100);
    }

    // Continuous kisses
    setInterval(() => {
        spawnKiss();
    }, 300);
});
