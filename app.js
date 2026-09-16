/* ==========================================================================
   Semiconductor Visualization – APEX FAB: From Atoms to AI
   Production-Ready Interactive 3D Digital Twin & Scientific Simulator
   ========================================================================== */

(function () {
  'use strict';

  // --------------------------------------------------------------------------
  // Global State & Simulation Parameters
  // --------------------------------------------------------------------------
  const state = {
    activeMode: 1, // 1: GigaFab 3D Twin, 2: 12 Orders Scale, 3: High-NA EUV, 4: GAA & BSPDN, 5: 3D Packaging
    explodeProgress: 0.0,
    roofVisible: true,
    amhsVisible: true,
    subfabVisible: true,
    airflowVisible: true,
    wireframe: false,
    xray: false,
    isPaused: false,
    soundEnabled: false,
    
    // Scale Journey State (Mode 2)
    scaleIndex: 0,
    isTouring: false,
    tourTimer: null,
    
    // High-NA EUV Lab State (Mode 3)
    naValue: 0.55,
    lambda: 13.5, // nm
    k1: 0.33,
    k2: 0.55,
    laserPower: 500, // Watts at IF
    anamorphicActive: true,
    
    // GAA Nanosheet Lab State (Mode 4)
    gateVoltage: 0.75, // Volts
    backsidePowerActive: true,
    gateCutaway: false,
    electronSpeedMultiplier: 1.0,
    
    // 2.5D / 3D Packaging State (Mode 5)
    pkgExplode: 0.0,
    thermalHeatmap: false,
    hbmStackCount: 6,

    // Feature 1: Process-to-Device-to-Circuit Parameters
    euvDose: 45, // mJ/cm2 (nominal 45)
    euvFocus: 0, // nm (nominal 0)
    sheetThickness: 5.0, // nm (nominal 5.0)
    sheetWidth: 30, // nm (nominal 30)
    contactViaRes: 12, // Ohms (nominal 12)
    eot: 1.10, // nm (nominal 1.10)
    channelDoping: 1.0e18, // cm^-3

    // Feature 2: Monte Carlo Engine State
    mcSamples: 50,
    mcMetric: 'fo4',
    mcResults: [],

    // Feature 3: Process Flow Simulator (Mode 6)
    flowStep: 1,
    isFlowPlaying: false,
    flowTimer: null,

    // Feature 4: Defect & Yield Visualizer
    activeDefect: 'none',

    // Feature 5 & Live Circuit Metrics
    extractedVth: 0.348,
    extractedIon: 1.34,
    extractedTpd: 2.84,
    extractedFo4: 8.42,
    extractedFosc: 16.02,
    extractedPdyn: 1.48,
    extractedRsnm: 168,
    extractedHsnm: 284,
    extractedWtp: 342,
    extractedLeakage: 18.4,
    chipYieldPct: 94.2,
    goodDiesPerWafer: 78,
    defectDensityD0: 0.07,
    
    // Performance & Telemetry
    fps: 60,
    frameCount: 0,
    lastTime: performance.now(),
    drawCalls: 0,
    triangles: 0
  };

  // 12 Orders of Magnitude Scale Data
  const SCALE_DATA = [
    {
      exp: 3,
      meters: "1,000 m (1.00 km)",
      scientific: "1.00 × 10³ m",
      name: "APEX GigaFab Campus",
      subtitle: "Macro Campus, 161kV Substation & Nitrogen Plant",
      desc: "Full semiconductor fabrication complex covering 1.2 km² with cleanroom mega-modules, cryogenic air separation plants, and cooling towers.",
      camPos: [0, 450, 750],
      camTarget: [0, 0, 0]
    },
    {
      exp: 2,
      meters: "100 m",
      scientific: "1.00 × 10² m",
      name: "Cleanroom Bay & Chase Module",
      subtitle: "ISO Class 1 Ballroom with Laminar Air Flow",
      desc: "Vibration-isolated cleanroom with automated OHT loops, high-efficiency Fan Filter Units (FFU), and sub-floor air return chases.",
      camPos: [0, 90, 160],
      camTarget: [0, 15, 0]
    },
    {
      exp: 1,
      meters: "10 m",
      scientific: "1.00 × 10¹ m",
      name: "High-NA EUV Tool Cluster",
      subtitle: "ASML EXE:5000 Scanner & Inline TEL Track",
      desc: "Extreme ultraviolet scanner footprint with laser-produced plasma chamber, projection optics box, and automated wafer track interface.",
      camPos: [0, 18, 32],
      camTarget: [0, 6, 0]
    },
    {
      exp: 0,
      meters: "1.00 m",
      scientific: "1.00 × 10⁰ m",
      name: "Wafer FOUP & EFEM Robot",
      subtitle: "Front Opening Unified Pod & Nitrogen Purge",
      desc: "Hermetically sealed 25-wafer container preventing airborne molecular contamination (AMC) with automated load-port docking.",
      camPos: [0, 3.5, 6],
      camTarget: [0, 1.2, 0]
    },
    {
      exp: -1,
      meters: "100 mm (0.1 m)",
      scientific: "1.00 × 10⁻¹ m",
      name: "300mm Silicon Single-Crystal Wafer",
      subtitle: "Czochralski Monocrystalline Silicon Disk",
      desc: "Mirror-polished 300mm substrate (<100> crystal orientation) with patterned exposure reticle grid containing over 450 AI logic dies.",
      camPos: [0, 1.5, 2.2],
      camTarget: [0, 0, 0]
    },
    {
      exp: -2,
      meters: "10 mm (0.01 m)",
      scientific: "1.00 × 10⁻² m",
      name: "High-Performance AI Processor Die",
      subtitle: "Compute Tiles, Tensor Cores & HBM Interfaces",
      desc: "800 mm² monolithic/chiplet AI accelerator die integrating 150+ billion transistors, memory crossbars, and ultra-dense L2 cache arrays.",
      camPos: [0, 0.45, 0.65],
      camTarget: [0, 0, 0]
    },
    {
      exp: -3,
      meters: "1.00 mm (1,000 µm)",
      scientific: "1.00 × 10⁻³ m",
      name: "Compute Core Tile & SRAM Block",
      subtitle: "Matrix Multiplication Datapath & L1/L2 Cache",
      desc: "Individual streaming multiprocessor core with register file arrays, arithmetic logic pipelines, and local power distribution networks.",
      camPos: [0, 0.06, 0.09],
      camTarget: [0, 0, 0]
    },
    {
      exp: -4,
      meters: "100 µm",
      scientific: "1.00 × 10⁻⁴ m",
      name: "Microbump Array & TSV Interposer",
      subtitle: "25-35 µm Pitch Copper Pillars & Through-Silicon Vias",
      desc: "High-density 2.5D chiplet interconnect matrix enabling 3.2 TB/s bandwidth between GPU logic die and adjacent HBM4 stacks.",
      camPos: [0, 0.015, 0.022],
      camTarget: [0, 0, 0]
    },
    {
      exp: -6,
      meters: "1.00 µm (1,000 nm)",
      scientific: "1.00 × 10⁻⁶ m",
      name: "Standard Logic Cell (CMOS Inverter)",
      subtitle: "Standard Cell Boundary & Contacted Poly Pitch",
      desc: "Minimal foundational logic gate comprising paired nMOS/pMOS transistors, M0 pin connections, and internal cell routing rails.",
      camPos: [0, 0.002, 0.0035],
      camTarget: [0, 0, 0]
    },
    {
      exp: -7,
      meters: "100 nm",
      scientific: "1.00 × 10⁻⁷ m",
      name: "Contacted Poly Pitch (CPP) & M0 Rails",
      subtitle: "45nm CPP & Direct Ruthenium Interconnects",
      desc: "Critical lithographic pitch threshold where High-NA EUV enables single-exposure printability without complex quadruple patterning.",
      camPos: [0, 0.00045, 0.0007],
      camTarget: [0, 0, 0]
    },
    {
      exp: -8,
      meters: "10 nm",
      scientific: "1.00 × 10⁻⁸ m",
      name: "GAA Nanosheet Channel & HKMG",
      subtitle: "5nm Sheet Thickness & 1.2nm High-k Dielectric",
      desc: "Horizontally suspended silicon nanosheet channel wrapped 360° with atomic-layer-deposited HfO₂ gate dielectric and TiN work-function metal.",
      camPos: [0, 0.00008, 0.00012],
      camTarget: [0, 0, 0]
    },
    {
      exp: -10,
      meters: "0.2 nm (2.0 Å)",
      scientific: "2.00 × 10⁻¹⁰ m",
      name: "Silicon Diamond Crystal Lattice",
      subtitle: "0.235 nm Si-Si Covalent Bond & Valence Orbitals",
      desc: "Fundamental atomic building block of semiconductors: face-centered diamond cubic lattice with 4 valence electrons forming sp³ hybridized tetrahedral bonds.",
      camPos: [0, 0.000015, 0.000022],
      camTarget: [0, 0, 0]
    }
  ];

  // --------------------------------------------------------------------------
  // Audio Synthesizer (Web Audio API)
  // --------------------------------------------------------------------------
  let audioCtx = null;
  function initAudio() {
    if (!audioCtx) {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      audioCtx = new AudioContext();
    }
    if (audioCtx.state === 'suspended') {
      audioCtx.resume();
    }
  }

  function playTone(freq, type = 'sine', duration = 0.1, gainVal = 0.08) {
    if (!state.soundEnabled) return;
    try {
      initAudio();
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, audioCtx.currentTime);
      gain.gain.setValueAtTime(gainVal, audioCtx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + duration);
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start();
      osc.stop(audioCtx.currentTime + duration);
    } catch (e) {
      console.warn('Audio feedback failed:', e);
    }
  }

  function playClick() {
    playTone(1800, 'sine', 0.04, 0.05);
  }

  function playModeShift() {
    playTone(320, 'triangle', 0.15, 0.1);
    setTimeout(() => playTone(640, 'sine', 0.25, 0.08), 80);
  }

  function playLaserPulse() {
    playTone(120, 'sawtooth', 0.12, 0.07);
    setTimeout(() => playTone(2400, 'sine', 0.08, 0.05), 40);
  }

  // --------------------------------------------------------------------------
  // Three.js Scene Setup & Render Pipeline
  // --------------------------------------------------------------------------
  let scene, camera, renderer, controls;
  const sceneGroups = {
    mode1: new THREE.Group(),
    mode2: new THREE.Group(),
    mode3: new THREE.Group(),
    mode4: new THREE.Group(),
    mode5: new THREE.Group(),
    mode6: new THREE.Group(),
    mode7: new THREE.Group()
  };

  // Fab Digital Twin Explode Layers (Mode 1)
  const fabLayers = {
    ceiling: null,
    amhs: null,
    tools: null,
    floor: null,
    subfab: null,
    caissons: null
  };

  // Animations & Dynamic Systems
  const foupPods = [];
  let airflowParticles = null;
  let electronParticles = null;
  let euvRays033 = null;
  let euvRays055 = null;
  let tinDroplets = null;
  let laserBeam = null;
  let raycaster, mouse;
  let hoveredObject = null;

  // --------------------------------------------------------------------------
  // Initialization
  // --------------------------------------------------------------------------
  function init() {
    const container = document.getElementById('three-viewport');
    if (!container) return;

    // 1. Scene
    scene = new THREE.Scene();
    scene.background = new THREE.Color(0x0a0d13);
    scene.fog = new THREE.FogExp2(0x0a0d13, 0.003);

    // 2. Camera
    const aspect = container.clientWidth / container.clientHeight;
    camera = new THREE.PerspectiveCamera(45, aspect, 0.1, 3000);
    camera.position.set(120, 95, 170);

    // 3. Renderer
    renderer = new THREE.WebGLRenderer({
      antialias: true,
      powerPreference: "high-performance",
      alpha: false
    });
    renderer.setSize(container.clientWidth, container.clientHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    container.appendChild(renderer.domElement);

    // 4. OrbitControls
    controls = new THREE.OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.05;
    controls.maxDistance = 1800;
    controls.minDistance = 0.000005;
    controls.target.set(0, 10, 0);

    // 5. Lighting
    setupLighting();

    // 6. Raycasting & Interaction
    raycaster = new THREE.Raycaster();
    mouse = new THREE.Vector2();

    // 7. Add Mode Groups to Scene
    Object.values(sceneGroups).forEach(grp => scene.add(grp));

    // 8. Build 3D Models for all 7 Modes
    buildMode1GigaFab();
    buildMode2ScaleJourney();
    buildMode3HighNAEUV();
    buildMode4GAANanosheet();
    buildMode5PackagingHBM();
    buildMode6ProcessFlow();
    buildMode7ProcessCircuitMC();

    // Set initial mode visibility
    switchMode(1, false);

    // 9. Event Listeners
    setupEventListeners();

    // 10. Start Animation Loop
    requestAnimationFrame(animate);

    // 11. Start live telemetry ticker
    startTelemetryTicker();
  }

  // --------------------------------------------------------------------------
  // Lighting Setup
  // --------------------------------------------------------------------------
  function setupLighting() {
    const ambient = new THREE.AmbientLight(0xd0e0ff, 0.65);
    scene.add(ambient);

    const dirLight1 = new THREE.DirectionalLight(0xffffff, 1.2);
    dirLight1.position.set(150, 220, 100);
    dirLight1.castShadow = true;
    dirLight1.shadow.mapSize.width = 2048;
    dirLight1.shadow.mapSize.height = 2048;
    dirLight1.shadow.camera.near = 10;
    dirLight1.shadow.camera.far = 800;
    dirLight1.shadow.camera.left = -200;
    dirLight1.shadow.camera.right = 200;
    dirLight1.shadow.camera.top = 200;
    dirLight1.shadow.camera.bottom = -200;
    dirLight1.shadow.bias = -0.0005;
    scene.add(dirLight1);

    const dirLight2 = new THREE.DirectionalLight(0x00f0ff, 0.45);
    dirLight2.position.set(-150, -50, -100);
    scene.add(dirLight2);

    const cleanroomGlow = new THREE.PointLight(0x00f0ff, 0.8, 180);
    cleanroomGlow.position.set(0, 35, 0);
    scene.add(cleanroomGlow);
  }

  // ==========================================================================
  // MODE 1: Interactive 3D GigaFab Digital Twin
  // ==========================================================================
  function buildMode1GigaFab() {
    const grp = sceneGroups.mode1;

    // --- Tier 1: Bedrock Vibration Caissons ---
    const caissonsGrp = new THREE.Group();
    caissonsGrp.userData = { name: "Bedrock Vibration Caissons", baseOffset: -45, desc: "Massive reinforced anti-seismic pillars anchored to bedrock to eliminate sub-micron floor tremors." };
    
    // Subterranean Bedrock Plate
    const bedrockGeo = new THREE.BoxGeometry(220, 12, 160);
    const bedrockMat = new THREE.MeshStandardMaterial({
      color: 0x181c24,
      roughness: 0.9,
      metalness: 0.2
    });
    const bedrockMesh = new THREE.Mesh(bedrockGeo, bedrockMat);
    bedrockMesh.position.y = -52;
    bedrockMesh.receiveShadow = true;
    caissonsGrp.add(bedrockMesh);

    // Deep Foundation Caisson Cylinders with Piezo-Dampers
    const caissonGeo = new THREE.CylinderGeometry(4.5, 4.5, 34, 16);
    const caissonMat = new THREE.MeshStandardMaterial({
      color: 0x333b4d,
      roughness: 0.7,
      metalness: 0.4
    });
    const damperMat = new THREE.MeshStandardMaterial({
      color: 0xffb800,
      roughness: 0.4,
      metalness: 0.8
    });

    for (let x = -80; x <= 80; x += 40) {
      for (let z = -60; z <= 60; z += 40) {
        const caisson = new THREE.Mesh(caissonGeo, caissonMat);
        caisson.position.set(x, -30, z);
        caisson.castShadow = true;
        caisson.receiveShadow = true;
        caisson.userData = {
          title: "Vibration Damping Caisson",
          type: "Civil & Structural",
          desc: `Isolated concrete pillar anchored to bedrock with pneumatic & piezo dampers. Vibration spec: VC-G (< 1.0 µm/s).`
        };

        // Damper Ring
        const ringGeo = new THREE.CylinderGeometry(5.5, 5.5, 4, 16);
        const ring = new THREE.Mesh(ringGeo, damperMat);
        ring.position.y = 12;
        caisson.add(ring);

        caissonsGrp.add(caisson);
      }
    }
    fabLayers.caissons = caissonsGrp;
    grp.add(caissonsGrp);

    // --- Tier 2: Subfab Utility Level ---
    const subfabGrp = new THREE.Group();
    subfabGrp.userData = { name: "Subfab Utility Level", baseOffset: -22, desc: "Cryogenic turbopumps, chemical scrubbers, UPW polishing loops, and bulk gas distribution." };

    // Subfab Slab
    const subfabSlabGeo = new THREE.BoxGeometry(210, 2, 150);
    const subfabSlabMat = new THREE.MeshStandardMaterial({ color: 0x1f2533, roughness: 0.8 });
    const subfabSlab = new THREE.Mesh(subfabSlabGeo, subfabSlabMat);
    subfabSlab.position.y = -18;
    subfabSlab.receiveShadow = true;
    subfabGrp.add(subfabSlab);

    // Cryogenic Turbopumps & Scrubbers Units
    const pumpGeo = new THREE.CylinderGeometry(3.5, 3.5, 12, 16);
    const pumpMat = new THREE.MeshStandardMaterial({ color: 0x4a5568, metalness: 0.8, roughness: 0.3 });
    const scrubberGeo = new THREE.BoxGeometry(10, 16, 10);
    const scrubberMat = new THREE.MeshStandardMaterial({ color: 0x2b374d, metalness: 0.5, roughness: 0.5 });
    const pipeMat = new THREE.MeshStandardMaterial({ color: 0x00f0ff, metalness: 0.9, roughness: 0.2 });

    for (let i = 0; i < 6; i++) {
      const px = -70 + i * 28;
      // Cryo Pump
      const pump = new THREE.Mesh(pumpGeo, pumpMat);
      pump.position.set(px, -11, -35);
      pump.castShadow = true;
      pump.userData = {
        title: "Edwards STP Turbomolecular Pump",
        type: "Vacuum Subsystem",
        desc: "Magnetic levitation cryo turbopump maintaining 10⁻⁷ mbar high-vacuum in EUV scanner chamber."
      };
      subfabGrp.add(pump);

      // Chemical Exhaust Scrubber
      const scrubber = new THREE.Mesh(scrubberGeo, scrubberMat);
      scrubber.position.set(px, -9, 35);
      scrubber.castShadow = true;
      scrubber.userData = {
        title: "Point-of-Use Exhaust Scrubber",
        type: "Environmental & Safety",
        desc: "Burn-wet thermal decomposition scrubber neutralizing toxic SiH4, NF3, and halogen process effluents."
      };
      subfabGrp.add(scrubber);
    }

    // Piping Manifolds (UPW, Gas, Vacuum)
    const manifoldGeo = new THREE.CylinderGeometry(0.8, 0.8, 180, 12);
    manifoldGeo.rotateZ(Math.PI / 2);
    const pipeColors = [0x00f0ff, 0x9d00ff, 0x00ff88, 0xffb800];
    for (let p = 0; p < 4; p++) {
      const pMat = new THREE.MeshStandardMaterial({ color: pipeColors[p], metalness: 0.8, roughness: 0.3 });
      const pipe = new THREE.Mesh(manifoldGeo, pMat);
      pipe.position.set(0, -5 - p * 2.2, -15 + p * 10);
      pipe.userData = {
        title: ["UPW (Ultrapure Water) 18.2 MΩ·cm Loop", "Bulk Ultra-High-Purity N2 / Ar Supply", "EUV Hydrogen Flushing Foreline", "Acid Waste Neutralization Header"][p],
        type: "Process Utilities",
        desc: "High-integrity stainless steel piping network with orbital welds and continuous particle monitoring."
      };
      subfabGrp.add(pipe);
    }
    fabLayers.subfab = subfabGrp;
    grp.add(subfabGrp);

    // --- Tier 3: Raised Waffle Floor ---
    const floorGrp = new THREE.Group();
    floorGrp.userData = { name: "Raised Waffle Floor", baseOffset: 0, desc: "Perforated structural cleanroom floor allowing laminar air recirculation to subfab." };

    // Waffle grid mesh with perforations look
    const floorGridGeo = new THREE.BoxGeometry(210, 1.5, 150);
    const floorGridMat = new THREE.MeshStandardMaterial({
      color: 0x2d3748,
      metalness: 0.6,
      roughness: 0.4,
      wireframe: false
    });
    const waffleFloor = new THREE.Mesh(floorGridGeo, floorGridMat);
    waffleFloor.position.y = 0;
    waffleFloor.receiveShadow = true;
    waffleFloor.userData = {
      title: "Cleanroom Raised Waffle Floor",
      type: "ISO Class 1 Cleanroom",
      desc: "Die-cast aluminum perforated tiles with 20% open area providing uniform laminar air descent."
    };
    floorGrp.add(waffleFloor);

    // Perforated sub-grate visual accent
    const gridHelper = new THREE.GridHelper(200, 40, 0x00f0ff, 0x3b4a6b);
    gridHelper.position.y = 0.8;
    floorGrp.add(gridHelper);

    fabLayers.floor = floorGrp;
    grp.add(floorGrp);

    // --- Tier 4: Cleanroom Tool Bays ---
    const toolsGrp = new THREE.Group();
    toolsGrp.userData = { name: "Cleanroom Tool Bays", baseOffset: 0, desc: "State-of-the-art process tools: ASML High-NA EUV, TEL Track, Lam Etch, Applied Materials CMP, KLA Metrology." };

    // 1. ASML High-NA EUV Twinscan EXE:5000 Scanner
    const euvTool = createEUVScannerModel();
    euvTool.position.set(-50, 0.8, -15);
    toolsGrp.add(euvTool);

    // 2. TEL Track (Tokyo Electron Lithius Pro Z) Coater/Developer
    const trackTool = createTELTrackModel();
    trackTool.position.set(-50, 0.8, 25);
    toolsGrp.add(trackTool);

    // 3. Lam Research Plasma Etch Cluster
    const etchTool = createLamEtchModel();
    etchTool.position.set(0, 0.8, -20);
    toolsGrp.add(etchTool);

    // 4. Applied Materials CMP Polisher
    const cmpTool = createAMATCMPModel();
    cmpTool.position.set(50, 0.8, -20);
    toolsGrp.add(cmpTool);

    // 5. KLA Optical / E-Beam Metrology Station
    const klaTool = createKLAMetrologyModel();
    klaTool.position.set(25, 0.8, 25);
    toolsGrp.add(klaTool);

    fabLayers.tools = toolsGrp;
    grp.add(toolsGrp);

    // --- Tier 5: Overhead AMHS (Automated Material Handling System) ---
    const amhsGrp = new THREE.Group();
    amhsGrp.userData = { name: "Overhead AMHS Track & FOUPs", baseOffset: 25, desc: "Automated track transporting sealed 300mm FOUP pods between bays with zero vibration." };

    // Overhead Track Rails
    const railMat = new THREE.MeshStandardMaterial({ color: 0x00f0ff, metalness: 0.9, roughness: 0.2, emissive: 0x002233 });
    const trackCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-80, 24, -40),
      new THREE.Vector3(-80, 24, 40),
      new THREE.Vector3(80, 24, 40),
      new THREE.Vector3(80, 24, -40)
    ], true);
    const trackTubeGeo = new THREE.TubeGeometry(trackCurve, 80, 0.6, 8, true);
    const trackMesh = new THREE.Mesh(trackTubeGeo, railMat);
    trackMesh.userData = {
      title: "Daifuku / Murata AMHS OHT Loop",
      type: "Material Logistics",
      desc: "Magnetic levitation overhead hoist transport traveling at 5 m/s, connecting litho, etch, and CMP bays."
    };
    amhsGrp.add(trackMesh);

    // Running FOUP Pods on AMHS Loop
    for (let i = 0; i < 4; i++) {
      const foup = createFOUPModel();
      foup.userData.t = i * 0.25; // Loop parameter
      foup.userData.curve = trackCurve;
      amhsGrp.add(foup);
      foupPods.push(foup);
    }

    fabLayers.amhs = amhsGrp;
    grp.add(amhsGrp);

    // --- Tier 6: Cleanroom Ceiling & Fan Filter Units (FFUs) ---
    const ceilingGrp = new THREE.Group();
    ceilingGrp.userData = { name: "Cleanroom Ceiling FFUs", baseOffset: 45, desc: "HEPA/ULPA Fan Filter Units maintaining Class 1 ISO laminar downflow." };

    // FFU Ceiling Truss & Grid
    const ffuPlenumGeo = new THREE.BoxGeometry(210, 4, 150);
    const ffuPlenumMat = new THREE.MeshStandardMaterial({
      color: 0x1a2130,
      metalness: 0.7,
      roughness: 0.3,
      transparent: true,
      opacity: 0.88
    });
    const ffuPlenum = new THREE.Mesh(ffuPlenumGeo, ffuPlenumMat);
    ffuPlenum.position.y = 38;
    ceilingGrp.add(ffuPlenum);

    // FFU Filter Panels (illuminated cleanroom grid)
    const ffuMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      emissive: 0x90d4ff,
      emissiveIntensity: 0.5,
      roughness: 0.2
    });
    const panelGeo = new THREE.BoxGeometry(16, 0.4, 16);

    for (let x = -80; x <= 80; x += 22) {
      for (let z = -55; z <= 55; z += 22) {
        const panel = new THREE.Mesh(panelGeo, ffuMat);
        panel.position.set(x, 35.8, z);
        panel.userData = {
          title: "ULPA Fan Filter Unit (U17 Grade)",
          type: "Cleanroom Contamination Control",
          desc: "99.999995% particle filtration efficiency down to 0.1 µm, generating 0.45 m/s laminar downflow."
        };
        ceilingGrp.add(panel);
      }
    }

    // Laminar Airflow Particles
    airflowParticles = createAirflowParticleSystem();
    ceilingGrp.add(airflowParticles);

    fabLayers.ceiling = ceilingGrp;
    grp.add(ceilingGrp);
  }

  // Helpers to create detailed Tool Bay Machinery Models
  function createEUVScannerModel() {
    const grp = new THREE.Group();
    grp.userData = {
      title: "ASML Twinscan EXE:5000 (High-NA EUV)",
      type: "Lithography Scanner (0.55 NA)",
      desc: "Next-gen 0.55 NA EUV scanner printing sub-8nm features. Features anamorphic reticle stage and 500W tin plasma source."
    };

    // Main Scanner Enclosure (Massive two-story cleanroom chamber)
    const mainGeo = new THREE.BoxGeometry(26, 22, 22);
    const mainMat = new THREE.MeshStandardMaterial({ color: 0x222a38, metalness: 0.8, roughness: 0.25 });
    const mainMesh = new THREE.Mesh(mainGeo, mainMat);
    mainMesh.position.y = 11;
    mainMesh.castShadow = true;
    grp.add(mainMesh);

    // Top Optical Column Tower (Projection Optics Box)
    const colGeo = new THREE.CylinderGeometry(5.5, 6.5, 12, 24);
    const colMat = new THREE.MeshStandardMaterial({ color: 0x374151, metalness: 0.9, roughness: 0.2 });
    const colMesh = new THREE.Mesh(colGeo, colMat);
    colMesh.position.y = 26;
    colMesh.castShadow = true;
    grp.add(colMesh);

    // Optical Column Laser Inspection Window
    const winGeo = new THREE.CylinderGeometry(3.2, 3.2, 0.4, 16);
    const winMat = new THREE.MeshStandardMaterial({ color: 0x9d00ff, emissive: 0x9d00ff, emissiveIntensity: 0.9 });
    const winMesh = new THREE.Mesh(winGeo, winMat);
    winMesh.position.set(0, 26, 6.2);
    winMesh.rotateX(Math.PI / 2);
    grp.add(winMesh);

    // Front EFEM Wafer Load Port
    const efemGeo = new THREE.BoxGeometry(10, 8, 7);
    const efemMat = new THREE.MeshStandardMaterial({ color: 0x111827, metalness: 0.7, roughness: 0.4 });
    const efemMesh = new THREE.Mesh(efemGeo, efemMat);
    efemMesh.position.set(0, 4, 14.5);
    grp.add(efemMesh);

    // Dual Wafer Stage Chucks (Visual indicator through cutaway)
    const chuckGeo = new THREE.CylinderGeometry(2.5, 2.5, 0.6, 20);
    const chuckMat = new THREE.MeshStandardMaterial({ color: 0x00f0ff, metalness: 0.9, roughness: 0.1 });
    const chuck1 = new THREE.Mesh(chuckGeo, chuckMat);
    chuck1.position.set(-3.5, 6, 14.5);
    const chuck2 = new THREE.Mesh(chuckGeo, chuckMat);
    chuck2.position.set(3.5, 6, 14.5);
    grp.add(chuck1, chuck2);

    return grp;
  }

  function createTELTrackModel() {
    const grp = new THREE.Group();
    grp.userData = {
      title: "Tokyo Electron (TEL) Lithius Pro Z",
      type: "Coater / Developer Track",
      desc: "Coupled inline with EUV scanner for atomic-precision photoresist coating, soft-baking, and post-exposure development."
    };

    const bodyGeo = new THREE.BoxGeometry(22, 14, 14);
    const bodyMat = new THREE.MeshStandardMaterial({ color: 0x1e2633, metalness: 0.7, roughness: 0.3 });
    const bodyMesh = new THREE.Mesh(bodyGeo, bodyMat);
    bodyMesh.position.y = 7;
    bodyMesh.castShadow = true;
    grp.add(bodyMesh);

    // Glass inspection strip
    const glassGeo = new THREE.BoxGeometry(20, 2.5, 0.4);
    const glassMat = new THREE.MeshStandardMaterial({ color: 0xffb800, emissive: 0xffb800, emissiveIntensity: 0.3, transparent: true, opacity: 0.6 });
    const glass = new THREE.Mesh(glassGeo, glassMat);
    glass.position.set(0, 8, 7.2);
    grp.add(glass);

    return grp;
  }

  function createLamEtchModel() {
    const grp = new THREE.Group();
    grp.userData = {
      title: "Lam Research Kiyo / Sensei ICP Etcher",
      type: "Dielectric & Conductor Etch",
      desc: "Inductively Coupled Plasma (ICP) etch cluster chamber for atomic-layer etching (ALE) of nanosheets with sub-angstrom selectivity."
    };

    // Central Transfer Platform
    const platGeo = new THREE.CylinderGeometry(9, 9, 7, 8);
    const platMat = new THREE.MeshStandardMaterial({ color: 0x242d3d, metalness: 0.8, roughness: 0.25 });
    const plat = new THREE.Mesh(platGeo, platMat);
    plat.position.y = 3.5;
    plat.castShadow = true;
    grp.add(plat);

    // 4 Surrounding Process Chambers
    const chGeo = new THREE.CylinderGeometry(3.5, 3.5, 9, 16);
    const chMat = new THREE.MeshStandardMaterial({ color: 0x3d495f, metalness: 0.85, roughness: 0.2 });
    const rfGlowMat = new THREE.MeshStandardMaterial({ color: 0x9d00ff, emissive: 0x9d00ff, emissiveIntensity: 0.8 });

    for (let a = 0; a < 4; a++) {
      const angle = (a * Math.PI) / 2 + Math.PI / 4;
      const ch = new THREE.Mesh(chGeo, chMat);
      ch.position.set(Math.cos(angle) * 9.5, 5.5, Math.sin(angle) * 9.5);
      ch.castShadow = true;
      grp.add(ch);

      // Plasma Chamber Glow Ring
      const ring = new THREE.Mesh(new THREE.TorusGeometry(3.6, 0.25, 8, 24), rfGlowMat);
      ring.position.set(Math.cos(angle) * 9.5, 8.5, Math.sin(angle) * 9.5);
      ring.rotateX(Math.PI / 2);
      grp.add(ring);
    }

    return grp;
  }

  function createAMATCMPModel() {
    const grp = new THREE.Group();
    grp.userData = {
      title: "Applied Materials Reflexion LK CMP",
      type: "Chemical Mechanical Planarization",
      desc: "Multi-platen polishing tool achieving angstrom-level global planarity across wafer before subsequent lithography exposures."
    };

    const baseGeo = new THREE.BoxGeometry(22, 11, 16);
    const baseMat = new THREE.MeshStandardMaterial({ color: 0x1d2430, metalness: 0.7, roughness: 0.35 });
    const base = new THREE.Mesh(baseGeo, baseMat);
    base.position.y = 5.5;
    base.castShadow = true;
    grp.add(base);

    // Rotating polishing platens
    const platenGeo = new THREE.CylinderGeometry(3.2, 3.2, 0.6, 20);
    const platenMat = new THREE.MeshStandardMaterial({ color: 0x00ff88, metalness: 0.4, roughness: 0.7 });
    for (let p = -1; p <= 1; p++) {
      const platen = new THREE.Mesh(platenGeo, platenMat);
      platen.position.set(p * 6.5, 11.3, 0);
      grp.add(platen);
    }

    return grp;
  }

  function createKLAMetrologyModel() {
    const grp = new THREE.Group();
    grp.userData = {
      title: "KLA Archer 750 / SpectraShape Metrology",
      type: "Optical & E-Beam Defect Inspection",
      desc: "Broadband plasma and e-beam defect review measuring sub-nanometer overlay error and 3D GAA critical dimensions."
    };

    const baseGeo = new THREE.BoxGeometry(14, 12, 14);
    const baseMat = new THREE.MeshStandardMaterial({ color: 0x222c3c, metalness: 0.8, roughness: 0.3 });
    const base = new THREE.Mesh(baseGeo, baseMat);
    base.position.y = 6;
    grp.add(base);

    // Metrology Column
    const colGeo = new THREE.CylinderGeometry(3, 4, 10, 16);
    const colMat = new THREE.MeshStandardMaterial({ color: 0x3d4b63, metalness: 0.9, roughness: 0.15 });
    const col = new THREE.Mesh(colGeo, colMat);
    col.position.y = 15;
    grp.add(col);

    // Laser Sensor Beacon
    const sensorGeo = new THREE.SphereGeometry(1.2, 16, 16);
    const sensorMat = new THREE.MeshStandardMaterial({ color: 0x00f0ff, emissive: 0x00f0ff, emissiveIntensity: 1.0 });
    const sensor = new THREE.Mesh(sensorGeo, sensorMat);
    sensor.position.y = 20.5;
    grp.add(sensor);

    return grp;
  }

  function createFOUPModel() {
    const grp = new THREE.Group();
    grp.userData = {
      title: "Entegris 300mm FOUP Pod",
      type: "Material Carrier",
      desc: "Front-Opening Unified Pod housing 25 silicon wafers under controlled positive N2 purge to prevent oxidation."
    };

    const podGeo = new THREE.BoxGeometry(3.5, 3.2, 3.2);
    const podMat = new THREE.MeshStandardMaterial({
      color: 0x1e293b,
      metalness: 0.5,
      roughness: 0.2,
      transparent: true,
      opacity: 0.9
    });
    const pod = new THREE.Mesh(podGeo, podMat);
    pod.castShadow = true;
    grp.add(pod);

    // Overhead Hoist Arm
    const armGeo = new THREE.BoxGeometry(0.8, 1.8, 0.8);
    const armMat = new THREE.MeshStandardMaterial({ color: 0x00f0ff, metalness: 0.9 });
    const arm = new THREE.Mesh(armGeo, armMat);
    arm.position.y = 2.2;
    grp.add(arm);

    // Glowing front status strip
    const ledGeo = new THREE.BoxGeometry(2.4, 0.4, 0.2);
    const ledMat = new THREE.MeshStandardMaterial({ color: 0x00ff88, emissive: 0x00ff88, emissiveIntensity: 1.2 });
    const led = new THREE.Mesh(ledGeo, ledMat);
    led.position.set(0, 0, 1.65);
    grp.add(led);

    return grp;
  }

  function createAirflowParticleSystem() {
    const particleCount = 600;
    const geometry = new THREE.BufferGeometry();
    const positions = new Float32Array(particleCount * 3);
    const velocities = new Float32Array(particleCount);

    for (let i = 0; i < particleCount; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 180;
      positions[i * 3 + 1] = Math.random() * 34; // Ceiling to floor
      positions[i * 3 + 2] = (Math.random() - 0.5) * 120;
      velocities[i] = 0.25 + Math.random() * 0.35; // Laminar descent velocity
    }

    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geometry.userData = { velocities: velocities };

    const material = new THREE.PointsMaterial({
      color: 0x00f0ff,
      size: 0.8,
      transparent: true,
      opacity: 0.45,
      blending: THREE.AdditiveBlending
    });

    return new THREE.Points(geometry, material);
  }

  // ==========================================================================
  // MODE 2: 12 Orders of Magnitude Scale Journey
  // ==========================================================================
  function buildMode2ScaleJourney() {
    const grp = sceneGroups.mode2;

    // Create a series of nested or sequential visual scale representations
    // To make this visually breathtaking, we build an interconnected macro-to-nano visual model
    // 1. Ingot & Wafer Plate
    const waferGeo = new THREE.CylinderGeometry(15, 15, 0.5, 48);
    const waferMat = new THREE.MeshStandardMaterial({
      color: 0x111622,
      metalness: 0.95,
      roughness: 0.08
    });
    const wafer = new THREE.Mesh(waferGeo, waferMat);
    wafer.position.y = 0;
    grp.add(wafer);

    // Die Grid on Wafer
    const dieGrid = new THREE.GridHelper(30, 24, 0x00f0ff, 0x1e293b);
    dieGrid.position.y = 0.26;
    grp.add(dieGrid);

    // Single Logic Die Zoom Platform
    const dieGeo = new THREE.BoxGeometry(6, 0.4, 6);
    const dieMat = new THREE.MeshStandardMaterial({
      color: 0x1e2638,
      metalness: 0.8,
      roughness: 0.2
    });
    const die = new THREE.Mesh(dieGeo, dieMat);
    die.position.set(0, 0.5, 0);
    grp.add(die);

    // Core Tile on Die
    const coreGeo = new THREE.BoxGeometry(1.5, 0.2, 1.5);
    const coreMat = new THREE.MeshStandardMaterial({
      color: 0x9d00ff,
      emissive: 0x4a0082,
      emissiveIntensity: 0.6,
      metalness: 0.5
    });
    const core = new THREE.Mesh(coreGeo, coreMat);
    core.position.set(0, 0.8, 0);
    grp.add(core);

    // Atomic Crystal Lattice (At Center, for 10^-10 scale)
    const latticeGrp = new THREE.Group();
    latticeGrp.position.set(0, 1.2, 0);
    latticeGrp.scale.set(0.00000000001, 0.00000000001, 0.00000000001); // dynamically scaled or revealed

    const atomGeo = new THREE.SphereGeometry(0.18, 16, 16);
    const atomMat = new THREE.MeshStandardMaterial({
      color: 0x00f0ff,
      emissive: 0x006699,
      roughness: 0.2,
      metalness: 0.9
    });

    // Tetrahedral diamond lattice atoms
    const atomPositions = [
      [0, 0, 0], [1, 1, 0], [1, 0, 1], [0, 1, 1],
      [0.5, 0.5, 0.5], [1.5, 1.5, 0.5], [1.5, 0.5, 1.5], [0.5, 1.5, 1.5]
    ];
    atomPositions.forEach(pos => {
      const atom = new THREE.Mesh(atomGeo, atomMat);
      atom.position.set((pos[0] - 0.75) * 1.5, (pos[1] - 0.75) * 1.5, (pos[2] - 0.75) * 1.5);
      latticeGrp.add(atom);
    });
    grp.add(latticeGrp);
  }

  // ==========================================================================
  // MODE 3: High-NA EUV Scanner Lab (0.55 NA vs 0.33 NA)
  // ==========================================================================
  function buildMode3HighNAEUV() {
    const grp = sceneGroups.mode3;

    // 1. Molten Tin (Sn) Droplet Generator & Laser Interaction Chamber
    const lppChamberGeo = new THREE.CylinderGeometry(8, 8, 12, 24);
    const chamberMat = new THREE.MeshStandardMaterial({ color: 0x1e2533, metalness: 0.8, roughness: 0.3, transparent: true, opacity: 0.7 });
    const lppChamber = new THREE.Mesh(lppChamberGeo, chamberMat);
    lppChamber.position.set(-45, 15, 0);
    grp.add(lppChamber);

    // Droplet Generator Nozzle
    const nozzleGeo = new THREE.CylinderGeometry(0.8, 1.4, 4, 16);
    const nozzleMat = new THREE.MeshStandardMaterial({ color: 0x64748b, metalness: 0.9 });
    const nozzle = new THREE.Mesh(nozzleGeo, nozzleMat);
    nozzle.position.set(-45, 22, 0);
    grp.add(nozzle);

    // CO2 Drive Laser Conduit
    const laserTubeGeo = new THREE.CylinderGeometry(1.2, 1.2, 35, 16);
    laserTubeGeo.rotateZ(Math.PI / 2);
    const laserTube = new THREE.Mesh(laserTubeGeo, new THREE.MeshStandardMaterial({ color: 0x334155, metalness: 0.8 }));
    laserTube.position.set(-70, 15, 0);
    grp.add(laserTube);

    // High-power Laser Beam (Pulsed CO2 Drive Laser)
    const beamGeo = new THREE.CylinderGeometry(0.3, 0.3, 25, 8);
    beamGeo.rotateZ(Math.PI / 2);
    const beamMat = new THREE.MeshStandardMaterial({ color: 0xff3366, emissive: 0xff0044, emissiveIntensity: 2.0 });
    laserBeam = new THREE.Mesh(beamGeo, beamMat);
    laserBeam.position.set(-58, 15, 0);
    grp.add(laserBeam);

    // Tin Droplets Stream
    tinDroplets = createTinDroplets();
    tinDroplets.position.set(-45, 15, 0);
    grp.add(tinDroplets);

    // Laser-Produced Plasma (LPP) Tin Spark
    const plasmaGeo = new THREE.SphereGeometry(1.8, 20, 20);
    const plasmaMat = new THREE.MeshStandardMaterial({
      color: 0x9d00ff,
      emissive: 0xd880ff,
      emissiveIntensity: 2.5
    });
    const plasma = new THREE.Mesh(plasmaGeo, plasmaMat);
    plasma.position.set(-45, 15, 0);
    grp.add(plasma);

    // 2. Multilayer Mo/Si Collector Mirror (Ellipsoidal dish)
    const collectorGeo = new THREE.SphereGeometry(9, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2.8);
    const collectorMat = new THREE.MeshStandardMaterial({
      color: 0x00f0ff,
      metalness: 0.98,
      roughness: 0.05,
      side: THREE.DoubleSide
    });
    const collector = new THREE.Mesh(collectorGeo, collectorMat);
    collector.position.set(-36, 15, 0);
    collector.rotateZ(-Math.PI / 2);
    grp.add(collector);

    // 3. Intermediate Focus (IF) Aperture
    const ifRingGeo = new THREE.TorusGeometry(3.5, 0.8, 16, 32);
    const ifRing = new THREE.Mesh(ifRingGeo, new THREE.MeshStandardMaterial({ color: 0x475569, metalness: 0.8 }));
    ifRing.position.set(-18, 15, 0);
    ifRing.rotateY(Math.PI / 2);
    grp.add(ifRing);

    // 4. Anamorphic Reticle (Photomask Stage: 4x X, 8x Y)
    const reticleGeo = new THREE.BoxGeometry(0.8, 12, 16);
    const reticleMat = new THREE.MeshStandardMaterial({
      color: 0x0f172a,
      emissive: 0x00f0ff,
      emissiveIntensity: 0.25,
      metalness: 0.9,
      roughness: 0.1
    });
    const reticle = new THREE.Mesh(reticleGeo, reticleMat);
    reticle.position.set(10, 28, 0);
    reticle.userData = {
      title: "Anamorphic EUV Reticle (4× X, 8× Y)",
      type: "Lithography Mask",
      desc: "Compensates for steep 0.55 NA incidence angles to prevent 3D absorber shadowing effects."
    };
    grp.add(reticle);

    // 5. Projection Optics Box (Bragg Mirrors)
    const pobGeo = new THREE.BoxGeometry(18, 22, 18);
    const pobMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, metalness: 0.8, roughness: 0.3, transparent: true, opacity: 0.65 });
    const pob = new THREE.Mesh(pobGeo, pobMat);
    pob.position.set(10, 14, 0);
    grp.add(pob);

    // Internal Carl Zeiss projection mirrors
    for (let m = 0; m < 4; m++) {
      const mirrorGeo = new THREE.CylinderGeometry(3.2, 3.2, 0.6, 16);
      const mirrorMat = new THREE.MeshStandardMaterial({ color: 0x00f0ff, metalness: 0.95, roughness: 0.05 });
      const mirror = new THREE.Mesh(mirrorGeo, mirrorMat);
      mirror.position.set(10 + (m % 2 ? 4 : -4), 8 + m * 3.8, (m > 1 ? 3 : -3));
      mirror.rotateX(0.4);
      pob.add(mirror);
    }

    // 6. Dual Wafer Exposure Stage
    const stageGeo = new THREE.BoxGeometry(16, 2.5, 20);
    const stageMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, metalness: 0.9, roughness: 0.2 });
    const stage = new THREE.Mesh(stageGeo, stageMat);
    stage.position.set(10, 0, 0);
    grp.add(stage);

    const exposedWaferGeo = new THREE.CylinderGeometry(6, 6, 0.4, 32);
    const exposedWaferMat = new THREE.MeshStandardMaterial({ color: 0x00f0ff, emissive: 0x003344, metalness: 0.9, roughness: 0.1 });
    const exposedWafer = new THREE.Mesh(exposedWaferGeo, exposedWaferMat);
    exposedWafer.position.set(10, 1.4, 0);
    grp.add(exposedWafer);

    // 7. Light Cones: 0.33 NA vs 0.55 NA
    // 0.33 NA Light Cone (Slender angle ~19.3 deg)
    const cone033Geo = new THREE.ConeGeometry(3.2, 11, 32, 1, true);
    cone033Geo.rotateX(Math.PI);
    const cone033Mat = new THREE.MeshStandardMaterial({
      color: 0x00f0ff,
      emissive: 0x00f0ff,
      emissiveIntensity: 0.6,
      transparent: true,
      opacity: 0.45,
      side: THREE.DoubleSide
    });
    euvRays033 = new THREE.Mesh(cone033Geo, cone033Mat);
    euvRays033.position.set(10, 6.5, 0);
    grp.add(euvRays033);

    // 0.55 NA Light Cone (Steep angle ~33.4 deg)
    const cone055Geo = new THREE.ConeGeometry(5.8, 11, 32, 1, true);
    cone055Geo.rotateX(Math.PI);
    const cone055Mat = new THREE.MeshStandardMaterial({
      color: 0x9d00ff,
      emissive: 0x9d00ff,
      emissiveIntensity: 0.8,
      transparent: true,
      opacity: 0.65,
      side: THREE.DoubleSide
    });
    euvRays055 = new THREE.Mesh(cone055Geo, cone055Mat);
    euvRays055.position.set(10, 6.5, 0);
    grp.add(euvRays055);

    // Set initial NA visibility
    updateNAVisuals();
  }

  function createTinDroplets() {
    const count = 30;
    const geo = new THREE.BufferGeometry();
    const positions = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      positions[i * 3] = 0;
      positions[i * 3 + 1] = (i / count) * 8 - 4;
      positions[i * 3 + 2] = 0;
    }
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    const mat = new THREE.PointsMaterial({
      color: 0xe2e8f0,
      size: 0.7,
      transparent: true,
      opacity: 0.9
    });
    return new THREE.Points(geo, mat);
  }

  function updateNAVisuals() {
    if (!euvRays033 || !euvRays055) return;
    if (state.naValue <= 0.33) {
      euvRays033.visible = true;
      euvRays055.visible = false;
    } else {
      euvRays033.visible = false;
      euvRays055.visible = true;
    }
  }

  // ==========================================================================
  // MODE 4: GAA Nanosheet & Backside Power 3D Transistor Lab
  // ==========================================================================
  let nanosheetMeshes = [];
  let hkmgGateMesh = null;
  let backsidePowerGroup = null;
  let frontsidePowerGroup = null;

  function buildMode4GAANanosheet() {
    const grp = sceneGroups.mode4;

    // Substrate Base (Thinned Silicon Substrate, < 500nm in BSPDN)
    const subGeo = new THREE.BoxGeometry(40, 4, 30);
    const subMat = new THREE.MeshStandardMaterial({ color: 0x1a2130, roughness: 0.6 });
    const substrate = new THREE.Mesh(subGeo, subMat);
    substrate.position.y = -2;
    grp.add(substrate);

    // Source and Drain Epitaxial Blocks (Embedded SiGe / Si:P)
    const sourceGeo = new THREE.BoxGeometry(8, 14, 16);
    const epiMat = new THREE.MeshStandardMaterial({ color: 0x00ff88, metalness: 0.6, roughness: 0.3 });
    const source = new THREE.Mesh(sourceGeo, epiMat);
    source.position.set(-14, 7, 0);
    source.userData = { title: "Source Epitaxy (SiGe/Si:P)", type: "Carrier Injector", desc: "Low-resistance source junction injecting conduction electrons into nanosheet channels." };
    grp.add(source);

    const drain = new THREE.Mesh(sourceGeo, epiMat);
    drain.position.set(14, 7, 0);
    drain.userData = { title: "Drain Epitaxy", type: "Carrier Collector", desc: "Collects channel inversion charges under positive V_DS bias." };
    grp.add(drain);

    // 3 Vertically Stacked Silicon Nanosheet Channels
    nanosheetMeshes = [];
    const sheetGeo = new THREE.BoxGeometry(20, 1.8, 12);
    const sheetMat = new THREE.MeshStandardMaterial({
      color: 0x00f0ff,
      metalness: 0.8,
      roughness: 0.15,
      transparent: true,
      opacity: 0.95
    });

    const sheetHeights = [3.5, 7.5, 11.5];
    sheetHeights.forEach((yPos, idx) => {
      const sheet = new THREE.Mesh(sheetGeo, sheetMat);
      sheet.position.set(0, yPos, 0);
      sheet.userData = {
        title: `Silicon Nanosheet Channel #${idx + 1}`,
        type: "GAA Channel Core",
        desc: "5nm thick, 30nm wide monocrystalline silicon channel wrapped 360° for superior electrostatic control."
      };
      grp.add(sheet);
      nanosheetMeshes.push(sheet);
    });

    // 360° Gate-All-Around High-k Metal Gate (HKMG: HfO2 Dielectric + TiN Work Function)
    const gateGeo = new THREE.BoxGeometry(10, 15, 18);
    const gateMat = new THREE.MeshStandardMaterial({
      color: 0x9d00ff,
      emissive: 0x4b0082,
      emissiveIntensity: 0.4,
      metalness: 0.9,
      roughness: 0.2,
      transparent: true,
      opacity: 0.75
    });
    hkmgGateMesh = new THREE.Mesh(gateGeo, gateMat);
    hkmgGateMesh.position.set(0, 7.5, 0);
    hkmgGateMesh.userData = {
      title: "Gate-All-Around HKMG Stack",
      type: "HfO₂ High-k + TiN Work Function",
      desc: "Wraps around all four sides of each nanosheet, eliminating short-channel drain-induced barrier lowering (DIBL)."
    };
    grp.add(hkmgGateMesh);

    // Animated Electron Flow Particles inside Nanosheets
    electronParticles = createElectronFlowParticles();
    grp.add(electronParticles);

    // Backside Power Delivery Network (BSPDN / Intel PowerVia / TSMC SuperPower)
    backsidePowerGroup = new THREE.Group();
    backsidePowerGroup.userData = { title: "Backside Power Delivery Network", type: "BSPDN", desc: "Thick backside copper power rails eliminating IR drop with direct nano-TSVs to Source/Drain." };

    // Backside Copper Power Rails (VDD & VSS)
    const railGeo = new THREE.BoxGeometry(36, 3, 5);
    const cuMat = new THREE.MeshStandardMaterial({ color: 0xff7700, metalness: 0.9, roughness: 0.2 });
    const vddRail = new THREE.Mesh(railGeo, cuMat);
    vddRail.position.set(0, -7, -7);
    const vssRail = new THREE.Mesh(railGeo, cuMat);
    vssRail.position.set(0, -7, 7);
    backsidePowerGroup.add(vddRail, vssRail);

    // Nano-TSVs (nTSVs) penetrating through thinned silicon
    const tsvGeo = new THREE.CylinderGeometry(1.2, 1.2, 7, 16);
    const ntsv1 = new THREE.Mesh(tsvGeo, cuMat);
    ntsv1.position.set(-14, -3.5, -7);
    const ntsv2 = new THREE.Mesh(tsvGeo, cuMat);
    ntsv2.position.set(14, -3.5, 7);
    backsidePowerGroup.add(ntsv1, ntsv2);

    grp.add(backsidePowerGroup);

    // Traditional Frontside Power Interconnects (for toggled comparison)
    frontsidePowerGroup = new THREE.Group();
    const frontRail1 = new THREE.Mesh(new THREE.BoxGeometry(36, 1.5, 2), new THREE.MeshStandardMaterial({ color: 0x94a3b8, metalness: 0.8 }));
    frontRail1.position.set(0, 18, -6);
    const frontRail2 = new THREE.Mesh(new THREE.BoxGeometry(36, 1.5, 2), new THREE.MeshStandardMaterial({ color: 0x94a3b8, metalness: 0.8 }));
    frontRail2.position.set(0, 18, 6);
    frontsidePowerGroup.add(frontRail1, frontRail2);
    grp.add(frontsidePowerGroup);

    // Initial Backside Power State
    updateBacksidePowerState();
  }

  function createElectronFlowParticles() {
    const count = 300;
    const geo = new THREE.BufferGeometry();
    const positions = new Float32Array(count * 3);
    const channels = [3.5, 7.5, 11.5];

    for (let i = 0; i < count; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 22; // X along channel
      const chIdx = i % 3;
      positions[i * 3 + 1] = channels[chIdx] + (Math.random() - 0.5) * 1.2;
      positions[i * 3 + 2] = (Math.random() - 0.5) * 9;
    }
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));

    const mat = new THREE.PointsMaterial({
      color: 0x00ffff,
      size: 0.65,
      transparent: true,
      opacity: 0.85,
      blending: THREE.AdditiveBlending
    });
    return new THREE.Points(geo, mat);
  }

  function updateBacksidePowerState() {
    if (backsidePowerGroup && frontsidePowerGroup) {
      backsidePowerGroup.visible = state.backsidePowerActive;
      frontsidePowerGroup.visible = !state.backsidePowerActive;
    }
  }

  // ==========================================================================
  // MODE 5: 2.5D / 3D Packaging & HBM4 Exploder
  // ==========================================================================
  const pkgLayers = [];

  function buildMode5PackagingHBM() {
    const grp = sceneGroups.mode5;

    // Layer 1: Package Substrate with BGA Solder Ball Grid Array
    const l1Grp = new THREE.Group();
    l1Grp.userData = { title: "Organic Package Substrate & BGA", desc: "Build-up substrate with 0.6mm BGA spheres connecting to server motherboard.", baseOffset: 0 };
    const bgaSubGeo = new THREE.BoxGeometry(70, 3.5, 70);
    const bgaSubMat = new THREE.MeshStandardMaterial({ color: 0x0d3822, metalness: 0.4, roughness: 0.7 });
    const bgaSub = new THREE.Mesh(bgaSubGeo, bgaSubMat);
    bgaSub.position.y = 0;
    l1Grp.add(bgaSub);

    // BGA Solder Balls
    const bgaMat = new THREE.MeshStandardMaterial({ color: 0xd1d5db, metalness: 0.95, roughness: 0.1 });
    const ballGeo = new THREE.SphereGeometry(0.8, 12, 12);
    for (let x = -30; x <= 30; x += 10) {
      for (let z = -30; z <= 30; z += 10) {
        const ball = new THREE.Mesh(ballGeo, bgaMat);
        ball.position.set(x, -2.5, z);
        l1Grp.add(ball);
      }
    }
    grp.add(l1Grp);
    pkgLayers.push(l1Grp);

    // Layer 2: Silicon Interposer (TSMC CoWoS / Intel EMIB) with TSVs
    const l2Grp = new THREE.Group();
    l2Grp.userData = { title: "Silicon Interposer & Through-Silicon Vias (TSV)", desc: "High-density passive/active silicon bridge with sub-micron wiring routing 3.2 TB/s bus.", baseOffset: 6 };
    const interposerGeo = new THREE.BoxGeometry(55, 1.8, 55);
    const interposerMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, metalness: 0.8, roughness: 0.2 });
    const interposer = new THREE.Mesh(interposerGeo, interposerMat);
    interposer.position.y = 6;
    l2Grp.add(interposer);

    // Microbumps connecting to Substrate
    const ubumpMat = new THREE.MeshStandardMaterial({ color: 0xffb800, metalness: 0.9, roughness: 0.2 });
    const ubumpGeo = new THREE.CylinderGeometry(0.35, 0.35, 1.5, 8);
    for (let x = -20; x <= 20; x += 8) {
      for (let z = -20; z <= 20; z += 8) {
        const bump = new THREE.Mesh(ubumpGeo, ubumpMat);
        bump.position.set(x, 4.3, z);
        l2Grp.add(bump);
      }
    }
    grp.add(l2Grp);
    pkgLayers.push(l2Grp);

    // Layer 3: GPU / AI Logic Die (Center)
    const l3Grp = new THREE.Group();
    l3Grp.userData = { title: "High-Performance AI Logic / GPU Die", desc: "Advanced 2nm GPU logic die containing tensor cores, streaming multiprocessors, and memory crossbars.", baseOffset: 12 };
    const logicDieGeo = new THREE.BoxGeometry(24, 2.5, 30);
    const logicDieMat = new THREE.MeshStandardMaterial({ color: 0x00f0ff, emissive: 0x003344, metalness: 0.9, roughness: 0.15 });
    const logicDie = new THREE.Mesh(logicDieGeo, logicDieMat);
    logicDie.position.set(0, 12, 0);
    l3Grp.add(logicDie);
    grp.add(l3Grp);
    pkgLayers.push(l3Grp);

    // Layer 4: Stacked HBM4 / HBM4E Memory Stacks (Left & Right flanking dies)
    const l4Grp = new THREE.Group();
    l4Grp.userData = { title: "16-High Stacked HBM4 DRAM Cubes", desc: "16 vertically stacked DRAM dies with TSVs + base logic buffer die delivering up to 3.3 TB/s per stack.", baseOffset: 18 };
    
    const hbmPositions = [
      [-19, 0], [-19, -14], [-19, 14],
      [19, 0], [19, -14], [19, 14]
    ];
    
    hbmPositions.forEach((pos, idx) => {
      const hbmStack = createHBM4StackModel(idx);
      hbmStack.position.set(pos[0], 12, pos[1]);
      l4Grp.add(hbmStack);
    });
    grp.add(l4Grp);
    pkgLayers.push(l4Grp);

    // Layer 5: Integrated Heat Spreader (IHS / Lid) with TIM
    const l5Grp = new THREE.Group();
    l5Grp.userData = { title: "Integrated Heat Spreader (IHS) & Phase-Change TIM", desc: "Nickel-plated copper vapor chamber lid providing sub-0.1 °C/W thermal dissipation.", baseOffset: 28 };
    const lidGeo = new THREE.BoxGeometry(64, 3, 64);
    const lidMat = new THREE.MeshStandardMaterial({ color: 0x64748b, metalness: 0.95, roughness: 0.1, transparent: true, opacity: 0.85 });
    const lid = new THREE.Mesh(lidGeo, lidMat);
    lid.position.set(0, 24, 0);
    l5Grp.add(lid);
    grp.add(l5Grp);
    pkgLayers.push(l5Grp);
  }

  function createHBM4StackModel(stackIndex) {
    const grp = new THREE.Group();
    grp.userData = {
      title: `HBM4 Stack #${stackIndex + 1} (48GB 2048-bit)`,
      type: "High-Bandwidth 3D Memory",
      desc: "16 DRAM layers bonded via direct Cu-Cu hybrid bonding with sub-micron Through-Silicon Vias (TSV)."
    };

    // Base Buffer Die
    const baseDieGeo = new THREE.BoxGeometry(10, 0.8, 10);
    const baseDieMat = new THREE.MeshStandardMaterial({ color: 0x9d00ff, metalness: 0.8 });
    const baseDie = new THREE.Mesh(baseDieGeo, baseDieMat);
    baseDie.position.y = 0;
    grp.add(baseDie);

    // 16 DRAM layers
    const dramGeo = new THREE.BoxGeometry(9.6, 0.35, 9.6);
    const dramMat = new THREE.MeshStandardMaterial({
      color: 0x1e293b,
      metalness: 0.9,
      roughness: 0.2
    });
    for (let l = 1; l <= 16; l++) {
      const dram = new THREE.Mesh(dramGeo, dramMat);
      dram.position.y = l * 0.42;
      grp.add(dram);
    }

    return grp;
  }

  // ==========================================================================
  // MODE 6: Step-by-Step Process Flow Simulator (Feature 3)
  // ==========================================================================
  const PROCESS_FLOW_STEPS = [
    {
      step: 1,
      title: "1. Superlattice Epitaxy (Si / Si0.7Ge0.3)",
      desc: "Crystalline growth of alternating Si nanosheet (5nm) and sacrificial Si0.7Ge0.3 (10nm) layers on 300mm substrate using low-pressure chemical vapor deposition (LPCVD).",
      tool: "Applied Materials Epi Centura",
      chem: "SiH4 + GeH4 + H2 carrier @ 650°C",
      state: "Passive Multi-Layer Superlattice",
      channels: "0 / 3 Active",
      rsheet: "Open Circuit (∞)"
    },
    {
      step: 2,
      title: "2. High-NA EUV Fin Patterning & STI Etch",
      desc: "Anamorphic High-NA EUV lithography (0.55 NA) patterns sub-20nm pitch fin mandrels, followed by anisotropic plasma reactive-ion etching (RIE) and SiO2 shallow trench isolation fill.",
      tool: "ASML EXE:5000 + Lam Sensei Etch",
      chem: "13.5nm EUV + HBr/Cl2/O2 ICP plasma",
      state: "Isolated Fin Ribs (STI Oxide Fill)",
      channels: "0 / 3 Active",
      rsheet: "Open Circuit (∞)"
    },
    {
      step: 3,
      title: "3. Dummy Poly-Si Gate & Cavity Indentation",
      desc: "Deposition and patterning of sacrificial polysilicon dummy gate. Lateral isotropic dry etch pulls back SiGe layers ~5nm to create inner spacer cavities.",
      tool: "Tokyo Electron (TEL) Trias Clean",
      chem: "SiH4 LPCVD + CF4/O2 lateral selective etch",
      state: "Sacrificial Dummy Gate Formed",
      channels: "0 / 3 Active",
      rsheet: "Open Circuit (∞)"
    },
    {
      step: 4,
      title: "4. Low-k Inner Spacers & Source/Drain Epi",
      desc: "Conformal ALD of low-k SiBCN inner dielectric spacers to shield gate-to-drain overlap capacitance, followed by in-situ boron-doped SiGe or phosphorus-doped Si:P S/D epitaxy.",
      tool: "ASM Pulsar ALD + AMAT Epi Centura",
      chem: "SiBCN ALD + SiH3(CH3) / PH3 in-situ doping",
      state: "Source/Drain Epi Facets Grown",
      channels: "0 / 3 Active (Blocked by Dummy Gate)",
      rsheet: "R_sd = 24 Ω/contact"
    },
    {
      step: 5,
      title: "5. ILD Planarization & Dummy Gate Removal",
      desc: "Deposition of SiO2 inter-layer dielectric (ILD0) followed by chemical mechanical planarization (CMP) stopping on poly-Si gate. Selective wet etch completely strips sacrificial dummy poly gate.",
      tool: "AMAT Reflexion LK CMP + TEL Celius Wet Clean",
      chem: "Ceria slurry CMP + TMAH / hot NH4OH etch",
      state: "Channel Cavity Exposed (Dummy Gate Removed)",
      channels: "0 / 3 Active (Channel Open)",
      rsheet: "Open Circuit (∞)"
    },
    {
      step: 6,
      title: "6. Selective SiGe Release Etch (Channel Suspension)",
      desc: "Atomic-layer vapor-phase HCl or CF4/O2 downstream plasma selectively etches all SiGe sacrificial layers with >150:1 selectivity against silicon, leaving three suspended horizontal silicon nanosheets.",
      tool: "Lam Research Kiyo ALE Cluster",
      chem: "Vapor-phase HCl / CF4/N2/O2 downstream",
      state: "3 Nanosheets Suspended (Un-Gated)",
      channels: "3 / 3 Suspended Channels",
      rsheet: "R_sheet = 1,200 Ω/□ (intrinsic Si)"
    },
    {
      step: 7,
      title: "7. 360° Gate-All-Around HKMG ALD Deposition",
      desc: "Conformal atomic layer deposition wraps 360° around each sheet: 0.8nm interfacial oxide, 1.2nm HfO2 high-k dielectric (k≈25), and dual-metal TiN/TiAl work-function stacks for n/p tuning.",
      tool: "ASM EmerALD / Tokyo Electron NT333",
      chem: "TEMAHf + H2O ALD + TiCl4/NH3 ALD",
      state: "360° GAA Transistor Formed & Fully Gated",
      channels: "3 / 3 Active Inversion Channels",
      rsheet: "R_sheet = 420 Ω/□ (Inversion)"
    },
    {
      step: 8,
      title: "8. Middle-of-Line (MOL) Contacts & M0 Interconnects",
      desc: "Self-aligned contact (SAC) etching, ruthenium/cobalt silicide formation, and patterning of bidirectional M0/M1 copper/ruthenium interconnect tracks for logic routing.",
      tool: "Applied Materials Endura PVD + ASML EUV",
      chem: "CVD Ru / Co liner + Cu dual-damascene",
      state: "Full CMOS Standard Cell Interconnected",
      channels: "3 / 3 Active (CMOS Functional)",
      rsheet: "R_contact = 12 Ω / via"
    },
    {
      step: 9,
      title: "9. Wafer Inversion, Thinning & Nano-TSV Etch",
      desc: "Wafer bonded face-down to temporary carrier with polymeric adhesive. Bulk silicon mechanically ground and chemically polished down to <500nm. High-aspect-ratio reactive ion etching punches nano-TSVs directly into S/D.",
      tool: "TEL Synapse Wafer Bonder + DISCO Grinder",
      chem: "Thermal release adhesive + Deep Si RIE (Bosch)",
      state: "Thinned Substrate (<500nm) & nTSV Etched",
      channels: "3 / 3 Active (Direct S/D Access)",
      rsheet: "R_nTSV = 4.2 Ω / via"
    },
    {
      step: 10,
      title: "10. Backside Power Delivery (BSPDN) Metallization",
      desc: "Dual-damascene electroplating of thick backside copper power distribution rails (VDD and VSS). Decouples power distribution from frontside signal routing, eliminating IR drop and electromigration.",
      tool: "Lam SABRE Electroplating + AMAT CMP",
      chem: "CuSO4 acid plating bath + CMP polish",
      state: "Complete 2nm GAA Transistor with Backside Power",
      channels: "3 / 3 Active (Optimized BSPDN Architecture)",
      rsheet: "R_power_rail = 0.08 Ω/µm"
    }
  ];

  const flowModelParts = {};

  function buildMode6ProcessFlow() {
    const grp = sceneGroups.mode6;

    // Base Substrate
    const subGeo = new THREE.BoxGeometry(38, 4, 28);
    const subMat = new THREE.MeshStandardMaterial({ color: 0x1e2638, roughness: 0.7 });
    const sub = new THREE.Mesh(subGeo, subMat);
    sub.position.y = -2;
    grp.add(sub);

    // 1. Superlattice Layers (alternating Si and SiGe)
    const slGrp = new THREE.Group();
    const siMat = new THREE.MeshStandardMaterial({ color: 0x00f0ff, metalness: 0.8, roughness: 0.2 });
    const sigeMat = new THREE.MeshStandardMaterial({ color: 0xd97706, metalness: 0.6, roughness: 0.3 });

    for (let i = 0; i < 3; i++) {
      const sigeMesh = new THREE.Mesh(new THREE.BoxGeometry(22, 1.4, 12), sigeMat);
      sigeMesh.position.set(0, 1.5 + i * 3.4, 0);
      slGrp.add(sigeMesh);
      const siMesh = new THREE.Mesh(new THREE.BoxGeometry(22, 1.4, 12), siMat);
      siMesh.position.set(0, 3.2 + i * 3.4, 0);
      slGrp.add(siMesh);
    }
    grp.add(slGrp);
    flowModelParts.superlattice = slGrp;

    // 2. STI Oxide side isolation
    const stiGrp = new THREE.Group();
    const stiMat = new THREE.MeshStandardMaterial({ color: 0x475569, transparent: true, opacity: 0.7 });
    const sti1 = new THREE.Mesh(new THREE.BoxGeometry(7, 12, 28), stiMat);
    sti1.position.set(-15, 6, 0);
    const sti2 = new THREE.Mesh(new THREE.BoxGeometry(7, 12, 28), stiMat);
    sti2.position.set(15, 6, 0);
    stiGrp.add(sti1, sti2);
    grp.add(stiGrp);
    flowModelParts.sti = stiGrp;

    // 3. Dummy Poly-Si Gate
    const dummyGateGeo = new THREE.BoxGeometry(9, 14, 18);
    const dummyGateMat = new THREE.MeshStandardMaterial({ color: 0x94a3b8, metalness: 0.5, roughness: 0.5 });
    const dummyGate = new THREE.Mesh(dummyGateGeo, dummyGateMat);
    dummyGate.position.set(0, 7, 0);
    grp.add(dummyGate);
    flowModelParts.dummyGate = dummyGate;

    // 4. Source/Drain Epitaxial Blocks & Inner Spacers
    const sdGrp = new THREE.Group();
    const epiMat = new THREE.MeshStandardMaterial({ color: 0x00ff88, metalness: 0.6, roughness: 0.3 });
    const sBlock = new THREE.Mesh(new THREE.BoxGeometry(6.5, 12, 12), epiMat);
    sBlock.position.set(-11, 6, 0);
    const dBlock = new THREE.Mesh(new THREE.BoxGeometry(6.5, 12, 12), epiMat);
    dBlock.position.set(11, 6, 0);
    sdGrp.add(sBlock, dBlock);
    grp.add(sdGrp);
    flowModelParts.sourceDrain = sdGrp;

    // 6. Suspended Nanosheets (isolated 3 sheets)
    const sheetsGrp = new THREE.Group();
    for (let i = 0; i < 3; i++) {
      const sheet = new THREE.Mesh(new THREE.BoxGeometry(22, 1.4, 10), siMat);
      sheet.position.set(0, 3.2 + i * 3.4, 0);
      sheetsGrp.add(sheet);
    }
    grp.add(sheetsGrp);
    flowModelParts.suspendedSheets = sheetsGrp;

    // 7. 360° Conformal HKMG Gate
    const hkmgGateGeo = new THREE.BoxGeometry(9, 14, 15);
    const hkmgGateMat = new THREE.MeshStandardMaterial({
      color: 0x9d00ff,
      emissive: 0x4b0082,
      emissiveIntensity: 0.45,
      metalness: 0.9,
      roughness: 0.2,
      transparent: true,
      opacity: 0.82
    });
    const hkmgGate = new THREE.Mesh(hkmgGateGeo, hkmgGateMat);
    hkmgGate.position.set(0, 7, 0);
    grp.add(hkmgGate);
    flowModelParts.hkmgGate = hkmgGate;

    // 8. Frontside MOL Contacts & M0 Rails
    const molGrp = new THREE.Group();
    const ruMat = new THREE.MeshStandardMaterial({ color: 0x38bdf8, metalness: 0.95, roughness: 0.1 });
    const contact1 = new THREE.Mesh(new THREE.CylinderGeometry(1.2, 1.2, 7, 16), ruMat);
    contact1.position.set(-11, 15, 0);
    const contact2 = new THREE.Mesh(new THREE.CylinderGeometry(1.2, 1.2, 7, 16), ruMat);
    contact2.position.set(11, 15, 0);
    const m0Rail = new THREE.Mesh(new THREE.BoxGeometry(34, 1.8, 3), ruMat);
    m0Rail.position.set(0, 19, 0);
    molGrp.add(contact1, contact2, m0Rail);
    grp.add(molGrp);
    flowModelParts.molContacts = molGrp;

    // 9. Backside Nano-TSVs
    const tsvGrp = new THREE.Group();
    const cuMat = new THREE.MeshStandardMaterial({ color: 0xf97316, metalness: 0.95, roughness: 0.15 });
    const ntsv1 = new THREE.Mesh(new THREE.CylinderGeometry(1.4, 1.4, 7, 16), cuMat);
    ntsv1.position.set(-11, -3.5, -4);
    const ntsv2 = new THREE.Mesh(new THREE.CylinderGeometry(1.4, 1.4, 7, 16), cuMat);
    ntsv2.position.set(11, -3.5, 4);
    tsvGrp.add(ntsv1, ntsv2);
    grp.add(tsvGrp);
    flowModelParts.nanoTSVs = tsvGrp;

    // 10. Backside Power Distribution Rails (VDD & VSS)
    const bspdnGrp = new THREE.Group();
    const vddRail = new THREE.Mesh(new THREE.BoxGeometry(36, 3, 5), cuMat);
    vddRail.position.set(0, -7.5, -4);
    const vssRail = new THREE.Mesh(new THREE.BoxGeometry(36, 3, 5), cuMat);
    vssRail.position.set(0, -7.5, 4);
    bspdnGrp.add(vddRail, vssRail);
    grp.add(bspdnGrp);
    flowModelParts.backsideRails = bspdnGrp;

    // Set initial step visibility
    updateFlowStepVisuals(1);
  }

  function updateFlowStepVisuals(step) {
    if (!flowModelParts.superlattice) return;
    flowModelParts.superlattice.visible = (step <= 5);
    flowModelParts.sti.visible = (step >= 2);
    flowModelParts.dummyGate.visible = (step === 3 || step === 4);
    flowModelParts.sourceDrain.visible = (step >= 4);
    flowModelParts.suspendedSheets.visible = (step >= 6);
    flowModelParts.hkmgGate.visible = (step >= 7);
    flowModelParts.molContacts.visible = (step >= 8);
    flowModelParts.nanoTSVs.visible = (step >= 9);
    flowModelParts.backsideRails.visible = (step >= 10);
  }

  function setFlowStep(stepIndex) {
    if (stepIndex < 1 || stepIndex > 10) return;
    state.flowStep = stepIndex;

    updateFlowStepVisuals(stepIndex);

    document.querySelectorAll('.flow-timeline-node').forEach(node => {
      const s = parseInt(node.getAttribute('data-flow-step'), 10);
      node.classList.toggle('active', s === stepIndex);
      node.classList.toggle('completed', s < stepIndex);
    });

    const data = PROCESS_FLOW_STEPS[stepIndex - 1];
    const badge = document.getElementById('flow-step-counter');
    const title = document.getElementById('flow-step-title');
    const desc = document.getElementById('flow-step-desc');
    const tool = document.getElementById('flow-tool-tag');
    const chem = document.getElementById('flow-chemistry-tag');
    const eState = document.getElementById('flow-elec-state');
    const eChannels = document.getElementById('flow-elec-channels');
    const eRsheet = document.getElementById('flow-elec-rsheet');

    if (badge) badge.textContent = `Step ${stepIndex} / 10`;
    if (title) title.textContent = data.title;
    if (desc) desc.textContent = data.desc;
    if (tool) tool.textContent = data.tool;
    if (chem) chem.textContent = data.chem;
    if (eState) eState.textContent = data.state;
    if (eChannels) eChannels.textContent = data.channels;
    if (eRsheet) eRsheet.textContent = data.rsheet;

    playClick();
  }

  function runFlowAutoPlay() {
    if (!state.isFlowPlaying) return;
    let nextStep = state.flowStep >= 10 ? 1 : state.flowStep + 1;
    setFlowStep(nextStep);
    state.flowTimer = setTimeout(runFlowAutoPlay, 3200);
  }

  // ==========================================================================
  // MODE 7: Process-Circuit Chain & Monte Carlo 3D Visualizer (Feature 1 & 2)
  // ==========================================================================
  function buildMode7ProcessCircuitMC() {
    const grp = sceneGroups.mode7;

    const stageGeo = new THREE.BoxGeometry(45, 2.5, 30);
    const stageMat = new THREE.MeshStandardMaterial({ color: 0x111622, metalness: 0.8, roughness: 0.3 });
    const stage = new THREE.Mesh(stageGeo, stageMat);
    stage.position.y = 0;
    grp.add(stage);

    const cellGrid = new THREE.GridHelper(40, 20, 0x00f0ff, 0x1e293b);
    cellGrid.position.y = 1.3;
    grp.add(cellGrid);

    // Inverter paired gates
    const nmos = new THREE.Mesh(new THREE.BoxGeometry(10, 8, 12), new THREE.MeshStandardMaterial({ color: 0x00f0ff, metalness: 0.8, roughness: 0.2 }));
    nmos.position.set(-10, 5.5, 0);
    grp.add(nmos);

    const pmos = new THREE.Mesh(new THREE.BoxGeometry(10, 8, 12), new THREE.MeshStandardMaterial({ color: 0x9d00ff, metalness: 0.8, roughness: 0.2 }));
    pmos.position.set(10, 5.5, 0);
    grp.add(pmos);

    const bridge = new THREE.Mesh(new THREE.BoxGeometry(18, 1.6, 2.5), new THREE.MeshStandardMaterial({ color: 0x00ff88, metalness: 0.9, roughness: 0.1 }));
    bridge.position.set(0, 11, 0);
    grp.add(bridge);

    const capGeo = new THREE.CylinderGeometry(3.5, 3.5, 6, 20);
    const capMat = new THREE.MeshStandardMaterial({ color: 0xffb800, metalness: 0.9, roughness: 0.2 });
    const cap = new THREE.Mesh(capGeo, capMat);
    cap.position.set(0, 5, -9);
    grp.add(cap);
  }

  // ==========================================================================
  // Mode Switching & Camera Transitions
  // ==========================================================================
  function switchMode(modeNumber, playAudio = true) {
    state.activeMode = modeNumber;

    // Toggle Three.js Groups
    Object.keys(sceneGroups).forEach((key, idx) => {
      sceneGroups[key].visible = (idx + 1 === modeNumber);
    });

    // Update UI active buttons
    document.querySelectorAll('.module-btn').forEach(btn => {
      const targetMode = parseInt(btn.getAttribute('data-mode'), 10);
      btn.classList.toggle('active', targetMode === modeNumber);
    });

    // Update Viewport HUD titles
    const titles = [
      "3D GigaFab Digital Twin – Cleanroom, AMHS & Subfab",
      "12 Orders of Magnitude Scale Journey (1.00 km to 0.2 nm)",
      "High-NA EUV Scanner Lab (0.55 NA vs 0.33 NA)",
      "GAA Nanosheet & Backside Power 3D Transistor Lab",
      "2.5D / 3D Advanced Packaging & HBM4 Exploder",
      "Step-by-Step Process Flow Simulator (10-Step GAA Flow)",
      "Process-to-Device-to-Circuit Chain & Monte Carlo Variation"
    ];
    const tags = [
      "DIGITAL TWIN", "PHYSICAL SCALE", "LITHOGRAPHY OPTICS", "TRANSISTOR PHYSICS", "HPC PACKAGING",
      "FABRICATION SEQUENCE", "CIRCUIT VARIATION & MC"
    ];

    const hudTitle = document.getElementById('hud-mode-title');
    const hudTag = document.getElementById('hud-mode-tag');
    if (hudTitle && titles[modeNumber - 1]) hudTitle.textContent = titles[modeNumber - 1];
    if (hudTag && tags[modeNumber - 1]) hudTag.textContent = tags[modeNumber - 1];

    // Show/Hide Mode specific control cards in Left Sidebar
    document.querySelectorAll('.mode-control-deck-section').forEach(sec => {
      const secMode = parseInt(sec.getAttribute('data-mode'), 10);
      sec.style.display = (secMode === modeNumber) ? 'flex' : 'none';
    });

    // Camera preset transitions per mode
    transitionCameraForMode(modeNumber);

    // Show/hide Scale Journey HUD
    const scaleHud = document.getElementById('scale-navigator-hud');
    if (scaleHud) {
      scaleHud.style.display = (modeNumber === 2) ? 'flex' : 'none';
    }

    if (playAudio) playModeShift();
  }

  function transitionCameraForMode(mode) {
    if (!camera || !controls) return;
    let targetPos, targetLookAt;

    switch (mode) {
      case 1: // GigaFab
        targetPos = new THREE.Vector3(120, 95, 170);
        targetLookAt = new THREE.Vector3(0, 10, 0);
        break;
      case 2: // Scale Journey
        targetPos = new THREE.Vector3(0, 30, 45);
        targetLookAt = new THREE.Vector3(0, 0, 0);
        break;
      case 3: // High-NA EUV
        targetPos = new THREE.Vector3(-10, 35, 65);
        targetLookAt = new THREE.Vector3(-10, 14, 0);
        break;
      case 4: // GAA Nanosheet
        targetPos = new THREE.Vector3(0, 22, 42);
        targetLookAt = new THREE.Vector3(0, 7.5, 0);
        break;
      case 5: // 3D Packaging
        targetPos = new THREE.Vector3(55, 45, 65);
        targetLookAt = new THREE.Vector3(0, 12, 0);
        break;
      case 6: // Process Flow Simulator
        targetPos = new THREE.Vector3(0, 24, 48);
        targetLookAt = new THREE.Vector3(0, 7, 0);
        break;
      case 7: // Process-to-Circuit & MC
        targetPos = new THREE.Vector3(25, 26, 38);
        targetLookAt = new THREE.Vector3(0, 6, 0);
        break;
      default:
        targetPos = new THREE.Vector3(120, 95, 170);
        targetLookAt = new THREE.Vector3(0, 10, 0);
    }

    animateCamera(targetPos, targetLookAt, 800);
  }

  function animateCamera(newPos, newLookAt, duration = 800) {
    const startPos = camera.position.clone();
    const startLookAt = controls.target.clone();
    const startTime = performance.now();

    function step() {
      const elapsed = performance.now() - startTime;
      const progress = Math.min(elapsed / duration, 1.0);
      const ease = 0.5 - 0.5 * Math.cos(progress * Math.PI); // ease-in-out

      camera.position.lerpVectors(startPos, newPos, ease);
      controls.target.lerpVectors(startLookAt, newLookAt, ease);
      controls.update();

      if (progress < 1.0) {
        requestAnimationFrame(step);
      }
    }
    requestAnimationFrame(step);
  }

  // ==========================================================================
  // Mode 2: Scale Journey Traverser
  // ==========================================================================
  function setScaleStep(index) {
    if (index < 0 || index >= SCALE_DATA.length) return;
    state.scaleIndex = index;
    const data = SCALE_DATA[index];

    // Update Scale HUD elements
    const curLabel = document.getElementById('scale-current-name');
    const curSci = document.getElementById('scale-current-sci');
    const curDesc = document.getElementById('scale-current-desc');
    const hudScale = document.getElementById('electrical-hud-scale');
    if (curLabel) curLabel.textContent = `${data.name} (${data.meters})`;
    if (curSci) curSci.textContent = data.scientific;
    if (curDesc) curDesc.textContent = data.desc;
    if (hudScale) hudScale.textContent = `${data.scientific} Scale`;

    // Update active node styling
    document.querySelectorAll('.scale-step-node').forEach((node, i) => {
      node.classList.toggle('active', i === index);
    });

    // Smooth camera transition to target scale
    const targetPos = new THREE.Vector3(...data.camPos);
    const targetLookAt = new THREE.Vector3(...data.camTarget);
    animateCamera(targetPos, targetLookAt, 1000);

    playClick();
  }

  function toggleAutoTour() {
    state.isTouring = !state.isTouring;
    const tourBtn = document.getElementById('btn-tour-toggle');
    if (tourBtn) {
      tourBtn.textContent = state.isTouring ? "Pause Scale Tour" : "Auto Scale Tour";
      tourBtn.classList.toggle('active', state.isTouring);
    }

    if (state.isTouring) {
      runTourStep();
    } else if (state.tourTimer) {
      clearTimeout(state.tourTimer);
    }
  }

  function runTourStep() {
    if (!state.isTouring) return;
    let nextIdx = (state.scaleIndex + 1) % SCALE_DATA.length;
    setScaleStep(nextIdx);
    state.tourTimer = setTimeout(runTourStep, 4200);
  }

  // ==========================================================================
  // Scientific Equation Solvers
  // ==========================================================================
  function updateEUVCalculations() {
    // CD = k1 * (lambda / NA)
    // DOF = k2 * (lambda / (NA^2))
    const lambda = state.lambda; // 13.5 nm
    const na = state.naValue;
    const k1 = state.k1;
    const k2 = state.k2;

    const cd = (k1 * (lambda / na)).toFixed(2);
    const dof = (k2 * (lambda / (na * na))).toFixed(2);
    const halfPitch = (0.5 * (lambda / na)).toFixed(2);

    const cdElem = document.getElementById('calc-cd-val');
    const dofElem = document.getElementById('calc-dof-val');
    const hpElem = document.getElementById('calc-halfpitch-val');
    if (cdElem) cdElem.textContent = `${cd} nm`;
    if (dofElem) dofElem.textContent = `${dof} nm`;
    if (hpElem) hpElem.textContent = `${halfPitch} nm`;
  }

  function updateTransistorCalculations() {
    const vgs = state.gateVoltage;
    const vth = 0.35; // Threshold voltage (V)
    let ids = 0;

    if (vgs > vth) {
      // Saturation current model: I_DS ~ W * (V_GS - V_th)^alpha
      const overdrive = vgs - vth;
      ids = (1.85 * Math.pow(overdrive, 1.4)).toFixed(2);
    }

    const idsElem = document.getElementById('calc-ids-val');
    if (idsElem) idsElem.textContent = `${ids} mA/µm`;

    // Dynamic electron speed
    state.electronSpeedMultiplier = Math.max(0.05, (vgs - 0.2) * 2.0);

    // Synchronize full Process-to-Circuit physics chain
    solveProcessDeviceCircuitChain();
  }

  // ==========================================================================
  // ECE Physics Chain: Process -> Device -> Circuit (Feature 1, 4, 5)
  // ==========================================================================
  function solveProcessDeviceCircuitChain() {
    const dose = state.euvDose; // nominal 45 mJ/cm2
    const focus = state.euvFocus; // nominal 0 nm
    const tns = state.sheetThickness; // nominal 5.0 nm
    const wns = state.sheetWidth; // nominal 30 nm
    const rvia = state.contactViaRes; // nominal 12 Ohms
    const eot = state.eot; // nominal 1.10 nm

    // 1. Process -> Physical Gate Length & Quantum Confinement
    const deltaLgDose = (dose - 45) * 0.09;
    const deltaLgFocus = Math.abs(focus) * 0.05;
    const Lg = Math.max(8.0, Math.min(18.0, 12.0 + deltaLgDose + deltaLgFocus));

    // Quantum confinement shift: ΔE_C ~ hbar^2 * pi^2 / (2 * m* * Tns^2)
    const quantumShift = (0.13 / Math.pow(tns / 5.0, 2)) - 0.13;

    // DIBL & short-channel roll-off
    const dibl = 45 * Math.pow(tns / 5.0, 1.6) * (12.0 / Lg); // mV/V
    const eotShift = (eot - 1.10) * 0.08;

    let vth = 0.348 + quantumShift + eotShift - (dibl * 0.75 / 1000);
    vth = Math.max(0.18, Math.min(0.65, vth));

    // Effective width for 3 vertically stacked sheets: Weff = 3 * (2*Wns + 2*Tns)
    const weffTotal = 3 * (2 * wns + 2 * tns); // nm (nominal ~210nm)

    // Drive current Ion (mA/um) with series resistance & ballistic transport efficiency
    const vdd = 0.75;
    const overdrive = Math.max(0.02, vdd - vth);
    const intrinsicIon = 1.95 * Math.pow(overdrive / 0.402, 1.32);
    const rPenalty = 1.0 + (rvia / 12.0 - 1.0) * 0.18;
    let ion = intrinsicIon / rPenalty;

    // Subthreshold Swing: SS = 60 * (1 + Cdep/Cox)
    const ss = 60.0 * (1.0 + 0.075 * (eot / 1.10) * (tns / 5.0));

    // Off-state leakage current (subthreshold + GIDL)
    let ioff = (12.0 * Math.pow(10, -(vth / (ss / 1000)))) + 4.5; // pA/um

    // Gate capacitance: Cox * Weff * Lg + 2 * Cfringe
    const epsOx = 3.9 * 8.854e-14; // F/cm
    const cox = (epsOx / (eot * 1e-7)) * 1e-4; // F/um2
    const cgg = ((cox * (weffTotal / 1000) * (Lg / 1000)) + 0.32 * (weffTotal / 1000)) * 1e15; // fF

    // Intrinsic gate delay: tau = Cgg * Vdd / Ion
    const tau = (cgg * 1e-15 * vdd) / ((ion * (weffTotal / 1000)) * 1e-3) * 1e12; // ps

    // Inverter propagation delay (FO1): loaded with standard interconnect wire capacitance
    const cWire = 0.45; // fF
    const cLoadFO1 = cgg + cWire;
    let tpd = (cLoadFO1 * 1e-15 * vdd) / (2 * ((ion * (weffTotal / 1000)) * 1e-3)) * 1e12; // ps
    tpd = Math.max(1.2, tpd);

    // Fan-Out-of-4 (FO4) Delay: 4 * gate load + wire
    let fo4 = tpd * 2.85 + 0.35; // ps

    // 11-Stage Ring Oscillator Frequency: f_osc = 1 / (2 * N * tpd)
    let fosc = 1.0 / (2 * 11 * (tpd * 1e-12)) * 1e-9; // GHz

    // Active Dynamic Power: Pdyn = alpha * Ceff * Vdd^2 * f
    let pdyn = 0.15 * cLoadFO1 * 1e-15 * Math.pow(vdd, 2) * (5.0e9) * 1e6; // uW / gate

    // 6T SRAM Static Noise Margin (SNM) analytical butterfly curve modeling
    let rsnm = (overdrive / Math.SQRT2) * 0.62 * 1000; // mV
    let hsnm = (overdrive / Math.SQRT2) * 0.94 * 1000; // mV
    let wtp = overdrive * 0.84 * 1000; // mV
    let cellLeakage = (ioff * (weffTotal / 1000)) * 1.5; // pA

    // Channel Sheet Resistance
    const rsheet = 380 + (tns < 5.0 ? (5.0 - tns) * 80 : 0);

    // 2. Feature 4: Defect Penalty Injection
    const defect = state.activeDefect;
    if (defect === 'particle') {
      ioff *= 48.0;
      cellLeakage *= 52.0;
      tpd += 0.85;
      fo4 += 2.4;
      fosc *= 0.82;
      rsnm = Math.max(25, rsnm - 55);
    } else if (defect === 'bridge') {
      tpd = 99.9;
      fo4 = 99.9;
      fosc = 0.0;
      rsnm = 0;
      hsnm = 0;
      wtp = 0;
      ion = 0.02;
    } else if (defect === 'void') {
      tpd *= 2.9;
      fo4 *= 3.1;
      fosc *= 0.32;
      pdyn *= 0.45;
      rsnm = Math.max(10, rsnm - 85);
    } else if (defect === 'pinhole') {
      ioff *= 8500.0;
      cellLeakage *= 9200.0;
      vth -= 0.18;
      rsnm = Math.max(0, rsnm - 120);
    } else if (defect === 'collapse') {
      tpd = 99.9;
      fo4 = 99.9;
      fosc = 0.0;
    }

    // Store in state
    state.extractedVth = vth;
    state.extractedIon = ion;
    state.extractedTpd = tpd;
    state.extractedFo4 = fo4;
    state.extractedFosc = fosc;
    state.extractedPdyn = pdyn;
    state.extractedRsnm = rsnm;
    state.extractedHsnm = hsnm;
    state.extractedWtp = wtp;
    state.extractedLeakage = cellLeakage;

    // 3. Update DOM Elements
    const elDose = document.getElementById('val-param-dose');
    const elFocus = document.getElementById('val-param-focus');
    const elTns = document.getElementById('val-param-tns');
    const elWns = document.getElementById('val-param-wns');
    const elRvia = document.getElementById('val-param-rvia');
    const elEot = document.getElementById('val-param-eot');

    if (elDose) elDose.textContent = `${dose} mJ`;
    if (elFocus) elFocus.textContent = `${focus > 0 ? '+' : ''}${focus} nm`;
    if (elTns) elTns.textContent = `${tns.toFixed(1)} nm`;
    if (elWns) elWns.textContent = `${wns} nm`;
    if (elRvia) elRvia.textContent = `${rvia} Ω`;
    if (elEot) elEot.textContent = `${eot.toFixed(2)} nm`;

    // Multi-Scale Live Electrical Zoom HUD (Feature 5)
    const hudVth = document.getElementById('hud-vth-val');
    const hudIon = document.getElementById('hud-ion-val');
    const hudTau = document.getElementById('hud-tau-val');
    const hudSs = document.getElementById('hud-ss-val');
    const hudRsheet = document.getElementById('hud-rsheet-val');
    const hudCgg = document.getElementById('hud-cgg-val');

    if (hudVth) hudVth.textContent = `${(vth * 1000).toFixed(0)} mV`;
    if (hudIon) hudIon.textContent = `${ion.toFixed(2)} mA/µm`;
    if (hudTau) hudTau.textContent = `${tau.toFixed(2)} ps`;
    if (hudSs) hudSs.textContent = `${ss.toFixed(1)} mV/dec`;
    if (hudRsheet) hudRsheet.textContent = `${rsheet.toFixed(0)} Ω/□`;
    if (hudCgg) hudCgg.textContent = `${cgg.toFixed(2)} fF/µm`;

    // ECE Circuit Lab Tab 4 (Feature 1)
    const circTpd = document.getElementById('circ-tpd-val');
    const circFo4 = document.getElementById('circ-fo4-val');
    const circFosc = document.getElementById('circ-fosc-val');
    const circPdyn = document.getElementById('circ-pdyn-val');
    const circRsnm = document.getElementById('circ-rsnm-val');
    const circHsnm = document.getElementById('circ-hsnm-val');
    const circWtp = document.getElementById('circ-wtp-val');
    const circLeak = document.getElementById('circ-leakage-val');

    if (circTpd) circTpd.textContent = tpd > 90 ? "FAIL (Open)" : `${tpd.toFixed(2)} ps`;
    if (circFo4) circFo4.textContent = fo4 > 90 ? "FAIL (Timing)" : `${fo4.toFixed(2)} ps`;
    if (circFosc) circFosc.textContent = fosc <= 0 ? "0.00 GHz" : `${fosc.toFixed(2)} GHz`;
    if (circPdyn) circPdyn.textContent = `${pdyn.toFixed(2)} µW/gate`;
    if (circRsnm) {
      circRsnm.textContent = `${rsnm.toFixed(0)} mV`;
      circRsnm.style.color = rsnm > 120 ? 'var(--green-primary)' : (rsnm > 50 ? 'var(--amber-primary)' : 'var(--red-primary)');
    }
    if (circHsnm) circHsnm.textContent = `${hsnm.toFixed(0)} mV`;
    if (circWtp) circWtp.textContent = `${wtp.toFixed(0)} mV`;
    if (circLeak) circLeak.textContent = `${cellLeakage.toFixed(1)} pA/cell`;
  }

  // ==========================================================================
  // Defect & Yield Visualizer (Feature 4)
  // ==========================================================================
  const DEFECT_DATA = {
    none: {
      title: "STATUS: NOMINAL DEFECT-FREE OPERATION",
      desc: "All standard cells, SRAM bitcells, and interconnect lines functioning within ±3σ design specification.",
      icon: "✓",
      class: "good",
      yield: 94.2,
      dpw: "78 / 82",
      d0: "0.07"
    },
    particle: {
      title: "PARASITIC SHORT: NANO-PARTICLE BRIDGING",
      desc: "Sub-10nm airborne slurry particle bridging nanosheets 1 & 2. S/D leakage surges by 48×; ring oscillator frequency degrades by 18%.",
      icon: "⚠",
      class: "warn",
      yield: 71.4,
      dpw: "59 / 82",
      d0: "0.42"
    },
    bridge: {
      title: "FATAL FAILURE: SHEET STICTION COLLAPSE",
      desc: "Surface tension during wet SiGe release caused physical nanosheet bridging. Permanent Stuck-At-0 ground fault. Bitcell inoperable.",
      icon: "✖",
      class: "bad",
      yield: 42.1,
      dpw: "35 / 82",
      d0: "1.15"
    },
    void: {
      title: "POWER GRID FAULT: NANO-TSV VOID OPEN",
      desc: "Electromigration void in backside power contact via. Dynamic IR drop surges > 480mV, causing catastrophic timing closure violation.",
      icon: "⚠",
      class: "bad",
      yield: 63.8,
      dpw: "52 / 82",
      d0: "0.58"
    },
    pinhole: {
      title: "DIELECTRIC BREAKDOWN: HKMG PINHOLE",
      desc: "Localized HfO2 oxide rupture. Direct quantum tunneling gate leakage (I_gate > 120µA). Cell thermal runaway hazard.",
      icon: "⚡",
      class: "bad",
      yield: 38.5,
      dpw: "32 / 82",
      d0: "1.34"
    },
    collapse: {
      title: "LITHO OPEN: EUV PATTERN COLLAPSE",
      desc: "Extreme aspect-ratio photoresist collapse under High-NA EUV exposure. Broken M0 signal line causing severed clock tree net.",
      icon: "✖",
      class: "bad",
      yield: 51.2,
      dpw: "42 / 82",
      d0: "0.88"
    }
  };

  let activeDefect3DObject = null;

  function applyDefect(defectId) {
    state.activeDefect = defectId;
    const def = DEFECT_DATA[defectId] || DEFECT_DATA.none;

    // Update defect chips active state
    document.querySelectorAll('.defect-chip').forEach(chip => {
      chip.classList.toggle('active', chip.getAttribute('data-defect-id') === defectId);
    });

    // Update Defect Fail Banner
    const banner = document.getElementById('defect-fail-banner');
    const icon = document.getElementById('defect-status-icon');
    const title = document.getElementById('defect-status-title');
    const desc = document.getElementById('defect-status-desc');
    const yPct = document.getElementById('yield-pct-val');
    const yDpw = document.getElementById('yield-dpw-val');
    const yD0 = document.getElementById('yield-d0-val');

    if (banner) {
      banner.style.borderColor = (defectId === 'none') ? 'var(--cyan-primary)' : 'var(--red-primary)';
      banner.style.background = (defectId === 'none')
        ? 'linear-gradient(135deg, rgba(0, 240, 255, 0.1), rgba(157, 0, 255, 0.05))'
        : 'linear-gradient(135deg, rgba(255, 51, 102, 0.18), rgba(255, 184, 0, 0.1))';
    }
    if (icon) icon.textContent = def.icon;
    if (title) {
      title.textContent = def.title;
      title.style.color = (defectId === 'none') ? 'var(--cyan-primary)' : 'var(--red-primary)';
    }
    if (desc) desc.textContent = def.desc;

    if (yPct) {
      yPct.textContent = `${def.yield}%`;
      yPct.className = `yield-dial-val ${def.class}`;
    }
    if (yDpw) {
      yDpw.textContent = def.dpw;
      yDpw.className = `yield-dial-val ${def.class}`;
    }
    if (yD0) {
      yD0.textContent = def.d0;
      yD0.className = `yield-dial-val ${def.class}`;
    }

    // 3D Visual Fault Marker Injection
    if (activeDefect3DObject) {
      if (activeDefect3DObject.parent) activeDefect3DObject.parent.remove(activeDefect3DObject);
      activeDefect3DObject = null;
    }

    if (defectId !== 'none') {
      const markerGrp = new THREE.Group();
      const hazardMat = new THREE.MeshStandardMaterial({
        color: 0xff3366,
        emissive: 0xff0044,
        emissiveIntensity: 1.8,
        wireframe: true
      });

      if (defectId === 'particle') {
        const pMesh = new THREE.Mesh(new THREE.DodecahedronGeometry(2.0), hazardMat);
        pMesh.position.set(0, 5.5, 2.5);
        markerGrp.add(pMesh);
      } else if (defectId === 'bridge') {
        const bMesh = new THREE.Mesh(new THREE.CylinderGeometry(1.2, 1.2, 4.5, 16), hazardMat);
        bMesh.position.set(2, 5.5, 0);
        markerGrp.add(bMesh);
      } else if (defectId === 'void') {
        const vMesh = new THREE.Mesh(new THREE.SphereGeometry(2.2, 16, 16), hazardMat);
        vMesh.position.set(-14, -3.5, -7);
        markerGrp.add(vMesh);
      } else if (defectId === 'pinhole') {
        const pinMesh = new THREE.Mesh(new THREE.TorusGeometry(2.0, 0.4, 8, 20), hazardMat);
        pinMesh.position.set(0, 7.5, 6);
        markerGrp.add(pinMesh);
      } else if (defectId === 'collapse') {
        const cMesh = new THREE.Mesh(new THREE.BoxGeometry(4, 3, 4), hazardMat);
        cMesh.position.set(0, 18, 0);
        markerGrp.add(cMesh);
      }

      sceneGroups.mode4.add(markerGrp);
      activeDefect3DObject = markerGrp;
    }

    solveProcessDeviceCircuitChain();

    if (defectId !== 'none') playLaserPulse();
    else playClick();
  }

  // ==========================================================================
  // Monte Carlo Variation Engine & Interactive Histogram (Feature 2)
  // ==========================================================================
  function randn_bm() {
    let u = 0, v = 0;
    while (u === 0) u = Math.random();
    while (v === 0) v = Math.random();
    return Math.sqrt(-2.0 * Math.log(u)) * Math.cos(2.0 * Math.PI * v);
  }

  function runMonteCarloSimulation() {
    const N = state.mcSamples || 50;
    const results = [];

    const baseTns = state.sheetThickness;
    const baseLg = 12.0 + (state.euvDose - 45) * 0.09;
    const baseRvia = state.contactViaRes;
    const baseEot = state.eot;

    for (let i = 0; i < N; i++) {
      const tnsSample = Math.max(3.0, baseTns + randn_bm() * 0.35);
      const lgSample = Math.max(8.0, baseLg + randn_bm() * 0.82);
      const rviaSample = Math.max(2.0, baseRvia + randn_bm() * 2.6);
      const eotSample = Math.max(0.7, baseEot + randn_bm() * 0.045);
      const vthRdf = randn_bm() * 0.016;

      const qShift = (0.13 / Math.pow(tnsSample / 5.0, 2)) - 0.13;
      const diblSample = 45 * Math.pow(tnsSample / 5.0, 1.6) * (12.0 / lgSample);
      let vth = 0.348 + qShift + (eotSample - 1.10) * 0.08 + vthRdf - (diblSample * 0.75 / 1000);
      vth = Math.max(0.18, Math.min(0.65, vth));

      const weff = 3 * (2 * state.sheetWidth + 2 * tnsSample);
      const overdrive = Math.max(0.02, 0.75 - vth);
      const intrinsicIon = 1.95 * Math.pow(overdrive / 0.402, 1.32);
      const rPenalty = 1.0 + (rviaSample / 12.0 - 1.0) * 0.18;
      const ion = intrinsicIon / rPenalty;

      const cLoad = ((1.8e-15 / 1.10) * eotSample * (weff / 210) * (lgSample / 12.0)) * 1e15 + 0.45;
      const tpd = Math.max(1.2, (cLoad * 1e-15 * 0.75) / (2 * (ion * (weff / 1000) * 1e-3)) * 1e12);
      const fo4 = tpd * 2.85 + 0.35;
      const fosc = 1.0 / (2 * 11 * (tpd * 1e-12)) * 1e-9;
      const pdyn = 0.15 * cLoad * 1e-15 * Math.pow(0.75, 2) * (5.0e9) * 1e6;
      const rsnm = (overdrive / Math.SQRT2) * 0.62 * 1000;

      results.push({
        vth: vth * 1000,
        ion: ion,
        fo4: fo4,
        fosc: fosc,
        power: pdyn,
        snm: rsnm
      });
    }

    state.mcResults = results;
    renderMonteCarloChart();
    playLaserPulse();
  }

  function renderMonteCarloChart() {
    const canvas = document.getElementById('mc-histogram-canvas');
    if (!canvas || !state.mcResults || state.mcResults.length === 0) return;
    const ctx = canvas.getContext('2d');
    const width = canvas.width;
    const height = canvas.height;

    ctx.clearRect(0, 0, width, height);

    const metricKey = state.mcMetric || 'fo4';
    const values = state.mcResults.map(r => r[metricKey]);

    let min = Infinity, max = -Infinity, sum = 0;
    values.forEach(v => {
      if (v < min) min = v;
      if (v > max) max = v;
      sum += v;
    });
    const mean = sum / values.length;
    let variance = 0;
    values.forEach(v => {
      variance += Math.pow(v - mean, 2);
    });
    const std = Math.sqrt(variance / values.length);

    const elMean = document.getElementById('mc-stat-mean');
    const elStd = document.getElementById('mc-stat-std');
    const elSpread = document.getElementById('mc-stat-spread');
    const elYield = document.getElementById('mc-stat-yield');

    const unitMap = { fo4: 'ps', vth: 'mV', ion: 'mA/µm', snm: 'mV', power: 'µW' };
    const unit = unitMap[metricKey] || '';

    if (elMean) elMean.textContent = `${mean.toFixed(2)} ${unit}`;
    if (elStd) elStd.textContent = `${std.toFixed(2)} ${unit}`;
    if (elSpread) elSpread.textContent = `±${((3 * std / mean) * 100).toFixed(1)}%`;
    if (elYield) {
      const yieldEstimate = Math.min(99.9, Math.max(88.0, 100.0 - (std / mean) * 60.0));
      elYield.textContent = `${yieldEstimate.toFixed(1)}%`;
    }

    const numBins = 14;
    const binWidth = (max - min) / numBins || 1;
    const bins = new Array(numBins).fill(0);
    values.forEach(v => {
      const bIdx = Math.min(numBins - 1, Math.floor((v - min) / binWidth));
      bins[bIdx]++;
    });
    const maxBinCount = Math.max(...bins, 1);

    const padX = 28;
    const padY = 22;
    const chartW = width - padX * 2;
    const chartH = height - padY * 2;

    ctx.strokeStyle = 'rgba(255, 255, 255, 0.08)';
    ctx.lineWidth = 1;
    for (let g = 0; g <= 3; g++) {
      const y = padY + (chartH / 3) * g;
      ctx.beginPath();
      ctx.moveTo(padX, y);
      ctx.lineTo(width - padX, y);
      ctx.stroke();
    }

    const barW = chartW / numBins;
    for (let i = 0; i < numBins; i++) {
      const h = (bins[i] / maxBinCount) * chartH;
      const x = padX + i * barW;
      const y = height - padY - h;

      const grad = ctx.createLinearGradient(x, y, x, height - padY);
      grad.addColorStop(0, 'rgba(0, 240, 255, 0.85)');
      grad.addColorStop(1, 'rgba(157, 0, 255, 0.45)');

      ctx.fillStyle = grad;
      ctx.fillRect(x + 1, y, barW - 2, h);

      ctx.strokeStyle = 'rgba(0, 240, 255, 0.6)';
      ctx.strokeRect(x + 1, y, barW - 2, h);
    }

    ctx.beginPath();
    ctx.strokeStyle = '#00ff88';
    ctx.lineWidth = 2;
    for (let px = 0; px <= chartW; px += 2) {
      const val = min + (px / chartW) * (max - min);
      const normY = (1.0 / (std * Math.sqrt(2 * Math.PI))) * Math.exp(-0.5 * Math.pow((val - mean) / std, 2));
      const peakNorm = 1.0 / (std * Math.sqrt(2 * Math.PI));
      const py = height - padY - (normY / peakNorm) * chartH * 0.95;
      if (px === 0) ctx.moveTo(padX + px, py);
      else ctx.lineTo(padX + px, py);
    }
    ctx.stroke();

    const meanPx = padX + ((mean - min) / (max - min || 1)) * chartW;
    ctx.beginPath();
    ctx.setLineDash([4, 3]);
    ctx.strokeStyle = '#ffb800';
    ctx.lineWidth = 1.5;
    ctx.moveTo(meanPx, padY);
    ctx.lineTo(meanPx, height - padY);
    ctx.stroke();
    ctx.setLineDash([]);

    ctx.fillStyle = '#64748b';
    ctx.font = '9px monospace';
    ctx.textAlign = 'left';
    ctx.fillText(`${min.toFixed(1)} ${unit}`, padX, height - 6);
    ctx.textAlign = 'right';
    ctx.fillText(`${max.toFixed(1)} ${unit}`, width - padX, height - 6);
    ctx.textAlign = 'center';
    ctx.fillStyle = '#ffb800';
    ctx.fillText(`µ = ${mean.toFixed(2)}`, meanPx, padY - 6);
  }

  // ==========================================================================
  // Event Listeners & UI Controls
  // ==========================================================================
  function setupEventListeners() {
    // Mode Switcher Buttons
    document.querySelectorAll('.module-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const mode = parseInt(btn.getAttribute('data-mode'), 10);
        switchMode(mode);
      });
    });

    // Mode 1: Explode Slider
    const explodeSlider = document.getElementById('slider-explode');
    if (explodeSlider) {
      explodeSlider.addEventListener('input', (e) => {
        state.explodeProgress = parseFloat(e.target.value) / 100;
        const valBadge = document.getElementById('val-explode');
        if (valBadge) valBadge.textContent = `${e.target.value}%`;
      });
    }

    // Mode 1: Layer Toggles
    setupToggle('toggle-roof', (active) => {
      state.roofVisible = active;
      if (fabLayers.ceiling) fabLayers.ceiling.visible = active;
    });
    setupToggle('toggle-amhs', (active) => {
      state.amhsVisible = active;
      if (fabLayers.amhs) fabLayers.amhs.visible = active;
    });
    setupToggle('toggle-subfab', (active) => {
      state.subfabVisible = active;
      if (fabLayers.subfab) fabLayers.subfab.visible = active;
    });
    setupToggle('toggle-airflow', (active) => {
      state.airflowVisible = active;
      if (airflowParticles) airflowParticles.visible = active;
    });

    // Camera Presets (Mode 1)
    document.querySelectorAll('[data-camera-preset]').forEach(btn => {
      btn.addEventListener('click', () => {
        const preset = btn.getAttribute('data-camera-preset');
        applyCameraPreset(preset);
      });
    });

    // Mode 2: Scale Step Nodes
    document.querySelectorAll('.scale-step-node').forEach(node => {
      node.addEventListener('click', () => {
        const idx = parseInt(node.getAttribute('data-scale-idx'), 10);
        setScaleStep(idx);
      });
    });

    const tourBtn = document.getElementById('btn-tour-toggle');
    if (tourBtn) tourBtn.addEventListener('click', toggleAutoTour);

    // Mode 3: NA Toggle Buttons (0.33 vs 0.55 vs 0.75)
    document.querySelectorAll('[data-na-val]').forEach(btn => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('[data-na-val]').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        state.naValue = parseFloat(btn.getAttribute('data-na-val'));
        updateNAVisuals();
        updateEUVCalculations();
        playLaserPulse();
      });
    });

    // Mode 3: k1 & k2 Sliders
    const k1Slider = document.getElementById('slider-k1');
    if (k1Slider) {
      k1Slider.addEventListener('input', (e) => {
        state.k1 = parseFloat(e.target.value);
        const b = document.getElementById('val-k1');
        if (b) b.textContent = state.k1.toFixed(2);
        updateEUVCalculations();
      });
    }

    const k2Slider = document.getElementById('slider-k2');
    if (k2Slider) {
      k2Slider.addEventListener('input', (e) => {
        state.k2 = parseFloat(e.target.value);
        const b = document.getElementById('val-k2');
        if (b) b.textContent = state.k2.toFixed(2);
        updateEUVCalculations();
      });
    }

    // Mode 4: Gate Voltage Slider
    const vgsSlider = document.getElementById('slider-vgs');
    if (vgsSlider) {
      vgsSlider.addEventListener('input', (e) => {
        state.gateVoltage = parseFloat(e.target.value);
        const b = document.getElementById('val-vgs');
        if (b) b.textContent = `${state.gateVoltage.toFixed(2)} V`;
        updateTransistorCalculations();
      });
    }

    // Mode 4: Backside Power Toggle
    setupToggle('toggle-bspdn', (active) => {
      state.backsidePowerActive = active;
      updateBacksidePowerState();
    });

    // Mode 4: Gate Cutaway Toggle
    setupToggle('toggle-gate-cutaway', (active) => {
      state.gateCutaway = active;
      if (hkmgGateMesh) {
        hkmgGateMesh.material.opacity = active ? 0.25 : 0.75;
      }
    });

    // Mode 5: Packaging Explode Slider
    const pkgSlider = document.getElementById('slider-pkg-explode');
    if (pkgSlider) {
      pkgSlider.addEventListener('input', (e) => {
        state.pkgExplode = parseFloat(e.target.value) / 100;
        const b = document.getElementById('val-pkg-explode');
        if (b) b.textContent = `${e.target.value}%`;
      });
    }

    // Mode 5: Thermal Heatmap Toggle
    setupToggle('toggle-thermal', (active) => {
      state.thermalHeatmap = active;
      pkgLayers.forEach((l, idx) => {
        l.traverse(child => {
          if (child.isMesh && child.material) {
            if (active) {
              // Simulated thermal gradient coloring
              child.userData.origColor = child.userData.origColor || child.material.color.getHex();
              const heatColor = (idx === 2) ? 0xff3300 : (idx === 3 ? 0xffaa00 : 0x00f0ff);
              child.material.color.setHex(heatColor);
            } else if (child.userData.origColor) {
              child.material.color.setHex(child.userData.origColor);
            }
          }
        });
      });
    });

    // ------------------------------------------------------------------------
    // Mode 6: Step-by-Step Process Flow Simulator Controls (Feature 3)
    // ------------------------------------------------------------------------
    const btnFlowPrev = document.getElementById('btn-flow-prev');
    if (btnFlowPrev) {
      btnFlowPrev.addEventListener('click', () => {
        if (state.flowStep > 1) {
          setFlowStep(state.flowStep - 1);
        }
      });
    }

    const btnFlowNext = document.getElementById('btn-flow-next');
    if (btnFlowNext) {
      btnFlowNext.addEventListener('click', () => {
        if (state.flowStep < 10) {
          setFlowStep(state.flowStep + 1);
        }
      });
    }

    const btnFlowPlay = document.getElementById('btn-flow-play');
    if (btnFlowPlay) {
      btnFlowPlay.addEventListener('click', () => {
        state.isFlowPlaying = !state.isFlowPlaying;
        btnFlowPlay.textContent = state.isFlowPlaying ? "⏸ Pause Flow" : "▶ Auto Play";
        btnFlowPlay.classList.toggle('active', state.isFlowPlaying);
        if (state.isFlowPlaying) {
          runFlowAutoPlay();
        } else if (state.flowTimer) {
          clearTimeout(state.flowTimer);
        }
      });
    }

    document.querySelectorAll('.flow-timeline-node').forEach(node => {
      node.addEventListener('click', () => {
        const s = parseInt(node.getAttribute('data-flow-step'), 10);
        setFlowStep(s);
      });
    });

    // ------------------------------------------------------------------------
    // Mode 7: Process-to-Device-to-Circuit Parameters (Feature 1)
    // ------------------------------------------------------------------------
    const doseSlider = document.getElementById('slider-param-dose');
    if (doseSlider) {
      doseSlider.addEventListener('input', (e) => {
        state.euvDose = parseFloat(e.target.value);
        solveProcessDeviceCircuitChain();
      });
    }

    const focusSlider = document.getElementById('slider-param-focus');
    if (focusSlider) {
      focusSlider.addEventListener('input', (e) => {
        state.euvFocus = parseFloat(e.target.value);
        solveProcessDeviceCircuitChain();
      });
    }

    const tnsSlider = document.getElementById('slider-param-tns');
    if (tnsSlider) {
      tnsSlider.addEventListener('input', (e) => {
        state.sheetThickness = parseFloat(e.target.value);
        solveProcessDeviceCircuitChain();
      });
    }

    const wnsSlider = document.getElementById('slider-param-wns');
    if (wnsSlider) {
      wnsSlider.addEventListener('input', (e) => {
        state.sheetWidth = parseFloat(e.target.value);
        solveProcessDeviceCircuitChain();
      });
    }

    const rviaSlider = document.getElementById('slider-param-rvia');
    if (rviaSlider) {
      rviaSlider.addEventListener('input', (e) => {
        state.contactViaRes = parseFloat(e.target.value);
        solveProcessDeviceCircuitChain();
      });
    }

    const eotSlider = document.getElementById('slider-param-eot');
    if (eotSlider) {
      eotSlider.addEventListener('input', (e) => {
        state.eot = parseFloat(e.target.value);
        solveProcessDeviceCircuitChain();
      });
    }

    const btnResetParams = document.getElementById('btn-reset-process-params');
    if (btnResetParams) {
      btnResetParams.addEventListener('click', () => {
        state.euvDose = 45;
        state.euvFocus = 0;
        state.sheetThickness = 5.0;
        state.sheetWidth = 30;
        state.contactViaRes = 12;
        state.eot = 1.10;

        if (doseSlider) doseSlider.value = 45;
        if (focusSlider) focusSlider.value = 0;
        if (tnsSlider) tnsSlider.value = 5.0;
        if (wnsSlider) wnsSlider.value = 30;
        if (rviaSlider) rviaSlider.value = 12;
        if (eotSlider) eotSlider.value = 1.10;

        solveProcessDeviceCircuitChain();
        playClick();
      });
    }

    // ------------------------------------------------------------------------
    // Mode 7: Monte Carlo Variation Engine Controls (Feature 2)
    // ------------------------------------------------------------------------
    document.querySelectorAll('[data-mc-samples]').forEach(btn => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('[data-mc-samples]').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        state.mcSamples = parseInt(btn.getAttribute('data-mc-samples'), 10);
        const runBtn = document.getElementById('btn-run-monte-carlo');
        if (runBtn) runBtn.textContent = `⚡ Run Monte Carlo (${state.mcSamples} Runs)`;
        playClick();
      });
    });

    const mcRunBtn = document.getElementById('btn-run-monte-carlo');
    if (mcRunBtn) {
      mcRunBtn.addEventListener('click', () => {
        runMonteCarloSimulation();
      });
    }

    const mcMetricSelect = document.getElementById('select-mc-metric');
    if (mcMetricSelect) {
      mcMetricSelect.addEventListener('change', (e) => {
        state.mcMetric = e.target.value;
        renderMonteCarloChart();
        playClick();
      });
    }

    // ------------------------------------------------------------------------
    // Tab 5: Defect & Yield Visualizer Controls (Feature 4)
    // ------------------------------------------------------------------------
    document.querySelectorAll('.defect-chip').forEach(chip => {
      chip.addEventListener('click', () => {
        const defId = chip.getAttribute('data-defect-id');
        applyDefect(defId);
      });
    });

    const btnClearDefects = document.getElementById('btn-clear-defects');
    if (btnClearDefects) {
      btnClearDefects.addEventListener('click', () => {
        applyDefect('none');
      });
    }

    // Quick Action Dock Buttons
    const resetCamBtn = document.getElementById('dock-reset-cam');
    if (resetCamBtn) {
      resetCamBtn.addEventListener('click', () => {
        transitionCameraForMode(state.activeMode);
        playClick();
      });
    }

    const pauseBtn = document.getElementById('dock-pause');
    if (pauseBtn) {
      pauseBtn.addEventListener('click', () => {
        state.isPaused = !state.isPaused;
        pauseBtn.classList.toggle('active', state.isPaused);
        pauseBtn.innerHTML = state.isPaused ? `<span>▶ Resume</span>` : `<span>⏸ Pause</span>`;
        playClick();
      });
    }

    const wireframeBtn = document.getElementById('dock-wireframe');
    if (wireframeBtn) {
      wireframeBtn.addEventListener('click', () => {
        state.wireframe = !state.wireframe;
        wireframeBtn.classList.toggle('active', state.wireframe);
        scene.traverse(child => {
          if (child.isMesh && child.material) {
            child.material.wireframe = state.wireframe;
          }
        });
        playClick();
      });
    }

    // Audio Mute/Unmute Toggle
    const soundBtn = document.getElementById('btn-sound-toggle');
    if (soundBtn) {
      soundBtn.addEventListener('click', () => {
        state.soundEnabled = !state.soundEnabled;
        soundBtn.classList.toggle('active', state.soundEnabled);
        soundBtn.setAttribute('title', state.soundEnabled ? "Audio FX Active" : "Audio FX Muted");
        if (state.soundEnabled) playClick();
      });
    }

    // Right Sidebar Tab Navigation
    document.querySelectorAll('.panel-tab-btn').forEach(tabBtn => {
      tabBtn.addEventListener('click', () => {
        document.querySelectorAll('.panel-tab-btn').forEach(b => b.classList.remove('active'));
        tabBtn.classList.add('active');
        const tabTarget = tabBtn.getAttribute('data-tab');
        document.querySelectorAll('.tab-pane').forEach(pane => {
          pane.style.display = (pane.getAttribute('data-tab-pane') === tabTarget) ? 'flex' : 'none';
        });
        playClick();
      });
    });

    // Mouse Raycasting for 3D Tooltip
    const canvas = renderer.domElement;
    canvas.addEventListener('mousemove', onCanvasMouseMove);

    // Window Resize Handling
    window.addEventListener('resize', onWindowResize);
  }

  function setupToggle(elementId, callback) {
    const el = document.getElementById(elementId);
    if (!el) return;
    el.addEventListener('click', () => {
      el.classList.toggle('active');
      const isActive = el.classList.contains('active');
      callback(isActive);
      playClick();
    });
  }

  function applyCameraPreset(preset) {
    let pos, look;
    switch (preset) {
      case 'iso':
        pos = new THREE.Vector3(140, 110, 180);
        look = new THREE.Vector3(0, 10, 0);
        break;
      case 'top':
        pos = new THREE.Vector3(0, 240, 0.1);
        look = new THREE.Vector3(0, 0, 0);
        break;
      case 'bay':
        pos = new THREE.Vector3(-45, 16, 25);
        look = new THREE.Vector3(-45, 10, -10);
        break;
      case 'subfab':
        pos = new THREE.Vector3(0, -12, 55);
        look = new THREE.Vector3(0, -18, 0);
        break;
      case 'caissons':
        pos = new THREE.Vector3(70, -35, 70);
        look = new THREE.Vector3(0, -35, 0);
        break;
      default:
        pos = new THREE.Vector3(120, 95, 170);
        look = new THREE.Vector3(0, 10, 0);
    }
    animateCamera(pos, look, 750);
    playClick();
  }

  function onCanvasMouseMove(event) {
    const rect = renderer.domElement.getBoundingClientRect();
    mouse.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
    mouse.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;

    raycaster.setFromCamera(mouse, camera);
    const currentGroup = sceneGroups[`mode${state.activeMode}`];
    const intersects = raycaster.intersectObjects(currentGroup.children, true);

    const tooltip = document.getElementById('tooltip-3d');
    if (intersects.length > 0) {
      let hit = intersects[0].object;
      // Traverse up to find userData with title
      while (hit && !hit.userData.title && hit.parent && hit.parent !== currentGroup) {
        hit = hit.parent;
      }

      if (hit && hit.userData.title) {
        hoveredObject = hit;
        tooltip.querySelector('.t-title').textContent = hit.userData.title;
        tooltip.querySelector('.t-type').textContent = hit.userData.type || "Component";
        tooltip.querySelector('.t-desc').textContent = hit.userData.desc || "";
        tooltip.style.left = `${event.clientX}px`;
        tooltip.style.top = `${event.clientY}px`;
        tooltip.classList.add('visible');
        return;
      }
    }

    tooltip.classList.remove('visible');
    hoveredObject = null;
  }

  function onWindowResize() {
    const container = document.getElementById('three-viewport');
    if (!container || !renderer || !camera) return;
    camera.aspect = container.clientWidth / container.clientHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(container.clientWidth, container.clientHeight);
  }

  // ==========================================================================
  // Telemetry & Metrics Real-Time Ticker
  // ==========================================================================
  function startTelemetryTicker() {
    setInterval(() => {
      // Dynamic cleanroom particle density ticker (ISO Class 1: 0 particles)
      const particleVal = document.getElementById('telemetry-particles');
      if (particleVal) particleVal.textContent = "0.0 / m³ (ISO 1)";

      // EUV source power slight natural oscillation
      const euvPowerVal = document.getElementById('telemetry-euv-power');
      if (euvPowerVal) {
        const p = (500 + Math.sin(performance.now() * 0.002) * 12).toFixed(1);
        euvPowerVal.textContent = `${p} W @ IF`;
      }

      // Live wafer output tally
      const wspmVal = document.getElementById('telemetry-wspm');
      if (wspmVal) wspmVal.textContent = "102,640 WSPM";

      // Cleanroom Temperature
      const tempVal = document.getElementById('telemetry-temp');
      if (tempVal) {
        const t = (20.00 + Math.sin(performance.now() * 0.001) * 0.02).toFixed(2);
        tempVal.textContent = `${t} °C`;
      }
    }, 1500);
  }

  // ==========================================================================
  // Main Animation Loop & Layer Displacements
  // ==========================================================================
  function animate(timestamp) {
    requestAnimationFrame(animate);

    // FPS Calculation
    state.frameCount++;
    if (timestamp - state.lastTime >= 1000) {
      state.fps = state.frameCount;
      state.frameCount = 0;
      state.lastTime = timestamp;
      const fpsElem = document.getElementById('hud-fps');
      if (fpsElem) fpsElem.textContent = state.fps;
    }

    if (!state.isPaused) {
      const time = timestamp * 0.001;

      // 1. Mode 1: Explode Displacements
      if (state.activeMode === 1) {
        const exp = state.explodeProgress;
        if (fabLayers.ceiling) fabLayers.ceiling.position.y = exp * 35;
        if (fabLayers.amhs) fabLayers.amhs.position.y = exp * 20;
        if (fabLayers.floor) fabLayers.floor.position.y = -exp * 10;
        if (fabLayers.subfab) fabLayers.subfab.position.y = -exp * 25;
        if (fabLayers.caissons) fabLayers.caissons.position.y = -exp * 45;

        // Animate AMHS FOUP Pods traveling on loop
        foupPods.forEach(foup => {
          foup.userData.t = (foup.userData.t + 0.0015) % 1.0;
          const pt = foup.userData.curve.getPointAt(foup.userData.t);
          foup.position.copy(pt);
          const tangent = foup.userData.curve.getTangentAt(foup.userData.t);
          foup.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), tangent);
        });

        // Animate Airflow Particles
        if (airflowParticles && airflowParticles.visible) {
          const positions = airflowParticles.geometry.attributes.position.array;
          const vels = airflowParticles.geometry.userData.velocities;
          for (let i = 0; i < vels.length; i++) {
            positions[i * 3 + 1] -= vels[i];
            if (positions[i * 3 + 1] < 1.0) {
              positions[i * 3 + 1] = 34.0; // Reset back to ceiling
            }
          }
          airflowParticles.geometry.attributes.position.needsUpdate = true;
        }
      }

      // 2. Mode 3: High-NA EUV Optical Animations
      if (state.activeMode === 3) {
        // Laser beam pulsing
        if (laserBeam) {
          const pulse = 1.0 + Math.sin(time * 25) * 0.25;
          laserBeam.scale.set(pulse, 1, pulse);
        }
        // Tin droplets stream motion
        if (tinDroplets) {
          const pos = tinDroplets.geometry.attributes.position.array;
          for (let i = 0; i < pos.length / 3; i++) {
            pos[i * 3 + 1] -= 0.12;
            if (pos[i * 3 + 1] < -4) pos[i * 3 + 1] = 4;
          }
          tinDroplets.geometry.attributes.position.needsUpdate = true;
        }
      }

      // 3. Mode 4: GAA Transistor Electron Flow
      if (state.activeMode === 4 && electronParticles) {
        const pos = electronParticles.geometry.attributes.position.array;
        const speed = 0.25 * state.electronSpeedMultiplier;
        for (let i = 0; i < pos.length / 3; i++) {
          pos[i * 3] += speed; // Drift from Source to Drain
          if (pos[i * 3] > 11.0) {
            pos[i * 3] = -11.0;
          }
        }
        electronParticles.geometry.attributes.position.needsUpdate = true;
      }

      // 4. Mode 5: 3D Packaging Explode Displacements
      if (state.activeMode === 5) {
        const pkgExp = state.pkgExplode;
        pkgLayers.forEach((layer, idx) => {
          layer.position.y = idx * (pkgExp * 14);
        });
      }
    }

    controls.update();
    renderer.render(scene, camera);

    // Update Telemetry Counters
    const drawCalls = renderer.info.render.calls;
    const triangles = renderer.info.render.triangles;
    const dcElem = document.getElementById('hud-draw-calls');
    const triElem = document.getElementById('hud-triangles');
    if (dcElem) dcElem.textContent = drawCalls;
    if (triElem) triElem.textContent = triangles.toLocaleString();
  }

  // Run on DOM ready
  window.addEventListener('DOMContentLoaded', () => {
    init();
    updateEUVCalculations();
    updateTransistorCalculations();
    solveProcessDeviceCircuitChain();
    runMonteCarloSimulation();
    setFlowStep(1);
    applyDefect('none');
  });

})();
