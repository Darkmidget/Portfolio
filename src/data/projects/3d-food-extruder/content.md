## Project Overview

The 3D Food Extruder converts "ugly" or unsold produce into 3D-printed food. Surplus fruits and vegetables are dehydrated into powder and rehydrated into a printable paste, which extends shelf life and turns waste into an edible product.

## The Challenge

Food waste is a critical global and local issue; in Singapore alone, over 800,000 tonnes of food were wasted in a single year, with significant amounts of edible "ugly" produce discarded by retailers simply due to appearance. The goal was a low-cost machine that repurposes this waste into food.

## Technical Implementation

- **Repurposed Hardware:** The X, Y and Z axes use salvaged optical CD drives, keeping the build cheap.
- **Custom Extrusion System:** Developed a 3D-printed syringe holder and a rack-and-pinion mechanism driven by stepper motors to precisely deposit food paste.
- **Dual-Controller Architecture:** Utilized two Arduino UNOs (Core and Slave) to coordinate the complex movements of the three axes and the extrusion head simultaneously.
- **Peltier Cooling Box:** A styrofoam chamber with a Peltier module and heat sinks solidifies the printed food quickly enough to hold its shape.

## Engineering & Problem Solving

- **Load Management:** To prevent stepper motor stalling caused by the weight of the extruder head, a tension-spring system was implemented to provide upward force and balance the Z-axis load.
- **Precision Alignment:** Devised a specialized washer and nut mounting system that allowed for micro-adjustments in height and plane alignment across all axes.
- **Design for Manufacturability:** Optimized acrylic components by replacing fixed screw holes with adjustable slots, allowing for post-assembly alignment without risking material fatigue.

## Awards & Recognition

**Finalist, IKEA Young Designer Award**, for the upcycled design and sustainable approach to food waste.
