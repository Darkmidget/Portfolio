## Overview

Adam & Eve is a compact, retrofittable thermal heads-up display (HUD) designed to enhance firefighter safety and situational awareness in zero-visibility environments. Unlike handheld thermal cameras that require head-down viewing and hinder mobility, this system integrates directly into existing SCBA masks and helmets to provide a hands-free, real-time thermal overlay.

## Empathy Study & Identifying the Problem

The study started at a local fire station. We visited in full firefighter gear to feel the physical limits of the equipment firsthand, and learned how crews work day to day and which problems never get written up.

![Visit to the Firestation](resources/Pictures/firefighter-display/visit_to_firestation.png)
![Empathy Study](resources/Pictures/firefighter-display/wearing_the_equipment_for%20empathy%20study.png)

The main pain point we found: **gas masks fog up after just a few runs**, cutting visibility when it matters most. 

![The Foggy Gas Mask Problem](resources/Pictures/firefighter-display/Problem_foggy_gas_mask.png)

## Collaboration with Dräger

We sent Dräger a proposal for a low-cost mask-mounted display. They sponsored a visit to their factory and warehouse, where we studied their existing products and worked out what we could build as a practical add-on.

![Visit to Dräger](resources/Pictures/firefighter-display/invitation_to_drager.png)

## Ideation & Rough Design

Existing thermal vision solutions are proprietary systems with heavy integration requirements and high prices. Our prototype aimed to let firefighters "see through" a fogged mask without that cost, and it had to be fully hands-free.

![Rough Idea of Design](resources/Pictures/firefighter-display/rough_idea_of_design.png)

## Prototyping & Development

Early experiments 3D printed clear PETG parts to test visibility and structural integrity.

![3D Printing Clear PETG](resources/Pictures/firefighter-display/3D_printed_clear_petg.png)

A critical hurdle was building our own lens to reproduce the optical path. The projected image had to stay legible under the mask's constraints, and after several iterations we positioned the projection where the eye expects it.

![Simulation for Projection](resources/Pictures/firefighter-display/usage%20of_simulation_for_projection.png)
![MVP of Projection](resources/Pictures/firefighter-display/Mvp_of_projection.png)

## The Final Prototype

The final hardware attaches to the gas masks currently used by firefighters in Singapore, with no modification to the mask itself.

![3D Printed Prototype](resources/Pictures/firefighter-display/3d_printed_prototype.png)
![Add-on Prototype for Existing Gas Mask](resources/Pictures/firefighter-display/add_on_prototype_for_existing_gas_mask.png)

## Thermal Visual Effectiveness

The following videos show the real-time thermal overlay inside the gas mask.

<div class="video-grid">
  <div class="video-item">
    <video controls loop muted>
      <source src="resources/Videos/firefighter-display/demo_firefighter_0.mp4" type="video/mp4">
      Your browser does not support the video tag.
    </video>
    <div class="video-caption">HUD thermal visual demo 1</div>
  </div>
  <div class="video-item">
    <video controls loop muted>
      <source src="resources/Videos/firefighter-display/demo_firefighter.mp4" type="video/mp4">
      Your browser does not support the video tag.
    </video>
    <div class="video-caption">HUD thermal visual demo 2</div>
  </div>
</div>

We presented the prototype at the competition and won the **"Best Prototype" award**. 

## Technical Implementation

- **Helmet-Mounted IR Camera**: AXISFlying thermal camera (256x196, 25 fps) in a detachable, fire-retardant ABS casing.
- **In-Mask HUD**: Wireless thermal feed (2.4 GHz Wi‑Fi) on an LCD positioned above the nose bridge, outside the mask's natural blind spot.
- **AI Integration**: A Raspberry Pi 5 processes the thermal feed to detect heat sources and people through smoke.

  ![Human Detection using RPi](resources/Pictures/firefighter-display/human_detection_using_rpi.png)

- **Optics**: A custom optical path using polarising film and lenses gives a readable, high-contrast image without blocking peripheral vision.

## Key Results & Performance

- **Detection Accuracy**: 83% success rate in object/person detection using Intersection over Union (IoU).
- **Operational Durability**: Stable for 35–40 minutes before heat-induced latency, matching standard firefighting work-rest cycles.
- **Legibility**: Readability tests with 30 participants confirmed the display reads clearly in low-visibility conditions.
- **Ergonomics**: The display occludes little of the field of view, so ambient surroundings stay visible alongside the thermal overlay.

## Cost & Market Fit

The system is modular and non-destructive: it retrofits onto current SCBA masks and helmets without changing user procedures. The bill of materials (camera, Pi, small LCD, optics) is modest, which keeps the retrofit cost low.

## Impact

The prototype demonstrates that a low-cost add-on can give responders hands-free thermal vision in smoke, as a stepping stone toward integrated protective gear.

## Key engineering decisions & adaptations

> [!DECISION]
> **Non-destructive mask retrofit vs. integrated SCBA:** Instead of modifying certified SCBA masks, we designed a detachable 3D-printed add-on that mounts onto existing masks and helmets without changing firefighter procedures.

> [!ADAPTATION]
> **Optical path & thermal-cycle tuning:** Iterated custom lens and polarising-film placement so the projected thermal feed stays legible inside a fogged mask without blocking peripheral vision, while balancing Raspberry Pi 5 heat-induced latency to match 35–40 minute firefighting work-rest cycles.