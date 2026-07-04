/* =============================================
   DEIRA ANCHOR & CHAIN SUPPLY
   Premium B2B Landing Page Scripts
   Three.js 3D Chains + GSAP Animations
   ============================================= */

// ============================================
// 1. THREE.JS - 3D INTERACTIVE METALLIC CHAINS
// ============================================
(function initHeroScene() {
  const canvas = document.getElementById('heroCanvas');
  if (!canvas) return;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(60, window.innerWidth / window.innerHeight, 0.1, 1000);
  camera.position.z = 25;

  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

  // --- Metallic Color Palette ---
  const steelColors = [
    0x8e9cae, // steel
    0xa0afc0, // light steel
    0x6e7d8f, // dark steel
    0xc5a059, // bronze
    0x546274  // deep iron
  ];

  // --- FLOATING SPARK/BUBBLE PARTICLES ---
  const particleCount = 200;
  const particleGeometry = new THREE.BufferGeometry();
  const positions = new Float32Array(particleCount * 3);
  const colors = new Float32Array(particleCount * 3);
  const sizes = new Float32Array(particleCount);

  for (let i = 0; i < particleCount; i++) {
    const i3 = i * 3;
    positions[i3] = (Math.random() - 0.5) * 50;
    positions[i3 + 1] = (Math.random() - 0.5) * 35;
    positions[i3 + 2] = (Math.random() - 0.5) * 30 - 5;

    // Sparks are mostly golden/bronze
    const color = new THREE.Color(Math.random() > 0.3 ? 0xc5a059 : 0x8e9cae);
    colors[i3] = color.r;
    colors[i3 + 1] = color.g;
    colors[i3 + 2] = color.b;

    sizes[i] = 0.05 + Math.random() * 0.15;
  }

  particleGeometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  particleGeometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  particleGeometry.setAttribute('size', new THREE.BufferAttribute(sizes, 1));

  const particleMaterial = new THREE.PointsMaterial({
    size: 0.15,
    vertexColors: true,
    transparent: true,
    opacity: 0.35,
    blending: THREE.AdditiveBlending,
    depthWrite: false
  });

  const particles = new THREE.Points(particleGeometry, particleMaterial);
  scene.add(particles);

  // --- PROCEDURAL 3D STUD-LINK CHAIN CREATION ---
  function createChainLink(metalColor) {
    const linkGroup = new THREE.Group();
    
    // Torus for main ring of the link
    // Outer dimensions: radius=1.6, tubeRadius=0.45.
    const torusGeo = new THREE.TorusGeometry(1.4, 0.42, 12, 24);
    
    const mat = new THREE.MeshStandardMaterial({
      color: metalColor,
      metalness: 0.95,
      roughness: 0.18,
      flatShading: true // Hand-forged industrial look
    });
    
    const ringMesh = new THREE.Mesh(torusGeo, mat);
    // Squash the torus slightly along the X-axis to make it elongated like a real link
    ringMesh.scale.set(1.4, 1.0, 1.0);
    linkGroup.add(ringMesh);
    
    // Add the center stud (bar across the link inner diameter)
    const studGeo = new THREE.CylinderGeometry(0.38, 0.38, 1.6, 8);
    // Rotate cylinder to cross the X-axis
    studGeo.rotateZ(Math.PI / 2);
    const studMesh = new THREE.Mesh(studGeo, mat);
    linkGroup.add(studMesh);
    
    return linkGroup;
  }

  // --- BUILD MULTIPLE CHAINS ---
  const chainGroup = new THREE.Group();
  const chains = [];
  const chainCount = 3;

  for (let c = 0; c < chainCount; c++) {
    const chainLinks = [];
    const linkCountInChain = 12;
    const singleChainGroup = new THREE.Group();
    
    const color = steelColors[c % steelColors.length];
    
    for (let l = 0; l < linkCountInChain; l++) {
      const link = createChainLink(color);
      
      // Position links along Y axis
      // Space between links is approx 2.2 units
      link.position.y = (l - linkCountInChain / 2) * 2.2;
      
      // Alternating rotation to interlock (vertical / horizontal)
      if (l % 2 === 0) {
        link.rotation.y = Math.PI / 2;
      }
      
      singleChainGroup.add(link);
      chainLinks.push(link);
    }
    
    // Displace chains across the screen
    if (c === 0) {
      // Left side chain
      singleChainGroup.position.set(-11, 0, -2);
      singleChainGroup.rotation.set(0.1, 0.2, 0.3);
    } else if (c === 1) {
      // Center background chain (large and deep)
      singleChainGroup.position.set(0, 0, -12);
      singleChainGroup.rotation.set(-0.2, -0.3, 0.15);
    } else {
      // Right side foreground chain
      singleChainGroup.position.set(10, 0, 1);
      singleChainGroup.rotation.set(0.2, -0.15, -0.2);
    }
    
    chainGroup.add(singleChainGroup);
    chains.push({
      group: singleChainGroup,
      links: chainLinks,
      rotDirection: c % 2 === 0 ? 1 : -1,
      floatSpeed: 0.2 + c * 0.15
    });
  }
  
  scene.add(chainGroup);

  // --- LIGHTING ---
  const ambientLight = new THREE.AmbientLight(0xffffff, 0.25);
  scene.add(ambientLight);

  const dirLight1 = new THREE.DirectionalLight(0xc5a059, 1.2); // Bronze highlight light
  dirLight1.position.set(12, 18, 10);
  scene.add(dirLight1);

  const dirLight2 = new THREE.DirectionalLight(0x8e9cae, 0.8); // Steel back light
  dirLight2.position.set(-10, -5, -5);
  scene.add(dirLight2);

  const pointLight = new THREE.PointLight(0xc5a059, 1.0, 45); // Moving fire light
  pointLight.position.set(0, 0, 8);
  scene.add(pointLight);

  // --- MOUSE TRACKING ---
  let mouseX = 0, mouseY = 0;
  let targetMouseX = 0, targetMouseY = 0;

  document.addEventListener('mousemove', (e) => {
    targetMouseX = (e.clientX / window.innerWidth - 0.5) * 2;
    targetMouseY = -(e.clientY / window.innerHeight - 0.5) * 2;
  });

  // --- ANIMATION LOOP ---
  const clock = new THREE.Clock();

  function animate() {
    requestAnimationFrame(animate);
    const elapsed = clock.getElapsedTime();

    // Smooth mouse follow
    mouseX += (targetMouseX - mouseX) * 0.05;
    mouseY += (targetMouseY - mouseY) * 0.05;

    // Animate chains floating and rotating
    chains.forEach((chain, cIdx) => {
      // Rotation
      chain.group.rotation.y = elapsed * 0.04 * chain.rotDirection + mouseX * 0.15;
      chain.group.rotation.x = Math.sin(elapsed * 0.02) * 0.05 + mouseY * 0.08;
      
      // Floating translation
      chain.group.position.y = Math.sin(elapsed * chain.floatSpeed) * 0.6;
      
      // Add a micro twist to individual links
      chain.links.forEach((link, lIdx) => {
        if (lIdx % 2 === 0) {
          link.rotation.x = Math.sin(elapsed * 0.3 + lIdx * 0.5) * 0.08;
        } else {
          link.rotation.z = Math.cos(elapsed * 0.25 + lIdx * 0.4) * 0.08;
        }
      });
    });

    // Rotate entire chain group slightly
    chainGroup.rotation.y = mouseX * 0.1;
    chainGroup.rotation.z = mouseY * 0.05;

    // Spark Particles drift upwards
    particles.rotation.y = elapsed * 0.02;
    const particlePositions = particleGeometry.attributes.position.array;
    for (let i = 0; i < particleCount; i++) {
      const i3 = i * 3;
      particlePositions[i3 + 1] += 0.015; // move up
      // Swing back and forth
      particlePositions[i3] += Math.sin(elapsed * 0.5 + i) * 0.005;
      
      // Reset if too high
      if (particlePositions[i3 + 1] > 20) {
        particlePositions[i3 + 1] = -20;
        particlePositions[i3] = (Math.random() - 0.5) * 50;
      }
    }
    particleGeometry.attributes.position.needsUpdate = true;

    // Move point light in a circle
    pointLight.position.x = Math.sin(elapsed * 0.4) * 12 + mouseX * 6;
    pointLight.position.y = Math.cos(elapsed * 0.3) * 8 + mouseY * 4;

    renderer.render(scene, camera);
  }

  animate();

  // --- RESIZE HANDLER ---
  window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
  });
})();

// ============================================
// 2. GSAP SCROLL REVEALS & INTRO ANIMATIONS
// ============================================
gsap.registerPlugin(ScrollTrigger);

// Custom scroll reveal triggers
function initScrollReveals() {
  const reveals = document.querySelectorAll('.reveal-up');
  reveals.forEach((el, i) => {
    gsap.fromTo(el, 
      { opacity: 0, y: 35 },
      {
        opacity: 1,
        y: 0,
        duration: 0.8,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: el,
          start: 'top 88%',
          once: true
        },
        delay: (i % 4) * 0.08
      }
    );
  });
}

// Hero entry animations
function initHeroAnimations() {
  const tl = gsap.timeline({ delay: 0.3 });

  // Fade in navbar
  tl.fromTo('#navbar',
    { y: -30, opacity: 0 },
    { y: 0, opacity: 1, duration: 0.8, ease: 'power3.out' }
  )
  .fromTo('.hero-badge', 
    { opacity: 0, y: 25, scale: 0.9 },
    { opacity: 1, y: 0, scale: 1, duration: 0.7, ease: 'back.out(1.4)' },
    '-=0.4'
  )
  .fromTo('.hero-title span',
    { opacity: 0, y: 40 },
    { opacity: 1, y: 0, duration: 0.8, stagger: 0.12, ease: 'power3.out' },
    '-=0.4'
  )
  .fromTo('.hero-desc',
    { opacity: 0, y: 20 },
    { opacity: 1, y: 0, duration: 0.7, ease: 'power3.out' },
    '-=0.3'
  )
  .fromTo('.stat-item',
    { opacity: 0, y: 20, scale: 0.8 },
    { opacity: 1, y: 0, scale: 1, duration: 0.6, stagger: 0.1, ease: 'back.out(1.3)' },
    '-=0.3'
  )
  .fromTo('.stat-divider',
    { opacity: 0, scaleY: 0 },
    { opacity: 1, scaleY: 1, duration: 0.4, stagger: 0.08 },
    '-=0.4'
  )
  .fromTo('.hero-actions .btn',
    { opacity: 0, y: 15 },
    { opacity: 1, y: 0, duration: 0.5, stagger: 0.08, ease: 'power3.out' },
    '-=0.2'
  )
  .fromTo('.hero-scroll',
    { opacity: 0 },
    { opacity: 1, duration: 0.8 },
    '-=0.2'
  );
}

// Stats counter animations
function animateCounters() {
  const counters = document.querySelectorAll('[data-count]');
  counters.forEach(counter => {
    const target = parseInt(counter.dataset.count);
    ScrollTrigger.create({
      trigger: counter,
      start: 'top 85%',
      once: true,
      onEnter: () => {
        gsap.to({ val: 0 }, {
          val: target,
          duration: 1.8,
          ease: 'power2.out',
          onUpdate: function() {
            counter.textContent = Math.floor(this.targets()[0].val).toLocaleString();
          }
        });
      }
    });
  });
}

// ============================================
// 3. WHATSAPP STOCK BOT SIMULATOR
// ============================================
function sendMockQuery(optionText, responseText) {
  const chatArea = document.getElementById('chatArea');
  if (!chatArea) return;

  // 1. Append User Sent Message
  const sentDiv = document.createElement('div');
  sentDiv.className = 'chat-message sent';
  const now = new Date();
  const timeStr = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  sentDiv.innerHTML = `<p>${optionText}</p><span class="message-time">${timeStr}</span>`;
  chatArea.appendChild(sentDiv);
  
  // Auto scroll
  chatArea.scrollTop = chatArea.scrollHeight;

  // Disable button clicks briefly
  const buttons = document.querySelectorAll('.chat-option-btn');
  buttons.forEach(btn => btn.setAttribute('disabled', 'true'));

  // 2. Append Typing Indicator
  const typingDiv = document.createElement('div');
  typingDiv.className = 'chat-message received typing-indicator-msg';
  typingDiv.innerHTML = `<p><i class="fas fa-ellipsis-h fa-spin"></i> Yard checking stock...</p>`;
  setTimeout(() => {
    chatArea.appendChild(typingDiv);
    chatArea.scrollTop = chatArea.scrollHeight;
  }, 350);

  // 3. Append Bot Reply
  setTimeout(() => {
    // Remove typing indicator
    const typingMsg = document.querySelector('.typing-indicator-msg');
    if (typingMsg) typingMsg.remove();

    const replyDiv = document.createElement('div');
    replyDiv.className = 'chat-message received';
    replyDiv.innerHTML = `<p>${responseText}</p><span class="message-time">${timeStr}</span>`;
    chatArea.appendChild(replyDiv);
    
    chatArea.scrollTop = chatArea.scrollHeight;
    
    // Enable button clicks
    buttons.forEach(btn => btn.removeAttribute('disabled'));
  }, 1200);
}

// ============================================
// 4. RFQ FORM HANDLING
// ============================================
function handleFormSubmit(event) {
  event.preventDefault();
  const submitBtn = event.target.querySelector('button[type="submit"]');
  const originalText = submitBtn.innerHTML;
  
  submitBtn.setAttribute('disabled', 'true');
  submitBtn.innerHTML = `<i class="fas fa-circle-notch fa-spin"></i> Sending Request...`;

  setTimeout(() => {
    // Show success modal
    const modal = document.getElementById('successModal');
    if (modal) modal.classList.add('active');

    // Reset Form
    event.target.reset();
    
    // Reset Button
    submitBtn.removeAttribute('disabled');
    submitBtn.innerHTML = originalText;
  }, 1000);
}

// ============================================
// 5. NAVIGATION & GENERAL EVENT HANDLERS
// ============================================
document.addEventListener('DOMContentLoaded', () => {
  // Mobile navbar toggle
  const navToggle = document.getElementById('navToggle');
  const mobileMenu = document.getElementById('mobileMenu');

  if (navToggle && mobileMenu) {
    navToggle.addEventListener('click', () => {
      navToggle.classList.toggle('active');
      mobileMenu.classList.toggle('active');
    });

    // Close menu when clicking links
    const mobileLinks = mobileMenu.querySelectorAll('a');
    mobileLinks.forEach(link => {
      link.addEventListener('click', () => {
        navToggle.classList.remove('active');
        mobileMenu.classList.remove('active');
      });
    });
  }

  // Navbar scroll background change
  window.addEventListener('scroll', () => {
    const navbar = document.getElementById('navbar');
    if (window.scrollY > 50) {
      navbar.classList.add('scrolled');
    } else {
      navbar.classList.remove('scrolled');
    }
  });

  // Initialize GSAP Animations
  initHeroAnimations();
  initScrollReveals();
  animateCounters();

  // Hide loader once window is fully loaded
  window.addEventListener('load', () => {
    const loader = document.getElementById('loader');
    if (loader) {
      loader.classList.add('hidden');
    }
  });

  // Fallback: hide loader after 3 seconds in case window load event is delayed
  setTimeout(() => {
    const loader = document.getElementById('loader');
    if (loader && !loader.classList.contains('hidden')) {
      loader.classList.add('hidden');
    }
  }, 3000);
});
