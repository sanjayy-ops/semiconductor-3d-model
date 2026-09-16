# Semiconductor Visualization – APEX FAB: From Atoms to AI
**Interactive 3D Digital Twin & Advanced ECE Educational Simulation Platform**

A production-ready, interactive 3D digital twin and multi-physics semiconductor simulation suite modeling a next-generation sub-2nm GigaFab complex across 12 orders of physical magnitude.

---

## 🚀 How to Launch and Test

You can run the platform locally using Python's built-in HTTP server or Node.js `npx serve`:

### Option A: Using Python (Recommended)
Open PowerShell or Command Prompt in this folder:
```powershell
cd "c:\Users\sanja\OneDrive\Desktop\Semiconductor 3d model"
python -m http.server 8085
```
Then navigate your browser to:
👉 **[http://localhost:8085](http://localhost:8085)**

### Option B: Using Node.js
```powershell
cd "c:\Users\sanja\OneDrive\Desktop\Semiconductor 3d model"
npx serve -l 8085
```
Or simply double-click `index.html` to open it directly in Chrome, Edge, or Firefox.

---

## 🔬 Core Engineering Modules (100% Baseline Preserved)

1. **Module 01 – Interactive 3D GigaFab Digital Twin**: Continuous multi-tier Explode Slider (0% – 100%) isolating cleanroom ceiling FFUs, overhead AMHS hoist tracks with animated FOUP pods transporting 300mm wafers, tool bays (ASML High-NA EUV, TEL Track, Lam Etch, AMAT CMP, KLA Metrology), raised waffle floor, subfab cryo turbopumps & scrubbers, and bedrock anti-seismic caissons.
2. **Module 02 – 12 Orders of Magnitude Scale Journey**: Traverses scales from $10^3\text{ m}$ (1.00 km fab campus) down to $10^{-10}\text{ m}$ (0.2 nm silicon atomic crystal lattice) with camera transitions and Auto Scale Tour.
3. **Module 03 – High-NA EUV Scanner Lab (0.55 NA vs 0.33 NA)**: Extreme Ultraviolet ($13.5\text{ nm}$) Laser-Produced Plasma (LPP) tin droplet source, Mo/Si collector mirror, anamorphic reticle ($4\times\text{ X}, 8\times\text{ Y}$), light-cone ray tracing, and dynamic Rayleigh optics equations ($CD = k_1 \frac{\lambda}{NA}$, $DOF = k_2 \frac{\lambda}{NA^2}$).
4. **Module 04 – GAA Nanosheet & Backside Power 3D Transistor Lab**: Three vertically stacked nanosheets wrapped 360° in High-k Metal Gate ($\text{HfO}_2/\text{TiN}$), real-time animated electron drift flow driven by gate voltage $V_{GS}$, and Backside Power Delivery (BSPDN / PowerVia / SuperPower) with nano-TSVs contacting Source/Drain epitaxy.
5. **Module 05 – 2.5D / 3D Packaging & HBM4 Exploder**: Multi-layer explosion isolating organic substrate, BGA solder balls, silicon interposer with TSVs and LSI bridges, compute die tiles, and 6× 16-high stacked HBM4 DRAM memory cubes delivering $19.8\text{ TB/s}$ aggregate bandwidth.

---

## ⚡ Integrated Advanced ECE Educational Simulation Platform

### Feature 1 – Process-to-Device-to-Circuit Chain
- **Interactive Process Parameter Controls**:
  - EUV Dose ($25 - 75\text{ mJ/cm}^2$) & Focus Offset ($-25\text{ to }+25\text{ nm}$)
  - Nanosheet Thickness $T_{ns}$ ($3.0 - 8.0\text{ nm}$) & Width $W_{ns}$ ($15 - 45\text{ nm}$)
  - Backside Nano-TSV / Contact Resistance $R_{via}$ ($3 - 50\ \Omega$)
  - High-k Gate Dielectric EOT ($0.70 - 1.80\text{ nm}$)
- **Physics Chain Solvers**:
  - Quantum confinement subband shift: $\Delta E_C \propto \frac{\hbar^2 \pi^2}{2 m^* T_{ns}^2}$
  - Short-channel roll-off & DIBL: $V_{th} = V_{th0} + \Delta E_C + \Delta EOT - \frac{DIBL \cdot V_{DD}}{1000}$
  - Drive current $I_{on}$, ballistic transport efficiency, and series resistance penalty
  - Gate capacitance $C_{gg}$ and intrinsic gate delay $\tau = \frac{C_{gg} V_{DD}}{I_{on}}$
- **Live Circuit Benchmarks**:
  - Inverter unloaded delay $t_{pd}$ and Fan-Out-of-4 (FO4) benchmark delay
  - 11-stage CMOS Ring Oscillator frequency: $f_{osc} = \frac{1}{2 \cdot N \cdot t_{pd}}$
  - Dynamic switching power $P_{dyn} = \alpha C_{load} V_{DD}^2 f$ and static cell leakage
  - 6T SRAM Bitcell Static Noise Margin (Read SNM, Hold HSNM, and Write Trip Point)

### Feature 2 – Process Variation & Monte Carlo Engine
- Quick-run Monte Carlo engine (50, 100, 200 samples) with Box-Muller Gaussian variation of physical gate length, nanosheet thickness, contact resistance, and Random Dopant Fluctuation (RDF).
- Interactive HTML5 Canvas distribution histogram with dynamic binning, mean ($\mu$), standard deviation ($\sigma$), 3-sigma spread, and statistical Cpk yield estimation.
- Dropdown metric selector: FO4 Delay, Threshold $V_{th}$, Drive Current $I_{on}$, SRAM SNM, and Active Power.
- Variance sensitivity Pareto ranking highlighting percentage contribution of individual process parameters to total circuit variance.

### Feature 3 – Step-by-Step Process Flow Simulator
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
- Synchronized 3D cross-section wafer model updates and live electrical state extraction at each step (passive substrate $\to$ open channel $\to$ functional GAA transistor $\to$ low-IR backside network).

### Feature 4 – Defect & Yield Visualizer
- Direct 3D defect injection into the active model:
  - **Nano-Particle**: Foreign slurry particle bridging adjacent sheets.
  - **Sheet Stiction Short**: Capillary collapse causing permanent short-circuit fault.
  - **Nano-TSV Void**: Electromigration open in backside power contact.
  - **HKMG Pinhole**: Localized dielectric breakdown with severe quantum gate leakage.
  - **Pattern Collapse**: High-aspect EUV resist tipping causing open signal net.
- Dynamic circuit failure mode alert banner showing real-time impact on timing closure, bitcell operability, and leakage surges.
- Quantitative Poisson ($Y = e^{-D_0 A}$) and Murphy yield models calculating chip yield percentage and net good dies per 300mm wafer (DPW).

### Feature 5 – Multi-Scale Live Electrical Zoom
- Persistent translucent viewport HUD (`#multi-scale-electrical-hud`) maintaining real-time physical-to-electrical synchronization:
  - Displays active scale exponent ($10^3\text{ m}$ Campus down to $10^{-10}\text{ m}$ Lattice).
  - Live extracted electrical quantities: Threshold $V_{th}$, Drive Current $I_{on}$, Intrinsic Delay $\tau$, Subthreshold Swing $SS$, Channel Sheet Resistance $R_{sheet}$, and Gate Capacitance $C_{gg}$.
  - Instantly pulses and updates as the user navigates zoom levels, alters process parameters, or injects defects.
