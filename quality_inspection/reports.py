import os
import io
from pathlib import Path
from PIL import Image as PILImage
from reportlab.lib.pagesizes import letter
from reportlab.lib import colors
from reportlab.lib.units import inch
from reportlab.platypus import (
    SimpleDocTemplate, Paragraph, Spacer, Table, TableStyle, Image as RLImage, KeepTogether, HRFlowable
)
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from django.utils import timezone


def generate_inspection_pdf(record):
    """
    Generates a professional, industrial-grade PDF audit report for a single
    InspectionRecord instance.
    Includes:
      - System & Product identification
      - File metadata & Capture specs
      - Original metal plate image
      - Clarification on Image-Level Classification (no fake bounding boxes)
      - Immutable AI model predictions & inference latency
      - Supervisor review and signoff comparison
      - Certification footer and synthetic data disclaimer
    """
    buffer = io.BytesIO()
    doc = SimpleDocTemplate(
        buffer,
        pagesize=letter,
        leftMargin=36,
        rightMargin=36,
        topMargin=36,
        bottomMargin=36
    )

    styles = getSampleStyleSheet()

    # Custom styles
    header_style = ParagraphStyle(
        'DocHeader',
        parent=styles['Normal'],
        fontName='Helvetica-Bold',
        fontSize=16,
        leading=20,
        textColor=colors.HexColor('#0F172A'),
        alignment=0,
    )

    subhead_style = ParagraphStyle(
        'DocSubHeader',
        parent=styles['Normal'],
        fontName='Helvetica-Bold',
        fontSize=10,
        leading=14,
        textColor=colors.HexColor('#1E3A8A'),
        textTransform='uppercase',
        spaceAfter=4,
    )

    sec_title = ParagraphStyle(
        'SectionTitle',
        parent=styles['Normal'],
        fontName='Helvetica-Bold',
        fontSize=11,
        leading=14,
        textColor=colors.HexColor('#1E293B'),
        spaceBefore=8,
        spaceAfter=4,
    )

    cell_label = ParagraphStyle(
        'CellLabel',
        parent=styles['Normal'],
        fontName='Helvetica-Bold',
        fontSize=8.5,
        leading=11,
        textColor=colors.HexColor('#475569'),
    )

    cell_value = ParagraphStyle(
        'CellValue',
        parent=styles['Normal'],
        fontName='Helvetica',
        fontSize=8.5,
        leading=11,
        textColor=colors.HexColor('#0F172A'),
    )

    cell_mono = ParagraphStyle(
        'CellMono',
        parent=styles['Normal'],
        fontName='Courier',
        fontSize=8,
        leading=10,
        textColor=colors.HexColor('#0F172A'),
    )

    disclaimer_style = ParagraphStyle(
        'Disclaimer',
        parent=styles['Normal'],
        fontName='Helvetica',
        fontSize=7.5,
        leading=10,
        textColor=colors.HexColor('#64748B'),
    )

    elements = []

    # 1. Header Banner
    elements.append(Paragraph("AI VISUAL QUALITY INSPECTION SYSTEM", header_style))
    elements.append(Paragraph("OFFICIAL QUALITY AUDIT & INSPECTION REPORT", subhead_style))
    elements.append(HRFlowable(width="100%", thickness=1.5, color=colors.HexColor('#1E3A8A'), spaceBefore=2, spaceAfter=10))

    # 2. Identification & Metadata Table
    sub_time_str = record.submission_timestamp.strftime('%Y-%m-%d %H:%M:%S UTC') if record.submission_timestamp else "N/A"
    rev_time_str = record.review_timestamp.strftime('%Y-%m-%d %H:%M:%S UTC') if record.review_timestamp else "Not Reviewed"
    inf_time_str = f"{record.inference_time_ms:.2f} ms" if record.inference_time_ms is not None else "N/A"
    
    meta_data = [
        [
            Paragraph("Inspection UUID:", cell_label), Paragraph(str(record.id), cell_mono),
            Paragraph("Submission Date:", cell_label), Paragraph(sub_time_str, cell_value),
        ],
        [
            Paragraph("Target Product:", cell_label), Paragraph(f"{record.product.product_id} - {record.product.product_name}", cell_value),
            Paragraph("Submitting Engineer:", cell_label), Paragraph(record.submitting_engineer.username, cell_value),
        ],
        [
            Paragraph("Original Filename:", cell_label), Paragraph(record.original_filename, cell_mono),
            Paragraph("Processing Status:", cell_label), Paragraph(f"<b>{record.processing_status}</b>", cell_value),
        ],
        [
            Paragraph("Image Dimensions:", cell_label),
            Paragraph(f"{record.image_width or '—'} × {record.image_height or '—'} px", cell_value),
            Paragraph("File Size:", cell_label), Paragraph(f"{record.file_size_bytes} bytes ({record.file_size_bytes/(1024*1024):.2f} MiB)", cell_value),
        ],
    ]

    meta_table = Table(meta_data, colWidths=[1.4*inch, 2.3*inch, 1.4*inch, 2.3*inch])
    meta_table.setStyle(TableStyle([
        ('BACKGROUND', (0, 0), (-1, -1), colors.HexColor('#F8FAFC')),
        ('BOX', (0, 0), (-1, -1), 0.5, colors.HexColor('#CBD5E1')),
        ('INNERGRID', (0, 0), (-1, -1), 0.5, colors.HexColor('#E2E8F0')),
        ('TOPPADDING', (0, 0), (-1, -1), 4),
        ('BOTTOMPADDING', (0, 0), (-1, -1), 4),
        ('LEFTPADDING', (0, 0), (-1, -1), 6),
        ('RIGHTPADDING', (0, 0), (-1, -1), 6),
    ]))
    elements.append(meta_table)
    elements.append(Spacer(1, 10))

    # 3. Middle Section: Image and Localization Clarification
    elements.append(Paragraph("Visual Inspection & Localization Analysis", sec_title))

    img_element = None
    if record.image and hasattr(record.image, 'path') and os.path.exists(record.image.path):
        try:
            with PILImage.open(record.image.path) as pimg:
                iw, ih = pimg.size
                max_dim = 160.0
                ratio = min(max_dim / iw, max_dim / ih)
                display_w = iw * ratio
                display_h = ih * ratio
            img_element = RLImage(record.image.path, width=display_w, height=display_h)
        except Exception:
            img_element = Paragraph("[Image could not be rendered in PDF]", cell_value)
    else:
        img_element = Paragraph("[No physical image stored]", cell_value)

    loc_text = (
        "<b>Defect Localization Status: Image-Level Classification Only</b><br/><br/>"
        "The frozen manufacturing model <b>BIT-PLATE-CV-1.0</b> processes aggregate global texture "
        "and residual intensity features (mean, standard deviation, and quantile differences across the 96×96 cropped metal plate). "
        "The architecture generates a binary classification decision (Normal vs Defective) with associated probability. "
        "<b>Spatial defect localization (pixel segmentation masks or bounding box coordinates) is not supported</b> by this model. "
        "Per AI safety and compliance standards, synthetic defect coordinates or fabricated bounding boxes are strictly omitted."
    )
    loc_paragraph = Paragraph(loc_text, cell_value)

    img_table_data = [[img_element, loc_paragraph]]
    img_table = Table(img_table_data, colWidths=[2.6*inch, 4.8*inch])
    img_table.setStyle(TableStyle([
        ('VALIGN', (0, 0), (-1, -1), 'TOP'),
        ('BACKGROUND', (0, 0), (0, 0), colors.HexColor('#0F172A')),
        ('BACKGROUND', (1, 0), (1, 0), colors.HexColor('#F1F5F9')),
        ('BOX', (0, 0), (-1, -1), 0.5, colors.HexColor('#CBD5E1')),
        ('INNERGRID', (0, 0), (-1, -1), 0.5, colors.HexColor('#CBD5E1')),
        ('TOPPADDING', (0, 0), (-1, -1), 6),
        ('BOTTOMPADDING', (0, 0), (-1, -1), 6),
        ('LEFTPADDING', (0, 0), (-1, -1), 8),
        ('RIGHTPADDING', (0, 0), (-1, -1), 8),
    ]))
    elements.append(img_table)
    elements.append(Spacer(1, 10))

    # 4. Side-by-Side Comparison: Original AI Prediction vs Supervisor Review
    elements.append(Paragraph("Classification Results & Quality Review Comparison", sec_title))

    is_defective = (record.original_predicted_class == 'Defective')
    ai_color = '#DC2626' if is_defective else '#16A34A'
    
    # Review status badge text
    if record.review_status == 'CONFIRMED':
        rev_badge = "<font color='#16A34A'><b>CONFIRMED (Matches AI)</b></font>"
    elif record.review_status == 'CORRECTED':
        rev_badge = "<font color='#D97706'><b>CORRECTED (Supervisor Override)</b></font>"
    else:
        rev_badge = "<font color='#64748B'><b>PENDING SIGNOFF</b></font>"

    comp_data = [
        [
            Paragraph("<b>ORIGINAL AI MODEL PREDICTION (IMMUTABLE)</b>", ParagraphStyle('H1', parent=cell_label, textColor=colors.HexColor('#1E3A8A'))),
            Paragraph("<b>SUPERVISOR AUDIT & VERIFICATION</b>", ParagraphStyle('H2', parent=cell_label, textColor=colors.HexColor('#1E3A8A'))),
        ],
        [
            Paragraph(f"Predicted Class: <font color='{ai_color}'><b>{record.original_predicted_class or 'N/A'}</b></font>", cell_value),
            Paragraph(f"Review Status: {rev_badge}", cell_value),
        ],
        [
            Paragraph(f"Model Confidence: <b>{record.confidence_percent or 0.0}%</b>", cell_value),
            Paragraph(f"Final Reviewed Class: <b>{record.reviewed_class or 'Pending'}</b>", cell_value),
        ],
        [
            Paragraph(f"Defect Probability: <b>{record.defect_probability_percent or 0.0}%</b> (Threshold 0.50)", cell_value),
            Paragraph(f"Reviewing Supervisor: <b>{record.reviewer.username if record.reviewer else '—'}</b>", cell_value),
        ],
        [
            Paragraph(f"Model Version: <font name='Courier'>{record.model_version}</font>", cell_value),
            Paragraph(f"Review Timestamp: {rev_time_str}", cell_value),
        ],
        [
            Paragraph(f"Model Inference Time: <b>{inf_time_str}</b>", cell_value),
            Paragraph(f"Review Comments: <i>{record.review_comment or 'No comments recorded.'}</i>", cell_value),
        ],
    ]

    comp_table = Table(comp_data, colWidths=[3.7*inch, 3.7*inch])
    comp_table.setStyle(TableStyle([
        ('BACKGROUND', (0, 0), (0, -1), colors.HexColor('#F8FAFC')),
        ('BACKGROUND', (1, 0), (1, -1), colors.HexColor('#FFFFFF')),
        ('BOX', (0, 0), (-1, -1), 0.5, colors.HexColor('#94A3B8')),
        ('INNERGRID', (0, 0), (-1, -1), 0.5, colors.HexColor('#E2E8F0')),
        ('TOPPADDING', (0, 0), (-1, -1), 4),
        ('BOTTOMPADDING', (0, 0), (-1, -1), 4),
        ('LEFTPADDING', (0, 0), (-1, -1), 8),
        ('RIGHTPADDING', (0, 0), (-1, -1), 8),
    ]))
    elements.append(comp_table)
    elements.append(Spacer(1, 14))

    # 5. Regulatory & Performance Disclaimer
    disclaimer_text = (
        "<b>Model Architecture & Operational Disclaimer:</b><br/>"
        "Model <code>BIT-PLATE-CV-1.0</code> uses frozen logistic regression parameters evaluated on procedural synthetic metal plate imagery. "
        "The model is not validated for live factory deployment where variable illumination, specular reflection, and mechanical vibration occur. "
        "Original model predictions are permanently preserved in the PostgreSQL audit log and cannot be altered by human reviewers."
    )
    elements.append(Paragraph(disclaimer_text, disclaimer_style))
    elements.append(Spacer(1, 6))

    now_str = timezone.now().strftime('%Y-%m-%d %H:%M:%S UTC')
    footer_text = f"AI Visual Quality Inspection System • Generated: {now_str} • Page 1 of 1 • System ID: P-PLATE01-AUDIT"
    elements.append(Paragraph(footer_text, ParagraphStyle('Footer', parent=disclaimer_style, alignment=1, textColor=colors.HexColor('#94A3B8'))))

    doc.build(elements)
    buffer.seek(0)
    return buffer.getvalue()
