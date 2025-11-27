"use client";

import { useState, useEffect } from "react";
import { Template } from "@/types/template";
import apiClient from "@/lib/apiClient";
import AdminTemplateCard from "@/components/admin-template-card";
import TemplateFilters from "@/components/template-filters";
import TemplatePreviewModal from "@/components/template-preview-modal";
import TemplateStats from "@/components/template-stats";
import MockDataIndicator from "@/components/mock-data-indicator";
import { Plus, Search, Loader2 } from "lucide-react";
import { toast } from "sonner";

export default function TemplateManagementPage() {
  const [templates, setTemplates] = useState<Template[]>([]);
  const [filteredTemplates, setFilteredTemplates] = useState<Template[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  
  // Filter states
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [selectedStyle, setSelectedStyle] = useState<string | null>(null);
  const [showPremium, setShowPremium] = useState<boolean | null>(null);
  
  // Preview modal states
  const [previewModalOpen, setPreviewModalOpen] = useState(false);
  const [selectedTemplate, setSelectedTemplate] = useState<Template | null>(null);
  const [previewHtml, setPreviewHtml] = useState<string>("");
  const [loadingPreview, setLoadingPreview] = useState(false);

  // Fetch templates on mount
  useEffect(() => {
    loadTemplates();
  }, []);

  // Apply filters when templates or filter criteria change
  useEffect(() => {
    let filtered = [...templates];

    // Search filter
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(
        (t) =>
          t.name.toLowerCase().includes(query) ||
          t.description.toLowerCase().includes(query) ||
          t.category.toLowerCase().includes(query)
      );
    }

    // Category filter
    if (selectedCategory) {
      filtered = filtered.filter((t) => t.category === selectedCategory);
    }

    // Style filter
    if (selectedStyle) {
      filtered = filtered.filter((t) => t.style === selectedStyle);
    }

    // Premium filter
    if (showPremium !== null) {
      filtered = filtered.filter((t) => t.isPremium === showPremium);
    }

    setFilteredTemplates(filtered);
  }, [templates, searchQuery, selectedCategory, selectedStyle, showPremium]);

  const loadTemplates = async () => {
    try {
      setLoading(true);
      const response = await apiClient.get("/templates");
      
      // Handle both array and single object responses
      let data: Template[];
      const responseData = response as { result?: Template | Template[] } | Template | Template[];
      
      if (responseData && typeof responseData === 'object' && 'result' in responseData && responseData.result) {
        // Response has result property
        data = Array.isArray(responseData.result) ? responseData.result : [responseData.result];
      } else if (Array.isArray(responseData)) {
        data = responseData;
      } else {
        data = [responseData as Template];
      }
      
      setTemplates(data);
    } catch (error) {
      console.error("Error loading templates:", error);
      toast.error("Không thể tải danh sách template");
    } finally {
      setLoading(false);
    }
  };

  const handlePreviewTemplate = async (template: Template) => {
    setSelectedTemplate(template);
    setPreviewModalOpen(true);
    setLoadingPreview(false);

    // Generate preview HTML from template config
    const html = generatePreviewHTML(template);
    setPreviewHtml(html);
  };

  const handleSelectTemplate = (template: Template) => {
    // Navigate to builder to edit
    window.location.href = `/admin/template/builder?edit=${template.id}`;
  };

  const handleDeleteTemplate = async (template: Template) => {
    if (!confirm(`Bạn có chắc muốn xóa template "${template.name}"?`)) {
      return;
    }

    try {
      await apiClient.delete(`/templates/${template.id}`);
      toast.success("Xóa template thành công!");
      loadTemplates();
    } catch (error) {
      console.error("Error deleting template:", error);
      toast.error("Không thể xóa template");
    }
  };

  const handleClearFilters = () => {
    setSelectedCategory(null);
    setSelectedStyle(null);
    setShowPremium(null);
    setSearchQuery("");
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      <div className="flex">
        {/* Sidebar Filters */}
        <TemplateFilters
          selectedCategory={selectedCategory}
          selectedStyle={selectedStyle}
          showPremium={showPremium}
          onCategoryChange={setSelectedCategory}
          onStyleChange={setSelectedStyle}
          onPremiumChange={setShowPremium}
          onClearFilters={handleClearFilters}
        />

        {/* Main Content */}
        <div className="flex-1">
          {/* Header with Search */}
          <div className="bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 p-6">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h1 className="text-3xl font-bold text-gray-900 dark:text-white">CV Templates</h1>
                <p className="text-gray-600 dark:text-gray-300 mt-1">
                  Chọn template phù hợp để tạo CV chuyên nghiệp
                </p>
              </div>
              <a
                href="/admin/template/builder"
                className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium"
              >
                <Plus className="w-4 h-4" />
                Tạo Template Mới
              </a>
            </div>

            {/* Search Bar */}
            <div className="relative max-w-xl">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400 dark:text-gray-500" />
              <input
                type="text"
                placeholder="Tìm kiếm template..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white dark:bg-gray-700 text-gray-900 dark:text-white placeholder:text-gray-400 dark:placeholder:text-gray-500"
              />
            </div>

            {/* Results Count */}
            <div className="mt-4 text-sm text-gray-600 dark:text-gray-400">
              Hiển thị {filteredTemplates.length} trong tổng số {templates.length} template
            </div>
          </div>

          {/* Template Grid */}
          <div className="p-6">
            {/* Statistics Cards */}
            {!loading && templates.length > 0 && (
              <TemplateStats templates={templates} />
            )}

            {loading ? (
              <div className="flex items-center justify-center h-64">
                <Loader2 className="w-8 h-8 text-blue-600 animate-spin" />
              </div>
            ) : filteredTemplates.length === 0 ? (
              <div className="text-center py-16">
                <div className="text-6xl mb-4">📄</div>
                <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">
                  Không tìm thấy template
                </h3>
                <p className="text-gray-600 dark:text-gray-400 mb-4">
                  Thử thay đổi bộ lọc hoặc từ khóa tìm kiếm
                </p>
                <button
                  onClick={handleClearFilters}
                  className="px-4 py-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                >
                  Xóa bộ lọc
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredTemplates.map((template) => (
                  <AdminTemplateCard
                    key={template.id}
                    template={template}
                    onPreview={handlePreviewTemplate}
                    onEdit={handleSelectTemplate}
                    onDelete={handleDeleteTemplate}
                  />
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Preview Modal */}
      {selectedTemplate && (
        <TemplatePreviewModal
          template={selectedTemplate}
          previewHtml={loadingPreview ? undefined : previewHtml}
          isOpen={previewModalOpen}
          onClose={() => {
            setPreviewModalOpen(false);
            setSelectedTemplate(null);
            setPreviewHtml("");
          }}
          onSelect={handleSelectTemplate}
        />
      )}

      {/* Mock Data Indicator */}
      <MockDataIndicator />
    </div>
  );
}

// Generate preview HTML from template configuration
function generatePreviewHTML(template: Template): string {
  const config = template.templateConfig;
  
  if (!config) {
    return `
      <!DOCTYPE html>
      <html>
        <head>
          <meta charset="UTF-8">
          <style>
            body { font-family: Arial, sans-serif; padding: 40px; text-align: center; }
          </style>
        </head>
        <body>
          <h1>${template.name}</h1>
          <p>${template.description}</p>
          <p style="color: #666;">Template preview không có sẵn</p>
        </body>
      </html>
    `;
  }

  const tc = config as unknown as Record<string, unknown>;
  const colors = (tc.colors as Record<string, unknown>) || {};
  const fonts = (tc.fonts as Record<string, unknown>) || {};
  const fontsSize = (fonts.size as Record<string, string>) || {};
  const layout = (tc.layout as Record<string, unknown>) || {};
  const sections = (tc.sections as Array<Record<string, unknown>>) || [];

  // Generate sections HTML
  const sectionsHTML = sections.map((section) => {
    const content = (section.content as Record<string, unknown>) || {};
    
    switch (section.id) {
      case 'profile':
        return `
          <div class="section header-section">
            <h1 class="name">${content.fullName || 'Họ và Tên'}</h1>
            <p class="title">${content.jobTitle || 'Vị trí ứng tuyển'}</p>
            <p class="summary">${content.summary || 'Tóm tắt chuyên môn'}</p>
          </div>
        `;
      
      case 'contact':
        return `
          <div class="section contact-section">
            <h2>Thông tin liên hệ</h2>
            <p>📧 ${content.email || 'email@example.com'}</p>
            <p>📱 ${content.phone || '0123 456 789'}</p>
            <p>📍 ${content.address || 'Địa chỉ'}</p>
            ${content.website ? `<p>🌐 ${content.website}</p>` : ''}
            ${content.linkedin ? `<p>💼 ${content.linkedin}</p>` : ''}
          </div>
        `;
      
      case 'skills':
        const skills = Array.isArray(content) ? content : [];
        return `
          <div class="section skills-section">
            <h2>Kỹ năng</h2>
            <div class="skills-grid">
              ${skills.map((skill: Record<string, unknown>) => `
                <div class="skill-item">
                  <div class="skill-name">${skill.name || 'Skill'}</div>
                  ${skill.level ? `
                    <div class="skill-bar">
                      <div class="skill-fill" style="width: ${skill.level}%"></div>
                    </div>
                  ` : ''}
                </div>
              `).join('')}
            </div>
          </div>
        `;
      
      case 'experience':
        const experiences = Array.isArray(content) ? content : [];
        return `
          <div class="section experience-section">
            <h2>Kinh nghiệm làm việc</h2>
            ${experiences.map((exp: Record<string, unknown>) => `
              <div class="experience-item">
                <h3>${exp.role || 'Vị trí'} - ${exp.company || 'Công ty'}</h3>
                <p class="period">${exp.period || 'Thời gian'}</p>
                ${exp.details && Array.isArray(exp.details) ? `
                  <ul>
                    ${exp.details.map((detail: string) => `<li>${detail}</li>`).join('')}
                  </ul>
                ` : ''}
              </div>
            `).join('')}
          </div>
        `;
      
      case 'education':
        const educations = Array.isArray(content) ? content : [];
        return `
          <div class="section education-section">
            <h2>Học vấn</h2>
            ${educations.map((edu: Record<string, unknown>) => `
              <div class="education-item">
                <h3>${edu.degree || 'Bằng cấp'}</h3>
                <p>${edu.school || 'Trường'}</p>
                <p class="period">${edu.period || 'Thời gian'}</p>
              </div>
            `).join('')}
          </div>
        `;
      
      default:
        return `
          <div class="section">
            <h2>${section.label || section.id}</h2>
            <p>Nội dung section ${section.label}</p>
          </div>
        `;
    }
  }).join('');

  return `
    <!DOCTYPE html>
    <html>
      <head>
        <meta charset="UTF-8">
        <title>${template.name}</title>
        <style>
          * {
            margin: 0;
            padding: 0;
            box-sizing: border-box;
          }
          
          body {
            font-family: ${fonts.body || 'Inter'}, sans-serif;
            font-size: ${fontsSize.normal || '14px'};
            color: ${colors.text || '#333'};
            background: ${colors.background || '#fff'};
            padding: 40px;
            line-height: 1.6;
          }
          
          .cv-container {
            max-width: 800px;
            margin: 0 auto;
            background: white;
            padding: 40px;
            ${layout.type === 'two-column' ? 'display: grid; grid-template-columns: 30% 70%; gap: 24px;' : ''}
          }
          
          .section {
            margin-bottom: 24px;
            padding-bottom: 16px;
            border-bottom: 1px solid ${colors.border || '#e5e7eb'};
          }
          
          .section:last-child {
            border-bottom: none;
          }
          
          h1, h2, h3 {
            font-family: ${fonts.title || 'Inter'}, sans-serif;
            color: ${colors.primary || '#2563eb'};
          }
          
          h1 {
            font-size: ${fontsSize.title || '28px'};
            margin-bottom: 8px;
          }
          
          h2 {
            font-size: ${fontsSize.subtitle || '20px'};
            margin-bottom: 12px;
            text-transform: uppercase;
            border-bottom: 2px solid ${colors.primary || '#2563eb'};
            padding-bottom: 8px;
          }
          
          h3 {
            font-size: 16px;
            margin-bottom: 4px;
          }
          
          .header-section {
            text-align: center;
            border-bottom: 3px solid ${colors.primary || '#2563eb'};
            margin-bottom: 32px;
            padding-bottom: 24px;
          }
          
          .name {
            font-size: ${fontsSize.title || '28px'};
            font-weight: bold;
            margin-bottom: 8px;
          }
          
          .title {
            font-size: ${fontsSize.subtitle || '20px'};
            color: ${colors.secondary || '#1e40af'};
            margin-bottom: 12px;
          }
          
          .summary {
            color: ${colors.text || '#333'};
            font-size: ${fontsSize.normal || '14px'};
            max-width: 600px;
            margin: 0 auto;
          }
          
          .contact-section p {
            margin-bottom: 8px;
          }
          
          .skills-grid {
            display: grid;
            grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
            gap: 12px;
          }
          
          .skill-item {
            margin-bottom: 8px;
          }
          
          .skill-name {
            font-weight: 500;
            margin-bottom: 4px;
          }
          
          .skill-bar {
            height: 6px;
            background: #EAECEE;
            border-radius: 3px;
            overflow: hidden;
          }
          
          .skill-fill {
            height: 100%;
            background: ${colors.primary || '#2563eb'};
            transition: width 0.3s ease;
          }
          
          .experience-item,
          .education-item {
            margin-bottom: 20px;
          }
          
          .period {
            color: ${colors.textLight || '#6b7280'};
            font-size: ${fontsSize.small || '12px'};
            margin-bottom: 8px;
          }
          
          ul {
            margin-left: 20px;
            margin-top: 8px;
          }
          
          li {
            margin-bottom: 4px;
          }
        </style>
      </head>
      <body>
        <div class="cv-container">
          ${sectionsHTML}
        </div>
      </body>
    </html>
  `;
}
