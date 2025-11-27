"use client";

import { TemplateSection, TemplateConfig } from "@/types/template-builder";
import { useRef, useEffect, useState } from "react";
import { useDroppable } from "@dnd-kit/core";
import { ZoomIn, ZoomOut } from "lucide-react";

interface LivePreviewProps {
  sections: TemplateSection[];
  config: TemplateConfig;
}

export default function LivePreview({ sections, config }: LivePreviewProps) {
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const [zoom, setZoom] = useState(100);
  const { setNodeRef, isOver } = useDroppable({
    id: "canvas-droppable"
  });

  useEffect(() => {
    if (iframeRef.current) {
      const doc = iframeRef.current.contentDocument;
      if (doc) {
        doc.open();
        doc.write(generatePreviewHTML(sections, config));
        doc.close();
      }
    }
  }, [sections, config]);

  const handleZoomIn = () => setZoom(Math.min(zoom + 10, 150));
  const handleZoomOut = () => setZoom(Math.max(zoom - 10, 50));

  return (
    <div className="max-w-4xl mx-auto">
      {/* Zoom Controls */}
      <div className="flex items-center justify-end gap-2 mb-4">
        <button
          onClick={handleZoomOut}
          className="p-2 bg-white rounded-lg border border-gray-300 hover:bg-gray-50 transition-colors"
          title="Zoom out"
        >
          <ZoomOut className="w-4 h-4" />
        </button>
        <span className="px-3 py-2 bg-white rounded-lg border border-gray-300 text-sm font-medium min-w-[70px] text-center">
          {zoom}%
        </span>
        <button
          onClick={handleZoomIn}
          className="p-2 bg-white rounded-lg border border-gray-300 hover:bg-gray-50 transition-colors"
          title="Zoom in"
        >
          <ZoomIn className="w-4 h-4" />
        </button>
      </div>

      {/* CV Preview */}
      <div 
        ref={setNodeRef}
        className={`bg-white shadow-xl mx-auto transition-all duration-200 rounded-lg overflow-hidden ${
          isOver ? 'ring-4 ring-blue-500 ring-opacity-50' : ''
        }`}
        style={{ 
          width: "210mm",
          minHeight: "297mm",
          transform: `scale(${zoom / 100})`,
          transformOrigin: "top center"
        }}
      >
        {sections.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full p-12 text-center">
            <div className="text-6xl mb-4">📄</div>
            <h3 className="text-xl font-semibold text-gray-900 mb-2">
              CV Template Trống
            </h3>
            <p className="text-gray-600 max-w-md">
              Kéo các mục từ sidebar bên trái vào đây để bắt đầu tạo CV template của bạn
            </p>
          </div>
        ) : (
          <iframe
            ref={iframeRef}
            className="w-full border-none"
            style={{ minHeight: "297mm", display: "block" }}
            title="CV Preview"
            sandbox="allow-same-origin"
          />
        )}
      </div>
    </div>
  );
}

// Generate HTML for preview
function generatePreviewHTML(sections: TemplateSection[], config: TemplateConfig): string {
  const visibleSections = sections.filter(s => s.visible).sort((a, b) => a.order - b.order);
  
  const sectionsHTML = visibleSections
    .map(section => generateSectionHTML(section))
    .join("\n");

  return `
<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8">
  <style>
    ${generateCSS(config)}
  </style>
</head>
<body>
  <div class="cv-container">
    ${sectionsHTML || '<div class="empty-state">Chưa có sections nào. Drag từ sidebar để thêm.</div>'}
  </div>
</body>
</html>
  `.trim();
}

function generateCSS(config: TemplateConfig): string {
  const layoutGridColumns = config.layout.type === 'two-column' 
    ? '1fr 1fr' 
    : config.layout.type === 'three-column' 
    ? '1fr 1fr 1fr' 
    : '1fr';

  return `
    * {
      margin: 0;
      padding: 0;
      box-sizing: border-box;
    }
    
    body {
      font-family: '${config.typography.bodyFont}', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
      font-size: ${config.typography.bodySize};
      color: ${config.colors.text};
      background-color: ${config.colors.background};
      line-height: ${config.typography.lineHeight};
      letter-spacing: ${config.typography.letterSpacing};
    }
    
    .cv-container {
      max-width: 100%;
      margin: 0 auto;
      padding: ${config.spacing.padding};
      display: ${config.layout.type === 'single-column' ? 'flex' : 'grid'};
      flex-direction: ${config.layout.type === 'single-column' ? 'column' : 'row'};
      grid-template-columns: ${layoutGridColumns};
      gap: ${config.spacing.sectionGap};
      overflow: hidden;
    }
    
    .cv-section {
      margin-bottom: ${config.layout.type === 'single-column' ? config.spacing.sectionGap : '0'};
      break-inside: avoid;
      page-break-inside: avoid;
      width: 100%;
      overflow: hidden;
    }
    
    .section-title {
      font-family: '${config.typography.headingFont}', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
      font-size: ${config.typography.headingSize};
      color: ${config.colors.primary};
      margin-bottom: 16px;
      padding-bottom: 8px;
      border-bottom: 2px solid ${config.colors.primary};
      font-weight: 700;
    }
    
    /* Header Section */
    .header-section {
      padding-bottom: ${config.spacing.sectionGap};
      border-bottom: 2px solid ${config.colors.border};
      margin-bottom: ${config.spacing.sectionGap};
      ${config.layout.type !== 'single-column' ? 'grid-column: 1 / -1;' : ''}
    }
    
    .cv-name {
      font-family: '${config.typography.headingFont}', sans-serif;
      font-size: calc(${config.typography.headingSize} * 1.5);
      color: ${config.colors.primary};
      margin-bottom: 8px;
      font-weight: 800;
    }
    
    .cv-title {
      font-size: calc(${config.typography.bodySize} * 1.2);
      color: ${config.colors.secondary};
      margin-bottom: 12px;
      font-weight: 600;
    }
    
    .cv-contact {
      display: flex;
      justify-content: center;
      gap: 16px;
      flex-wrap: wrap;
      font-size: calc(${config.typography.bodySize} * 0.9);
      color: ${config.colors.textLight};
    }
    
    .contact-item {
      display: flex;
      align-items: center;
      gap: 4px;
    }
    
    /* Summary Section */
    .summary-content {
      color: ${config.colors.text};
      line-height: 1.8;
      text-align: justify;
    }
    
    /* Experience/Education Section */
    .item {
      margin-bottom: 20px;
      padding-left: 20px;
      border-left: 3px solid ${config.colors.accent};
    }
    
    .item-title {
      font-family: '${config.typography.headingFont}', sans-serif;
      font-size: calc(${config.typography.bodySize} * 1.2);
      color: ${config.colors.secondary};
      font-weight: 700;
      margin-bottom: 4px;
    }
    
    .item-company {
      color: ${config.colors.primary};
      font-weight: 600;
      margin-bottom: 4px;
    }
    
    .item-meta {
      display: flex;
      justify-content: space-between;
      color: ${config.colors.textLight};
      font-size: calc(${config.typography.bodySize} * 0.9);
      margin-bottom: 8px;
    }
    
    .item-description {
      list-style-position: inside;
      padding-left: 0;
      color: ${config.colors.text};
    }
    
    .item-description li {
      margin-bottom: 4px;
    }
    
    /* Skills Section */
    .skills-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(150px, 1fr));
      gap: 12px;
    }
    
    .skill-item {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 8px 12px;
      background-color: ${config.colors.background};
      border: 1px solid ${config.colors.border};
      border-radius: 6px;
    }
    
    .skill-name {
      font-weight: 600;
      color: ${config.colors.text};
    }
    
    .skill-level {
      color: ${config.colors.textLight};
      font-size: calc(${config.typography.bodySize} * 0.85);
    }
    
    .skill-tags {
      display: flex;
      flex-wrap: wrap;
      gap: 8px;
    }
    
    .skill-tag {
      padding: 4px 12px;
      background-color: ${config.colors.primary};
      color: white;
      border-radius: 12px;
      font-size: calc(${config.typography.bodySize} * 0.85);
      font-weight: 500;
    }
    
    .empty-state {
      text-align: center;
      padding: 60px 20px;
      color: ${config.colors.textLight};
      font-style: italic;
    }
  `;
}

function generateSectionHTML(section: TemplateSection): string {
  const sampleData = section.config.sampleData || {};
  
  switch (section.type) {
    case "header":
      return `
<header class="header-section cv-section" style="text-align: ${section.config.alignment || 'center'}">
  <h1 class="cv-name">${sampleData.name || 'Quách Hữu Vinh'}</h1>
  <div class="cv-title">${sampleData.title || 'Senior Full-Stack Developer'}</div>
  <div class="cv-contact">
    <span class="contact-item">📧 ${sampleData.email || 'vhuu3208@gmail.com'}</span>
    <span class="contact-item">📱 ${sampleData.phone || '0123 456 789'}</span>
    <span class="contact-item">📍 ${sampleData.location || 'Hà Nội, Việt Nam'}</span>
  </div>
</header>`;

    case "summary":
      return `
<section class="cv-section">
  <h2 class="section-title">Mục Tiêu Nghề Nghiệp</h2>
  <div class="summary-content">
    ${sampleData.summary || 'Mục tiêu nghề nghiệp của bạn, bao gồm mục tiêu ngắn hạn và dài hạn. Tóm tắt kinh nghiệm, kỹ năng chuyên môn và định hướng phát triển sự nghiệp.'}
  </div>
</section>`;

    case "experience":
      return `
<section class="cv-section">
  <h2 class="section-title">Kinh Nghiệm Làm Việc</h2>
  <div class="item">
    <div class="item-title">Senior Software Engineer</div>
    <div class="item-company">ABC Technology Solutions</div>
    <div class="item-meta">
      <span>01/2022 - Hiện tại</span>
      <span>Hà Nội, Việt Nam</span>
    </div>
    <ul class="item-description">
      <li>Phát triển và duy trì ứng dụng web quy mô lớn với React và Node.js</li>
      <li>Tối ưu hiệu suất ứng dụng, giảm 40% thời gian load trang</li>
      <li>Mentoring 3 junior developers</li>
    </ul>
  </div>
  <div class="item">
    <div class="item-title">Full-Stack Developer</div>
    <div class="item-company">XYZ Software Company</div>
    <div class="item-meta">
      <span>06/2020 - 12/2021</span>
      <span>Hà Nội, Việt Nam</span>
    </div>
    <ul class="item-description">
      <li>Xây dựng RESTful APIs với Spring Boot</li>
      <li>Phát triển frontend với Angular và TypeScript</li>
    </ul>
  </div>
</section>`;

    case "education":
      return `
<section class="cv-section">
  <h2 class="section-title">Học Vấn</h2>
  <div class="item">
    <div class="item-title">Cử nhân Công nghệ Thông tin</div>
    <div class="item-company">Đại học Bách Khoa Hà Nội</div>
    <div class="item-meta">
      <span>2016 - 2020</span>
      <span>Hà Nội, Việt Nam</span>
    </div>
    <ul class="item-description">
      <li>GPA: 3.6/4.0</li>
      <li>Chuyên ngành: Kỹ thuật Phần mềm</li>
    </ul>
  </div>
</section>`;

    case "skills":
      return `
<section class="cv-section">
  <h2 class="section-title">Kỹ Năng</h2>
  <div class="skill-tags">
    <span class="skill-tag">JavaScript</span>
    <span class="skill-tag">TypeScript</span>
    <span class="skill-tag">React</span>
    <span class="skill-tag">Node.js</span>
    <span class="skill-tag">Next.js</span>
    <span class="skill-tag">Java</span>
    <span class="skill-tag">Spring Boot</span>
    <span class="skill-tag">PostgreSQL</span>
    <span class="skill-tag">MongoDB</span>
    <span class="skill-tag">Docker</span>
    <span class="skill-tag">AWS</span>
    <span class="skill-tag">Git</span>
  </div>
</section>`;

    case "projects":
      return `
<section class="cv-section">
  <h2 class="section-title">Dự Án</h2>
  <div class="item">
    <div class="item-title">E-Commerce Platform</div>
    <div class="item-meta">
      <span>01/2023 - 06/2023</span>
    </div>
    <ul class="item-description">
      <li>Xây dựng nền tảng thương mại điện tử với Next.js và Stripe</li>
      <li>Xử lý 10,000+ giao dịch/tháng</li>
    </ul>
    <div class="skill-tags" style="margin-top: 8px;">
      <span class="skill-tag">Next.js</span>
      <span class="skill-tag">PostgreSQL</span>
      <span class="skill-tag">Stripe</span>
    </div>
  </div>
</section>`;

    case "awards":
      return `
<section class="cv-section">
  <h2 class="section-title">Giải Thưởng</h2>
  <div class="item">
    <div class="item-title">Best Developer Award 2023</div>
    <div class="item-company">ABC Technology Solutions</div>
    <div class="item-meta">
      <span>12/2023</span>
    </div>
  </div>
</section>`;

    case "languages":
      return `
<section class="cv-section">
  <h2 class="section-title">Ngôn Ngữ</h2>
  <div class="skills-grid">
    <div class="skill-item">
      <span class="skill-name">Tiếng Việt</span>
      <span class="skill-level">Native</span>
    </div>
    <div class="skill-item">
      <span class="skill-name">English</span>
      <span class="skill-level">Fluent</span>
    </div>
  </div>
</section>`;

    case "certifications":
      return `
<section class="cv-section">
  <h2 class="section-title">Chứng Chỉ</h2>
  <div class="item">
    <div class="item-title">AWS Certified Solutions Architect</div>
    <div class="item-company">Amazon Web Services</div>
    <div class="item-meta">
      <span>Issued: 01/2023</span>
      <span>ID: AWS-123456</span>
    </div>
  </div>
</section>`;

    default:
      return "";
  }
}
