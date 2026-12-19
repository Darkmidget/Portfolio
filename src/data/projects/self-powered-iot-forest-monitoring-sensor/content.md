## Project Overview

This project developed a modular, self-powered IoT sensor designed to overcome connectivity and power limitations of forest monitoring systems. The device integrates a custom thermal trigger and a specialized wireless communication stack to provide reliable fire detection in off-the-grid environments.

## Key Contributions

1. **Wireless Communication & Digital-to-RF Transmission**

- **Low-Frequency Data Transmission:** I developed a custom digital-to-radio converter that transmits in the 30–50 MHz range. These frequencies penetrate dense forest canopy better than 2.4 GHz bands, at low transmit power.
- **Monitoring, Reporting, Verification (MRV):** The sensor feeds real-time data for carbon-stock MRV in remote, off-grid regions, supporting Nature-Based Solutions.
- **RF Burst Power Modeling:** Performed time-varying power simulations to model capacitor discharge during periodic RF transmission bursts (30 mA spikes), ensuring the energy-harvesting subsystem sustains communication without premature voltage failure.

2. **Material Innovation: PETG + $CaCO_{3}$ Composite**

- **Composite Design:** Proposed and produced a 10:1 PETG : $CaCO_{3}$ composite to improve structural integrity of the sensor housing.
- **Mechanical improvements:** $CaCO_{3}$ particles stiffen the PETG and raise impact resistance, protecting the electronics from falling debris and wildlife.
- **Moisture resistance:** Measured water absorption was 1.33% for the composite versus 2.82% for pure PETG, which matters for long-term outdoor deployment.

3. **Manufacturing & 3D Printing Process**

- **Filament Production:** Managed end-to-end filament manufacturing: grinding PETG to increase surface area, mixing with $CaCO_{3}$, and producing filament via a custom extruder.
- **Process Optimization:** Introduced a vacuum drying step prior to extrusion to remove moisture from hygroscopic PETG and prevent porosity and printing defects.
- **Mechanical validation:** ASTM D638 "dog-bone" tensile tests on a Universal Testing Machine showed the composite is less ductile than pure PETG but tougher in practice, which suits protecting electronics in the field.

## Notes

The project spans three areas: low-power RF for off-grid transmission, an energy-harvesting budget that sustains it, and a locally produced PETG/$CaCO_{3}$ filament for the housing.
