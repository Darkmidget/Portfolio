import os
from reportlab.lib.pagesizes import letter
from reportlab.lib import colors
from reportlab.lib.units import inch
from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer, Table, TableStyle
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.graphics.shapes import Drawing, Line

def create_divider(width):
    d = Drawing(width, 6)
    d.add(Line(0, 3, width, 3, strokeColor=colors.HexColor('#CCCCCC'), strokeWidth=0.75))
    return d

def generate_pdf():
    # PDF Setup: Letter size with tight 0.35-inch margins to comfortably fit 1 page
    import sys
    if len(sys.argv) > 1:
        pdf_path = os.path.abspath(sys.argv[1])
    else:
        pdf_path = os.path.abspath(os.path.join(os.path.dirname(__file__), "semiconductor_cv_vincent.pdf"))
    
    # Ensure directory exists
    os.makedirs(os.path.dirname(pdf_path), exist_ok=True)
    
    margin = 25 # ~0.35 inch
    doc = SimpleDocTemplate(
        pdf_path,
        pagesize=letter,
        leftMargin=margin,
        rightMargin=margin,
        topMargin=20,
        bottomMargin=20
    )
    
    width = letter[0] - (2 * margin) # 612 - 50 = 562 pt
    
    styles = getSampleStyleSheet()
    
    # Colors
    primary_color = colors.HexColor('#1A365D') # Deep Navy
    text_color = colors.HexColor('#1E293B') # Dark Slate Grey
    grey_color = colors.HexColor('#475569') # Muted Slate
    
    # Custom Typography Styles
    title_style = ParagraphStyle(
        'CVTitle',
        parent=styles['Normal'],
        fontName='Helvetica-Bold',
        fontSize=18,
        leading=20,
        textColor=primary_color,
        alignment=1 # Center
    )
    
    contact_style = ParagraphStyle(
        'CVContact',
        parent=styles['Normal'],
        fontName='Helvetica',
        fontSize=8.5,
        leading=10.5,
        textColor=text_color,
        alignment=1 # Center
    )
    
    summary_style = ParagraphStyle(
        'CVSummary',
        parent=styles['Normal'],
        fontName='Helvetica',
        fontSize=8.5,
        leading=11.5,
        textColor=text_color,
        alignment=4 # Justified
    )
    
    section_title_style = ParagraphStyle(
        'CVSectionTitle',
        parent=styles['Normal'],
        fontName='Helvetica-Bold',
        fontSize=10,
        leading=12,
        textColor=primary_color,
        spaceBefore=4,
        spaceAfter=2
    )
    
    bold_body_style = ParagraphStyle(
        'CVBoldBody',
        parent=styles['Normal'],
        fontName='Helvetica-Bold',
        fontSize=8.5,
        leading=11,
        textColor=text_color
    )
    
    body_style = ParagraphStyle(
        'CVBody',
        parent=styles['Normal'],
        fontName='Helvetica',
        fontSize=8.5,
        leading=11,
        textColor=text_color
    )
    
    bullet_style = ParagraphStyle(
        'CVBullet',
        parent=styles['Normal'],
        fontName='Helvetica',
        fontSize=8.5,
        leading=10.5,
        textColor=text_color,
        leftIndent=10,
        firstLineIndent=-10
    )
    
    story = []
    
    # 1. Header (Name & Contact)
    story.append(Paragraph("HO YONG ZHAN VINCENT", title_style))
    story.append(Spacer(1, 2))
    
    contact_text = (
        "<b>Email:</b> vincentho322001@gmail.com &nbsp;|&nbsp; "
        "<b>LinkedIn:</b> linkedin.com/in/vincent-darkmidget &nbsp;|&nbsp; "
        "<b>Portfolio:</b> darkmidget.github.io/Portfolio &nbsp;|&nbsp; "
        "<b>Phone:</b> +65 83080646"
    )
    story.append(Paragraph(contact_text, contact_style))
    story.append(Spacer(1, 4))
    story.append(create_divider(width))
    story.append(Spacer(1, 4))
    
    # 2. Professional Summary
    story.append(Paragraph("PROFESSIONAL SUMMARY", section_title_style))
    summary_p = (
        "Multidisciplinary Engineer specializing in RTL/FPGA design, discrete analog/power systems, and semiconductor "
        "metrology. Experienced in hardware-software co-design, electromagnetic simulation, and in-situ process monitoring. "
        "Proven track record of bridging theoretical physics and manufacturing realities through robust prototyping, "
        "system integration, and methodical laboratory debugging."
    )
    story.append(Paragraph(summary_p, summary_style))
    story.append(Spacer(1, 4))
    story.append(create_divider(width))
    story.append(Spacer(1, 4))
    
    # 3. Education
    story.append(Paragraph("EDUCATION", section_title_style))
    
    edu_data = [
        [
            Paragraph("<b>Singapore University of Technology and Design (SUTD)</b>", body_style),
            Paragraph("<b>Singapore</b>", ParagraphStyle('RightText', parent=body_style, alignment=2))
        ],
        [
            Paragraph("<i>B.Eng. in Engineering Product Development (GPA: 3.83 / 5.0)</i>", body_style),
            Paragraph("<i>Sep 2023 – Present</i>", ParagraphStyle('RightText', parent=body_style, alignment=2))
        ]
    ]
    t = Table(edu_data, colWidths=[width*0.75, width*0.25])
    t.setStyle(TableStyle([
        ('VALIGN', (0,0), (-1,-1), 'TOP'),
        ('BOTTOMPADDING', (0,0), (-1,-1), 0),
        ('TOPPADDING', (0,0), (-1,-1), 0),
        ('LEFTPADDING', (0,0), (-1,-1), 0),
        ('RIGHTPADDING', (0,0), (-1,-1), 0),
    ]))
    story.append(t)
    story.append(Spacer(1, 2))
    
    edu_data_2 = [
        [
            Paragraph("<b>Singapore Polytechnic</b>", body_style),
            Paragraph("<b>Singapore</b>", ParagraphStyle('RightText', parent=body_style, alignment=2))
        ],
        [
            Paragraph("<i>Diploma in Engineering with Business (GPA: 3.78 / 4.0 | Engineering Academy Track)</i>", body_style),
            Paragraph("<i>Apr 2018 – Apr 2021</i>", ParagraphStyle('RightText', parent=body_style, alignment=2))
        ]
    ]
    t2 = Table(edu_data_2, colWidths=[width*0.75, width*0.25])
    t2.setStyle(TableStyle([
        ('VALIGN', (0,0), (-1,-1), 'TOP'),
        ('BOTTOMPADDING', (0,0), (-1,-1), 0),
        ('TOPPADDING', (0,0), (-1,-1), 0),
        ('LEFTPADDING', (0,0), (-1,-1), 0),
        ('RIGHTPADDING', (0,0), (-1,-1), 0),
    ]))
    story.append(t2)
    story.append(Spacer(1, 4))
    story.append(create_divider(width))
    story.append(Spacer(1, 4))
    
    # 4. Technical Skills
    story.append(Paragraph("TECHNICAL SKILLS", section_title_style))
    skills_data = [
        [Paragraph("<b>Semiconductor FAB & Metrology:</b>", bold_body_style), Paragraph("Plasma Dry Etching (RIE), Optical Emission Spectroscopy (OES), RF Impedance Monitoring, QMS, Virtual Metrology, APC, COMSOL.", body_style)],
        [Paragraph("<b>Digital Design & RTL/FPGA:</b>", bold_body_style), Paragraph("Verilog RTL, Xilinx Vivado, Digilent CMOD A7, Custom SPI/UART Controllers, Clock Domain Crossing, BRAM Buffering, LFSR, Ring Oscillators.", body_style)],
        [Paragraph("<b>Analog, Power & PCB Design:</b>", bold_body_style), Paragraph("LTspice Circuit Simulation, Discrete Voltage Regulators, PMOS Pass Transistors, RC Snubbers (EMI Suppression), 4-Layer PCB Stackup, Thermal Vias.", body_style)],
        [Paragraph("<b>RF & EM Simulation:</b>", bold_body_style), Paragraph("CST Studio Suite, Dielectric Resonator Antennas (DRA), Parameter Sweeps, Vector Network Analyzer (VNA) Testing, Impedance Matching ($S_{11}$ tuning).", body_style)],
        [Paragraph("<b>Debugging & Programming:</b>", bold_body_style), Paragraph("Logic Analyzers, Digital Microscopes, Oscilloscopes, Trace Cutting, Wire Bridging, C/C++ (Embedded), Python, Git, Fusion 360.", body_style)],
    ]
    st = Table(skills_data, colWidths=[150, width-150])
    st.setStyle(TableStyle([
        ('VALIGN', (0,0), (-1,-1), 'TOP'),
        ('BOTTOMPADDING', (0,0), (-1,-1), 1),
        ('TOPPADDING', (0,0), (-1,-1), 1),
        ('LEFTPADDING', (0,0), (-1,-1), 0),
        ('RIGHTPADDING', (0,0), (-1,-1), 0),
    ]))
    story.append(st)
    story.append(Spacer(1, 4))
    story.append(create_divider(width))
    story.append(Spacer(1, 4))
    
    # 5. Projects
    story.append(Paragraph("TECHNICAL PROJECTS", section_title_style))
    
    # Project 1
    proj_header_1 = [
        [
            Paragraph("<b>Closed-Loop APC Monitoring System</b> | <i>Semicon Tech Zoomer Bootcamp</i>", bold_body_style),
            Paragraph("<b>Group Project</b>", ParagraphStyle('RightText', parent=body_style, alignment=2))
        ]
    ]
    ph1 = Table(proj_header_1, colWidths=[width*0.8, width*0.2])
    ph1.setStyle(TableStyle([
        ('VALIGN', (0,0), (-1,-1), 'TOP'),
        ('BOTTOMPADDING', (0,0), (-1,-1), 0),
        ('TOPPADDING', (0,0), (-1,-1), 0),
        ('LEFTPADDING', (0,0), (-1,-1), 0),
        ('RIGHTPADDING', (0,0), (-1,-1), 0),
    ]))
    story.append(ph1)
    story.append(Spacer(1, 1))
    story.append(Paragraph("&bull; Proposed a Hybrid Metrology Framework linking plasma state (\"Cause\") with wafer profile (\"Effect\") to resolve yield loss from discrepancies between machine parameters and actual etch rates in dry etching.", bullet_style))
    story.append(Paragraph("&bull; Integrated sensor feeds from Optical Emission Spectroscopy (chemical species), RF Monitoring (impedance/bias drifts), and QMS (byproduct concentrations) triggered by $+5^{\\circ}\\text{C}$ wafer temperature deviations.", bullet_style))
    story.append(Paragraph("&bull; Conceptualized an ML-driven pipeline to process high-speed sensor streams for real-time critical dimension (CD) and etch depth prediction, enabling closed-loop Active Process Control (APC) actuator corrections.", bullet_style))
    story.append(Spacer(1, 3))
    
    # Project 2
    proj_header_2 = [
        [
            Paragraph("<b>FPGA-based Hardware Accelerator & Digital Engine</b> | <i>Verilog System Design</i>", bold_body_style),
            Paragraph("<b>Individual Core</b>", ParagraphStyle('RightText', parent=body_style, alignment=2))
        ]
    ]
    ph2 = Table(proj_header_2, colWidths=[width*0.8, width*0.2])
    ph2.setStyle(TableStyle([
        ('VALIGN', (0,0), (-1,-1), 'TOP'),
        ('BOTTOMPADDING', (0,0), (-1,-1), 0),
        ('TOPPADDING', (0,0), (-1,-1), 0),
        ('LEFTPADDING', (0,0), (-1,-1), 0),
        ('RIGHTPADDING', (0,0), (-1,-1), 0),
    ]))
    story.append(ph2)
    story.append(Spacer(1, 1))
    story.append(Paragraph("&bull; Developed a standalone hardware engine in Verilog RTL that harvests entropy from FPGA ring oscillators and registers AS608 fingerprint scanner data over UART on a Digilent CMOD A7-35T.", bullet_style))
    story.append(Paragraph("&bull; Designed a custom hardware SPI controller from scratch in Verilog to directly drive an Adafruit 3.5\" TFT display, completely bypassing the need for a microcontroller.", bullet_style))
    story.append(Paragraph("&bull; Utilized Ping-Pong BRAM Framebuffers inside the FPGA fabric to enable high-frame-rate parallel cell state updates and flicker-free rendering of cellular automata.", bullet_style))
    story.append(Spacer(1, 3))
    
    # Project 3
    proj_header_3 = [
        [
            Paragraph("<b>Discrete Dual-Rail High-Current Power Regulator</b> | <i>Electronics Prototyping</i>", bold_body_style),
            Paragraph("<b>Individual Core</b>", ParagraphStyle('RightText', parent=body_style, alignment=2))
        ]
    ]
    ph3 = Table(proj_header_3, colWidths=[width*0.8, width*0.2])
    ph3.setStyle(TableStyle([
        ('VALIGN', (0,0), (-1,-1), 'TOP'),
        ('BOTTOMPADDING', (0,0), (-1,-1), 0),
        ('TOPPADDING', (0,0), (-1,-1), 0),
        ('LEFTPADDING', (0,0), (-1,-1), 0),
        ('RIGHTPADDING', (0,0), (-1,-1), 0),
    ]))
    story.append(ph3)
    story.append(Spacer(1, 1))
    story.append(Paragraph("&bull; Designed and simulated (LTspice) a discrete dual-rail voltage regulator supporting 13A per rail (5V/10V rails) using high-current PMOS pass elements (IRF4905S) instead of off-the-shelf ICs.", bullet_style))
    story.append(Paragraph("&bull; Implemented a Bang-Bang hysteresis loop for unconditional stability and integrated calculated RC snubber networks to suppress high-frequency EMI generated by harsh switching edges; designed a 4-layer circular PCB with thermal vias.", bullet_style))
    story.append(Paragraph("&bull; Diagnosed input pin swaps using a Logic Analyzer and Digital Microscope; executed high-precision trace cutting and wire bridging to restore function and validate the hardware under an 8A continuous passive load.", bullet_style))
    story.append(Spacer(1, 3))
    
    # Project 4
    proj_header_4 = [
        [
            Paragraph("<b>Tunable 900 MHz Dielectric Resonator Antenna (DRA)</b> | <i>RF & EM Engineering</i>", bold_body_style),
            Paragraph("<b>Group Project</b>", ParagraphStyle('RightText', parent=body_style, alignment=2))
        ]
    ]
    ph4 = Table(proj_header_4, colWidths=[width*0.8, width*0.2])
    ph4.setStyle(TableStyle([
        ('VALIGN', (0,0), (-1,-1), 'TOP'),
        ('BOTTOMPADDING', (0,0), (-1,-1), 0),
        ('TOPPADDING', (0,0), (-1,-1), 0),
        ('LEFTPADDING', (0,0), (-1,-1), 0),
        ('RIGHTPADDING', (0,0), (-1,-1), 0),
    ]))
    story.append(ph4)
    story.append(Spacer(1, 1))
    story.append(Paragraph("&bull; Designed a biocompatible hydrogel DRA by adjusting the water-to-gelatin ratio to tune the dielectric constant ($\\kappa \\approx 67$), balancing antenna miniaturization with radiation efficiency.", bullet_style))
    story.append(Paragraph("&bull; Utilized CST Studio Suite to simulate electric field distribution and conduct parameter sweeps, achieving a 75% substrate size reduction while maintaining return loss; measured a sharp $S_{11}$ of -20.74 dB at 900 MHz using a VNA.", bullet_style))
    story.append(Spacer(1, 4))
    story.append(create_divider(width))
    story.append(Spacer(1, 4))
    
    # 6. Work Experience
    story.append(Paragraph("WORK EXPERIENCE", section_title_style))
    exp_data = [
        [
            Paragraph("<b>Griffin Labs</b> | <i>Robotics R&D Intern</i>", body_style),
            Paragraph("<b>Singapore</b>", ParagraphStyle('RightText', parent=body_style, alignment=2))
        ],
        [
            Paragraph("<i>Optimized ROS2 Humble navigation stack (MPPI controller); developed Gazebo digital twin to validate kinematics.</i>", body_style),
            Paragraph("<i>Sep 2025 – Jan 2026</i>", ParagraphStyle('RightText', parent=body_style, alignment=2))
        ]
    ]
    et = Table(exp_data, colWidths=[width*0.75, width*0.25])
    et.setStyle(TableStyle([
        ('VALIGN', (0,0), (-1,-1), 'TOP'),
        ('BOTTOMPADDING', (0,0), (-1,-1), 0),
        ('TOPPADDING', (0,0), (-1,-1), 0),
        ('LEFTPADDING', (0,0), (-1,-1), 0),
        ('RIGHTPADDING', (0,0), (-1,-1), 0),
    ]))
    story.append(et)
    story.append(Spacer(1, 4))
    story.append(create_divider(width))
    story.append(Spacer(1, 4))
    
    # 7. Awards & Leadership
    story.append(Paragraph("AWARDS & LEADERSHIP", section_title_style))
    awards_text = (
        "<b>Vice-President</b>, SUTD Organisation of Autonomous Robotics (SOAR) (Dec 2023 – Mar 2025) &nbsp;|&nbsp; "
        "<b>Technical Excellence (Best Prototype)</b>, SUTD (2025) &nbsp;|&nbsp; "
        "<b>1st Place</b>, National Robotics Competition (NRC) (2024) &nbsp;|&nbsp; "
        "<b>SUTD Sustainability Spirit Award & Laurel Award</b> (2025)"
    )
    story.append(Paragraph(awards_text, body_style))
    
    doc.build(story)
    print("PDF generated successfully at:", pdf_path)

if __name__ == "__main__":
    generate_pdf()
