import os
from reportlab.lib.pagesizes import letter
from reportlab.lib import colors
from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer, Table, TableStyle
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.graphics.shapes import Drawing, Line

def create_divider(width):
    d = Drawing(width, 4)
    d.add(Line(0, 2, width, 2, strokeColor=colors.HexColor('#CCCCCC'), strokeWidth=0.5))
    return d

def generate_letter_pdf():
    import sys
    if len(sys.argv) > 1:
        pdf_path = os.path.abspath(sys.argv[1])
    else:
        pdf_path = os.path.abspath(os.path.join(os.path.dirname(__file__), "motivation_letter_vincent.pdf"))
    
    os.makedirs(os.path.dirname(pdf_path), exist_ok=True)
    
    margin = 54 # 0.75 inch margin for standard letter format
    doc = SimpleDocTemplate(
        pdf_path,
        pagesize=letter,
        leftMargin=margin,
        rightMargin=margin,
        topMargin=54,
        bottomMargin=54
    )
    
    width = letter[0] - (2 * margin) # 612 - 108 = 504 pt
    
    styles = getSampleStyleSheet()
    primary_color = colors.HexColor('#1A365D') # Deep Navy
    text_color = colors.HexColor('#1E293B') # Dark Slate
    
    # Typography Styles
    title_style = ParagraphStyle(
        'HeaderName',
        parent=styles['Normal'],
        fontName='Helvetica-Bold',
        fontSize=16,
        leading=18,
        textColor=primary_color
    )
    
    contact_style = ParagraphStyle(
        'HeaderContact',
        parent=styles['Normal'],
        fontName='Helvetica',
        fontSize=8.5,
        leading=11,
        textColor=colors.HexColor('#475569')
    )
    
    recipient_style = ParagraphStyle(
        'Recipient',
        parent=styles['Normal'],
        fontName='Helvetica',
        fontSize=9.5,
        leading=13,
        textColor=text_color
    )
    
    date_style = ParagraphStyle(
        'DateStyle',
        parent=styles['Normal'],
        fontName='Helvetica',
        fontSize=9.5,
        leading=13,
        textColor=text_color
    )
    
    body_style = ParagraphStyle(
        'LetterBody',
        parent=styles['Normal'],
        fontName='Helvetica',
        fontSize=9.5,
        leading=14,
        textColor=text_color,
        spaceAfter=10,
        alignment=4 # Justified
    )
    
    story = []
    
    # Contact Header (Left: Name, Right: Details)
    header_data = [
        [
            Paragraph("<b>HO YONG ZHAN VINCENT</b>", title_style),
            Paragraph(
                "vincentho322001@gmail.com<br/>"
                "+65 83080646<br/>"
                "darkmidget.github.io/Portfolio",
                ParagraphStyle('RightContact', parent=contact_style, alignment=2)
            )
        ]
    ]
    ht = Table(header_data, colWidths=[width*0.55, width*0.45])
    ht.setStyle(TableStyle([
        ('VALIGN', (0,0), (-1,-1), 'BOTTOM'),
        ('BOTTOMPADDING', (0,0), (-1,-1), 0),
        ('TOPPADDING', (0,0), (-1,-1), 0),
        ('LEFTPADDING', (0,0), (-1,-1), 0),
        ('RIGHTPADDING', (0,0), (-1,-1), 0),
    ]))
    story.append(ht)
    story.append(Spacer(1, 6))
    story.append(create_divider(width))
    story.append(Spacer(1, 15))
    
    # Date & Recipient
    story.append(Paragraph("<b>Date:</b> June 6, 2026", date_style))
    story.append(Spacer(1, 10))
    story.append(Paragraph(
        "<b>To:</b><br/>"
        "The Selection Committee<br/>"
        "Netherlands-Southeast Asia Semiconductor Talent Programme",
        recipient_style
    ))
    story.append(Spacer(1, 15))
    
    # Subject Line
    story.append(Paragraph("<b>Subject: Motivation Letter for the Netherlands-Southeast Asia Semiconductor Talent Programme</b>", ParagraphStyle('Subject', parent=body_style, fontName='Helvetica-Bold', fontSize=10, leading=14)))
    story.append(Spacer(1, 8))
    
    # Body Paragraphs
    p1 = (
        "Dear Members of the Selection Committee,"
    )
    story.append(Paragraph(p1, body_style))
    
    p2 = (
        "I am writing to express my strong interest in joining the Netherlands-Southeast Asia Semiconductor Talent Programme. "
        "As an Engineering Product Development student at the Singapore University of Technology and Design (SUTD) with a background "
        "in engineering and business from Singapore Polytechnic, I have focused my academic career on bridging complex hardware "
        "architectures with real-world applications. The Netherlands represents the global standard of semiconductor technology, "
        "housing pioneers like ASML and NXP. Joining this programme is a unique opportunity for me to learn from this elite ecosystem "
        "and contribute to the technological pipeline connecting Southeast Asia and Europe."
    )
    story.append(Paragraph(p2, body_style))
    
    p3 = (
        "My academic and personal project history has equipped me with a strong background in three key semiconductor-related subject areas: "
        "<br/><br/>"
        "<b>1. Advanced Metrology & Process Control:</b> During the Semicon Tech Zoomer Bootcamp, my team tackled yield limits in dry "
        "etching processes. We proposed a Hybrid Metrology Framework that connects physical plasma parameters with wafer profiles. By "
        "monitoring wafer temperatures, Optical Emission Spectroscopy (OES) chemical signatures, and RF impedance drifts, we built an "
        "ML-driven virtual metrology model to predict etch depths and critical dimensions, facilitating active process control (APC). "
        "<br/><br/>"
        "<b>2. Digital Systems & RTL/FPGA Design:</b> I have built hardware-accelerated processing blocks from scratch using Verilog RTL. "
        "In my digital hardware projects on the Digilent CMOD A7 FPGA, I engineered high-speed SPI and UART controller modules, managed "
        "multi-clock domain transitions, and integrated Ping-Pong BRAM framebuffers to process and stream data directly to hardware displays "
        "without relying on external microcontrollers. "
        "<br/><br/>"
        "<b>3. Discrete Analog Power Design & RF Simulation:</b> I designed, simulated (LTspice), and physically built a high-current, "
        "dual-rail discrete linear voltage regulator (up to 13A capacity). This required managing PMOS thermal limitations through "
        "4-layer PCB design with thermal vias, and implementing snubber networks to suppress high-frequency EMI. Additionally, I have "
        "engineered RF systems, using CST Studio Suite to simulate and sweep parameters for a 900 MHz Dielectric Resonator Antenna (DRA) "
        "which was validated with a Vector Network Analyzer (VNA)."
    )
    story.append(Paragraph(p3, body_style))
    
    p4 = (
        "My expectations from this programme are centered on technical and structural growth. I hope to gain firsthand experience with "
        "state-of-the-art manufacturing methodologies in the Netherlands, specifically next-generation lithography systems and advanced "
        "IC design paradigms. Collaborating with leading European experts and Dutch academic institutions will broaden my perspective "
        "on supply chain integration, quality assurance standards, and process optimization strategies."
    )
    story.append(Paragraph(p4, body_style))
    
    p5 = (
        "Upon completing the programme, I intend to leverage my experience to strengthen the semiconductor talent corridor in Southeast "
        "Asia. I plan to apply advanced metrology and closed-loop process control methodologies within regional production environments "
        "to optimize chip yields. Additionally, I am passionate about sustainable technology and aim to introduce energy-efficient "
        "practices, such as implementing low-power FPGA edge-processing solutions and self-powered RF environmental sensors. Ultimately, "
        "I hope to serve as a technical bridge, facilitating ongoing joint R&D projects between Dutch innovators and Southeast Asian "
        "manufacturing hubs."
    )
    story.append(Paragraph(p5, body_style))
    
    p6 = (
        "Thank you for considering my application. I look forward to the opportunity to contribute to and grow within your prestigious programme."
    )
    story.append(Paragraph(p6, body_style))
    
    story.append(Spacer(1, 15))
    story.append(Paragraph("Sincerely,<br/><b>Ho Yong Zhan Vincent</b>", ParagraphStyle('Sign', parent=body_style, leading=13)))
    
    doc.build(story)
    print("Motivation Letter generated successfully at:", pdf_path)

if __name__ == "__main__":
    generate_letter_pdf()
