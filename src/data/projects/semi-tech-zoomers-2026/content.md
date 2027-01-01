## In a nutshell

> I completed a 4-day semiconductor immersion program covering SUTD cleanroom training, SSMC and Siltronic facility tours, and A*STAR industry forums. For the bootcamp challenge, our 5-person SUTD team (Group 8) proposed a hybrid optical-digital AI inference architecture that moves static linear projections to a passive metasurface optical neural network while keeping dynamic state on digital GPUs.

![Group 8 team photo outside the semiconductor facility](resources/Pictures/semi-tech-zoomers-2026/group8-team.jpg)

## Program context and hands-on immersion

SEMI Southeast Asia organized SEMI TECH Zoomers Bootcamp 2.0 from 22 to 25 September 2026 with Singapore Global Network (SGN), Singapore University of Technology and Design (SUTD), and A*STAR. Eight teams of five students from Southeast Asian universities took part. Each team had 10 minutes to pitch a solution to the Sustainable AI Innovation Challenge, followed by Q&A with judges from KLA, SUTD, SEMI, and SGN.

| Day | Date | Activities | Location |
|---|---|---|---|
| Day 0 | 22 Sep 2026 | Orientation, Fort Canning and Battlebox team activity, welcome dinner at Permata, and initial brainstorming on AI memory bottlenecks | YMCA @ One Orchard, Gedung Kuning |
| Day 1 | 23 Sep 2026 | Front-end manufacturing lecture (Dr. John), nanophotonics briefing (Prof. Joel Yang), and hands-on cleanroom and metrology labs | SUTD Building 2, LT 4 and Room 2.207 |
| Day 2 | 24 Sep 2026 | Morning tour of SSMC (8-inch specialty foundry: sub-fab, SMIF pod handling, gowning, automation, diffusion AMA) and afternoon tour of Siltronic Singapore (300 mm polishing gallery and 200 mm window tour) | SSMC and Siltronic Singapore |
| Day 3 | 25 Sep 2026 | A*STAR Innovate forums on AI and advanced packaging, career briefing, and Group 8 pitch to industry judges | Resorts World Sentosa |

During Day 1 at SUTD, the front-end manufacturing session covered RCA cleaning, thermal oxidation, spin coating, photolithography, reactive ion etching (RIE), and ion implantation. In the Room 2.207 cleanroom lab, we practiced wafer handling and metrology inside the yellow-light lithography area, alongside examples of finished nanopatterned silicon wafers.

![Nanopatterned structural-color silicon wafer showing the Singapore skyline inside an IC pinout](resources/Pictures/semi-tech-zoomers-2026/patterned-silicon-wafer.jpg)

## Challenge problem: why inference power is memory-bound

AI compute demand is shifting from training to inference. ChatGPT alone processed 2.5 billion queries per day in 2025, and each query repeats forward passes across pre-trained model weights that stay fixed during inference.

For a 2.7-trillion-parameter model, static read-only weights require about 11 TB of memory, while a 0.5-million-token context window (KV cache and attention state) requires 128 GB. Loading the static model weights takes 1.47 times more energy than filling that 0.5-million-token context window. Model-weight compute scales linearly with context length, $O(N)$, while attention scales quadratically, $O(N^2)$. Below the 736,364-token crossover point (7.16 MJ), weight compute dominates total prefill energy.

![2.7T parameter model prefill energy versus context length](resources/Pictures/semi-tech-zoomers-2026/energy-vs-context.png)

On fixed-size 80 GB HBM GPUs such as the NVIDIA H100, growing KV caches also crowd out multi-user batching. Moving from a short 2K-token context to a 128K-token context reduces concurrent users from many to one and raises out-of-memory risk.

![KV cache crowding on an 80 GB HBM pool](resources/Pictures/semi-tech-zoomers-2026/kv-cache-hbm.png)

## Proposed hybrid optical-digital architecture

Group 8 proposed splitting inference by workload type instead of replacing the entire GPU stack. Static matrix multiplications ($Wx$) run through a passive metasurface optical neural network (Meta-ONN). Dynamic state, control flow, and nonlinear operations stay on conventional digital GPUs.

```mermaid
graph LR
  A[Token input] --> B[Digital GPU: embedding and routing]
  B --> C[Passive Meta-ONN: linear and MoE FFN projections]
  C --> D[Digital GPU: KV cache, attention, softmax, SwiGLU]
  D --> E[Output logits]
```

In the Meta-ONN pipeline adapted from Luo et al. (2026), a spatial light modulator encodes input signals into an optical beam. A single-layer metasurface applies fixed complex-valued weights passively, and a compact digital backend handles the remaining nonlinear steps.

![Meta-ONN hybrid optical-digital inference pipeline](resources/Pictures/semi-tech-zoomers-2026/hybrid-onn-pipeline.png)

We mapped this split onto DeepSeek-V4.1-Flash to test which layers fit static optics and which must remain digital:

| DeepSeek-V4.1-Flash component | Function | Static optical fit | Digital GPU |
|---|---|---|---|
| Vision encoder | Converts image to features | Possible | Yes |
| Token embedding | Maps token to vector | No | Yes |
| Linear projections | Matrix multiply ($Wx$) | Excellent candidate | Yes |
| Expert FFN projections | Matrix multiply ($Wx$) | Excellent candidate | Yes |
| CSA2 projections | Feature transformation | Potential | Yes |
| Sparse attention scores | Selects relevant context | Difficult | Yes |
| Softmax and gating | Normalizes scores | Difficult | Yes |
| MoE routing | Selects active experts | No | Yes |
| SwiGLU and nonlinearity | Nonlinear transformation | Difficult | Yes |
| Engram lookup | Retrieves stored memory | No | Yes |
| KV cache | Stores persistent attention state | No | Yes |
| Hyper-connections | Dynamic residual mixing | Difficult | Yes |
| DSpark routing | Runs speculative generation | No | Yes |
| Final linear projection | Maps hidden state to vocabulary | Potential | Yes |

## Engineering constraints and trade-offs

> [!DECISION]
> We kept KV cache, routing, memory lookup, and nonlinear activations on digital GPUs instead of proposing an all-optical accelerator. All-optical designs require frequent format conversions and cannot store dynamic per-user context without heavy overhead. Keeping dynamic logic digital preserves existing model workflows for AI teams.

Grounded in Skalli and Brunner (2026), three engineering constraints determine whether a hybrid optical-digital system beats digital hardware in production:

1. Digital-to-analog conversion overhead. Electrical-to-optical (E/O) and optical-to-electrical (O/E) conversion must consume low energy and add minimal latency, or conversion losses cancel optical compute savings.
2. Parallelization of linear transforms. Current optical neural networks typically execute one linear transformation at a time. Practical accelerators need a method to parallelize transforms across layers and batches.
3. Fixed-weight immutability. Etched metasurface weights cannot be updated after fabrication without replacing hardware or adding a reprogrammable spatial light modulator. This approach suits stable, high-volume deployed models rather than rapidly retrained frontier models.

## Literature benchmarks and scope

The figures below come from published literature and hardware datasheets cited in our pitch deck. They represent upper-bound component benchmarks rather than hardware measured by our team.

| Platform | Reported efficiency | Source |
|---|---|---|
| Qualcomm AI 100 Ultra | 5.8 TOPS/W (870 TOPS / 150 W) | Pitch deck datasheet comparison |
| NVIDIA H100 PCIe | 9.14 TOPS/W (3200 TOPS / 350 W) | Pitch deck datasheet comparison |
| Taichi photonic chiplet | 160 TOPS/W | Xu et al., Science (2024) |
| Pure Meta-ONN | 241 TOPS/W | Luo et al., eLight (2026) |

Group 8 presented a conceptual 10x lower energy target for the hybrid system based on offloading static matrix multiplications to passive optics. Because end-to-end savings depend on actual parameter shares and E/O conversion losses, a physical prototype or detailed energy simulator is required to verify net system savings.

## My contribution and takeaways

I participated as a member of Group 8 alongside Deo, Aristha, Logavarshini, and Ritikha. I contributed the Skalli and Brunner (2026) feasibility reference on optical neural network deployment limits, worked on the hybrid architecture framing, and presented with the team during the 10-minute pitch at A*STAR Innovate.

Three practical lessons stood out from connecting the cleanroom labs, fab tours, and pitch challenge:

- Cleanroom lithography and wafer handling showed how physical tolerances and process steps constrain what semiconductor hardware can manufacture economically.
- Visiting both SSMC (8-inch specialty foundry) and Siltronic (200 mm and 300 mm wafer manufacturing) clarified the link between upstream silicon substrates and downstream chip automation.
- Evaluating photonic accelerators against real transformer workloads forced us to separate component peak TOPS/W claims from system-level memory and conversion costs.

## References

- Luo, M., Jiang, M., Shastri, B. J., et al. (2026). "Highly scalable machine vision enabled with meta-optics-based ultra-wide neural network." eLight, 6, 10. DOI: 10.1186/s43593-026-00127-y (preprint: arXiv:2504.20416v1).
- Skalli, A., and Brunner, D. (2026). "The thin line for optical neural networks towards broad practical relevance." arXiv:2605.18178v1 (Nature Photonics commentary).
- Xu, Z., Zhou, T., Ma, M., et al. (2024). "Large-scale photonic chiplet Taichi empowers 160-TOPS/W artificial general intelligence." Science, 384(6692), 202 to 209. DOI: 10.1126/science.adl1203.
- SEMI TECH Zoomers Bootcamp 2.0 (2026). Program deck and Sustainable AI Innovation Challenge brief, SUTD and SEMI Southeast Asia.
