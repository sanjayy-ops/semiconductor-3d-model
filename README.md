# Semiconductor Visualization: APEX FAB

An interactive 3D model of a modern semiconductor fab, plus a set of educational simulations that connect process parameters to transistor behavior to circuit performance. It runs in the browser and is built for learning, not for real process design.

## Running it locally

From the project folder, start a simple local server:

```
python -m http.server 8085
```

Then open http://localhost:8085 in your browser.

If you prefer Node:

```
npx serve -l 8085
```

You can also open `index.html` directly in Chrome, Edge, or Firefox.

## The 3D modules

**1. Fab digital twin.** A 3D model of a fab with an explode slider (0 to 100%) that separates the layers: ceiling fan filter units, overhead wafer transport tracks with animated FOUPs carrying 300 mm wafers, the tool bays (ASML High-NA EUV, TEL track, Lam etch, AMAT CMP, KLA metrology), the raised floor, the sub-fab with pumps and scrubbers, and the foundation.

**2. Scale journey.** A camera zoom from about 10^3 m (the fab campus) down to 10^-10 m (the silicon crystal lattice). There is an auto tour mode that steps through each scale.

**3. EUV scanner lab.** Compares a 0.55 NA High-NA scanner with a 0.33 NA one. It shows the 13.5 nm tin-plasma light source, the collector mirror, the anamorphic reticle (4x in X, 8x in Y), and the light path through the optics. The resolution and depth of focus update live from the Rayleigh equations: CD = k1 * wavelength / NA and DOF = k2 * wavelength / NA^2.

**4. Nanosheet transistor and backside power.** Three stacked nanosheets wrapped all the way around by a HfO2/TiN high-k metal gate, with animated electron flow that responds to gate voltage. It also shows backside power delivery with nano-TSVs reaching the source/drain epitaxy.

**5. Advanced packaging and HBM4.** An exploded view of the package: organic substrate, solder balls, silicon interposer with TSVs and bridges, compute dies, and six 16-high HBM4 stacks, with a combined bandwidth of 19.8 TB/s.

## The simulation platform

### Process to device to circuit

Sliders control the main process parameters:

- EUV dose: 25 to 75 mJ/cm^2
- Focus offset: -25 to +25 nm
- Nanosheet thickness: 3.0 to 8.0 nm
- Nanosheet width: 15 to 45 nm
- Backside via resistance: 3 to 50 ohms
- Gate dielectric EOT: 0.70 to 1.80 nm

These feed a chain of simplified physics models:

- Quantum confinement shifts the threshold voltage, scaling roughly as 1 / T_ns^2.
- Threshold voltage is Vth = Vth0 + the confinement shift + the EOT term - (DIBL * VDD / 1000).
- Drive current accounts for ballistic transport efficiency and the series resistance penalty.
- Gate capacitance and intrinsic delay follow from tau = Cgg * VDD / Ion.

The results show up as circuit-level numbers: inverter delay, FO4 delay, the frequency of an 11-stage ring oscillator (f = 1 / (2 * N * tpd)), dynamic power (alpha * C * VDD^2 * f), leakage, and the 6T SRAM noise margins (read, hold, and write trip point).

### Monte Carlo variation

Runs 50, 100, or 200 samples with Gaussian variation (Box-Muller) in gate length, nanosheet thickness, contact resistance, and random dopant fluctuation. The results are drawn as a histogram on an HTML5 canvas, with mean, standard deviation, 3-sigma spread, and a Cpk estimate. You can pick which metric to plot: FO4 delay, Vth, Ion, SRAM noise margin, or active power. A Pareto chart shows how much each parameter contributes to the total variance.

### Process flow

A 10-step walkthrough of how the transistor is built. The 3D cross-section and the extracted electrical values update at each step.

1. Superlattice epitaxy: alternating Si and Si0.7Ge0.3 layers.
2. Fin definition and shallow trench isolation, patterned with High-NA EUV.
3. Dummy poly gate and hardmask.
4. Inner spacer cavity etch and Si:P source/drain epitaxy.
5. Interlayer dielectric fill and CMP.
6. Dummy gate removal and selective SiGe etch, which releases the silicon nanosheets.
7. Conformal HfO2 and TiN gate stack deposited by ALD.
8. Frontside contacts and M0 interconnect (ruthenium).
9. Carrier wafer bonding, backside thinning, and nano-TSV etch to the source/drain.
10. Backside copper power rails and passivation.

### Defects and yield

You can inject a defect directly into the 3D model:

- Nano-particle bridging two sheets
- Sheet stiction short
- Nano-TSV void
- High-k pinhole
- Pattern collapse

A banner reports what the defect does to timing, SRAM operation, and leakage. The yield section calculates chip yield with the Poisson model (Y = exp(-D0 * A)) and the Murphy model, and estimates good dies per 300 mm wafer.

### Live electrical HUD

A translucent overlay in the viewport (`#multi-scale-electrical-hud`) shows the current scale and the main electrical values: Vth, Ion, intrinsic delay, subthreshold swing, sheet resistance, and gate capacitance. It updates when you zoom, change a process parameter, or inject a defect.

## Notes

This is a teaching tool. The device and circuit models are simplified and the numbers are illustrative, not calibrated to any real process node.
