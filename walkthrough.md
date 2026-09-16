# Semiconductor Visualization – APEX FAB: From Atoms to AI
**Interactive 3D Digital Twin & Advanced ECE Educational Simulation Platform**

---

### Project Summary
The **APEX FAB: From Atoms to AI** platform is a full-scale, production-ready interactive 3D digital twin and multi-physics semiconductor simulation suite. It models a next-generation sub-2nm GigaFab complex across 12 orders of physical magnitude ($10^3\text{ m}$ to $10^{-10}\text{ m}$).

All existing baseline features (3D GigaFab explode views, FOUP/AMHS logistics loops, High-NA EUV optical trains, GAA nanosheet physics, 3D packaging with HBM4, sound synthesis, and telemetry) are **100% preserved and fully operational**.

On top of this working baseline, the project has been extended into an **advanced ECE educational simulation platform** featuring:
1. **Feature 1: Process-to-Device-to-Circuit Chain**
2. **Feature 2: Process Variation & Monte Carlo Engine**
3. **Feature 3: Step-by-Step Process Flow Simulator**
4. **Feature 4: Defect & Yield Visualizer**
5. **Feature 5: Multi-Scale Live Electrical Zoom**

All files are located in your desktop workspace:
📁 `C:\Users\sanja\OneDrive\Desktop\Semiconductor 3d model\`

---

### Key Architectural Modules

#### 1. Interactive 3D GigaFab Digital Twin (Preserved)
- **Continuous Multi-Tier Explode Slider (0% – 100%)**:
  - **Tier 6 (Ceiling)**: Cleanroom Fan Filter Units (FFUs, U17 ULPA grade) with laminar downflow streamlines.
  - **Tier 5 (AMHS)**: Overhead hoist track system with dynamic FOUP pods transporting 300mm wafers between tool bays.
  - **Tier 4 (Tool Bays)**: ASML Twinscan EXE:5000/5200 High-NA EUV Scanner, TEL Lithius Pro Z track, Lam Research Kiyo ICP etch, Applied Materials Reflexion LK CMP, and KLA Archer 750 CD metrology.
  - **Tier 3 (Raised Floor)**: Perforated waffle floor enabling laminar exhaust air recirculation.
  - **Tier 2 (Subfab)**: Edwards STP magnetic levitation turbomolecular cryopumps ($10^{-7}\text{ mbar}$), burn-wet chemical scrubbers, UPW loops, and bulk gas delivery.
  - **Tier 1 (Bedrock Caissons)**: Anti-seismic foundation pillars anchored to bedrock with active damping (VC-G vibration standard, $< 1.0\ \mu\text{m/s}$).

#### 2. 12 Orders of Magnitude Scale Journey (Preserved)
- Traverses 12 powers of 10 from $10^3\text{ m}$ (1.00 km fab campus) down to $10^{-10}\text{ m}$ (0.2 nm silicon atomic crystal lattice) with camera transitions and Auto Scale Tour.

#### 3. High-NA EUV Scanner Lab (Preserved)
- Pulsed $\text{CO}_2$ laser hitting $50,000\text{ drops/sec}$ molten tin stream creating $13.5\text{ nm}$ extreme ultraviolet plasma.
- Mo/Si collector mirror, anamorphic reticle stage ($4\times\text{ X}, 8\times\text{ Y}$), light-cone ray tracing (0.33 NA vs 0.55 NA), and real-time Rayleigh equations.

#### 4. GAA Nanosheet & Backside Power 3D Transistor Lab (Preserved)
- Three horizontally stacked silicon nanosheets with 360° High-k Metal Gate ($\text{HfO}_2/\text{TiN}$).
- Real-time animated electron drift flow driven by gate bias slider ($V_{GS} = 0.0\text{V}$ to $1.2\text{V}$).
- Backside Power Delivery Network (BSPDN / PowerVia / SuperPower) with nano-TSVs connecting directly to Source/Drain epitaxy.

#### 5. 2.5D / 3D Packaging & HBM4 Exploder (Preserved)
- Multi-layer separation of organic substrate, BGA solder spheres, silicon interposer with TSVs and LSI bridges, compute die tiles, and 6× 16-high stacked HBM4 DRAM memory cubes delivering $19.8\text{ TB/s}$ aggregate bandwidth.

---

### Advanced ECE Features Integrated

#### Feature 1 – Process-to-Device-to-Circuit Chain
- **Interactive Process Controls**:
  - EUV Dose ($25 - 75\text{ mJ/cm}^2$) & EUV Focus Offset ($-25\text{ to }+25\text{ nm}$)
  - Nanosheet Thickness $T_{ns}$ ($3.0 - 8.0\text{ nm}$) & Width $W_{ns}$ ($15 - 45\text{ nm}$)
  - Backside Nano-TSV / Contact Resistance $R_{via}$ ($3 - 50\ \Omega$)
  - High-k Gate Dielectric EOT ($0.70 - 1.80\text{ nm}$)
- **Coupled Physics Solvers**:
  - Quantum confinement: $\Delta E_C \propto \frac{\hbar^2 \pi^2}{2 m^* T_{ns}^2}$
  - Short-channel roll-off & DIBL: $V_{th} = V_{th0} + \Delta E_C + \Delta EOT - \frac{DIBL \cdot V_{DD}}{1000}$
  - Ballistic transport efficiency & series resistance penalty: $I_{on} = \frac{I_{intrinsic}}{1 + (\frac{R_{via}}{12} - 1) \cdot 0.18}$
  - Gate capacitance $C_{gg}$ and intrinsic gate delay $\tau = \frac{C_{gg} V_{DD}}{I_{on}}$
- **Live Circuit Benchmarks**:
  - Inverter unloaded delay $t_{pd}$ & Fan-Out-of-4 (FO4) benchmark delay
  - 11-stage CMOS Ring Oscillator frequency: $f_{osc} = \frac{1}{2 \cdot N \cdot t_{pd}}$
  - Dynamic switching power $P_{dyn} = \alpha C_{load} V_{DD}^2 f$ & subthreshold leakage
  - 6T SRAM Bitcell Static Noise Margin (Read SNM, Hold HSNM, and Write Trip Point)

#### Feature 2 – Process Variation & Monte Carlo Engine
- Quick-run Monte Carlo engine (50, 100, 200 samples) with Box-Muller Gaussian variation of physical gate length, nanosheet thickness, contact resistance, and Random Dopant Fluctuation (RDF).
- Interactive HTML5 Canvas distribution histogram with dynamic binning, mean ($\mu$), standard deviation ($\sigma$), 3-sigma spread, and statistical Cpk yield estimation.
- Dropdown metric selector: FO4 Delay, Threshold $V_{th}$, Drive Current $I_{on}$, SRAM SNM, and Active Power.
- Variance sensitivity Pareto ranking highlighting percentage contribution of individual process parameters to total circuit variance.

#### Feature 3 – Step-by-Step Process Flow Simulator
- Sequential 10-step fabrication flow:
  1. *Superlattice Epitaxy*: Alternating Si / $\text{Si}_{0.7}\text{Ge}_{0.3}$ nanosheet stack growth.
  2. *Fin Definition & STI*: High-NA EUV patterning and shallow trench isolation oxide fill.
  3. *Dummy Poly Gate & Hardmask*: Sacrificial gate patterning defining channel length.
  4. *Inner Spacer Cavity & Epitaxy*: Selective wet etch of SiGe ends and Si:P Source/Drain epitaxy.
  5. *Interlayer Dielectric & Planarization*: Oxide gap-fill and chemical mechanical polishing (CMP).
  6. *Sacrificial Gate Removal & SiGe Selective Etch*: High-selectivity wet etch releasing suspended Si nanosheets.
  7. *360° Conformal HKMG Gate Stack*: Atomic layer deposition (ALD) of $\text{HfO}_2$ dielectric and TiN work function metal.
  8. *Frontside MOL Contacts & M0 Interconnect*: Ruthenium local interconnects and power rails.
  9. *Carrier Wafer Bonding & Backside Thinning*: Wafer inversion, grind, CMP, and nano-TSV etch to Source/Drain.
  10. *Backside Metallization (BSPDN)*: Dual damascene copper power rails and passivation.
- Synchronized 3D cross-section wafer model updates and live electrical state extraction at each step.

#### Feature 4 – Defect & Yield Visualizer
- Direct 3D defect injection into the active model:
  - **Nano-Particle**: Foreign slurry particle bridging adjacent sheets.
  - **Sheet Stiction Short**: Capillary collapse causing permanent short-circuit fault.
  - **Nano-TSV Void**: Electromigration open in backside power contact.
  - **HKMG Pinhole**: Localized dielectric breakdown with severe quantum gate leakage.
  - **Pattern Collapse**: High-aspect EUV resist tipping causing open signal net.
- Dynamic circuit failure mode alert banner showing real-time impact on timing closure, bitcell operability, and leakage surges.
- Quantitative Poisson ($Y = e^{-D_0 A}$) and Murphy yield models calculating chip yield percentage and net good dies per 300mm wafer (DPW).

#### Feature 5 – Multi-Scale Live Electrical Zoom
- Persistent translucent viewport HUD (`#multi-scale-electrical-hud`) maintaining real-time physical-to-electrical synchronization:
  - Displays active scale exponent ($10^3\text{ m}$ Campus down to $10^{-10}\text{ m}$ Lattice).
  - Live extracted electrical quantities: Threshold $V_{th}$, Drive Current $I_{on}$, Intrinsic Delay $\tau$, Subthreshold Swing $SS$, Channel Sheet Resistance $R_{sheet}$, and Gate Capacitance $C_{gg}$.
  - Instantly pulses and updates as the user navigates zoom levels, alters process parameters, or injects defects.

---

### How to Launch

Run in PowerShell:
```powershell
cd "c:\Users\sanja\OneDrive\Desktop\Semiconductor 3d model"
python -m http.server 8085
```
Then open: **`http://localhost:8085`**
