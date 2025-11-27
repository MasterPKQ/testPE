"use client";

import { useState } from "react";
import { TemplateSection, TemplateConfig } from "@/types/template-builder";
import apiClient from "@/lib/apiClient";
import { X, Upload, Loader2 } from "lucide-react";
import { toast } from "sonner";

interface SaveTemplateModalProps {
  isOpen: boolean;
  onClose: () => void;
  sections: TemplateSection[];
  config: TemplateConfig;
  onSuccess: () => void;
  templateId?: number | null;
  templateName?: string;
  templateDescription?: string;
  templateCategory?: string;
  templateStyle?: string;
  templateIsPremium?: boolean;
}

export default function SaveTemplateModal({ 
  isOpen, 
  onClose, 
  sections, 
  config, 
  onSuccess,
  templateId,
  templateName = "",
  templateDescription = "",
  templateCategory = "IT",
  templateStyle = "modern",
  templateIsPremium = false
}: SaveTemplateModalProps) {
  const [saving, setSaving] = useState(false);
  const [formData, setFormData] = useState({
    name: templateName,
    description: templateDescription,
    category: templateCategory,
    style: templateStyle,
    isPremium: templateIsPremium
  });

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (sections.length === 0) {
      toast.error("Vui lòng thêm ít nhất 1 section");
      return;
    }

    setSaving(true);

    try {
      // Map sections to backend format
      const sectionsDefinition = sections
        .filter(s => s.visible)
        .sort((a, b) => a.order - b.order)
        .map(section => ({
          id: section.type,
          label: getSectionLabel(section.type),
          position: section.order < sections.length / 2 ? "left" : "right",
          order: section.order,
          content: section.config?.sampleData || {}
        }));

      // Prepare payload matching backend Template entity
      const payload = {
        name: formData.name,
        description: formData.description,
        category: formData.category,
        style: formData.style,
        thumbnailUrl: "https://via.placeholder.com/400x600/3B82F6/FFFFFF?text=" + encodeURIComponent(formData.name),
        isPremium: formData.isPremium,
        templateConfig: {
          layout: {
            type: config.layout.type,
            leftWidth: config.layout.type === "two-column" ? "30%" : undefined,
            rightWidth: config.layout.type === "two-column" ? "70%" : undefined,
            gutter: config.spacing.sectionGap
          },
          colors: config.colors,
          fonts: {
            title: config.typography.headingFont,
            body: config.typography.bodyFont,
            size: {
              title: config.typography.headingSize,
              subtitle: "20px",
              normal: config.typography.bodySize,
              small: "12px"
            }
          },
          sections: sectionsDefinition,
          components: {
            header: {
              alignment: "center",
              showPhoto: true,
              photoShape: "round",
              photoSize: "120px"
            },
            sectionTitle: {
              uppercase: true,
              color: config.colors.primary,
              lineBelow: true
            },
            skillBar: {
              height: "6px",
              background: "#EAECEE",
              fillColor: config.colors.primary
            }
          },
          metadata: {
            version: "1.0",
            lastUpdated: new Date().toISOString(),
            author: "System",
            type: `${formData.style}-${formData.category.toLowerCase()}`
          }
        },
        compiledFilePath: `/templates/${formData.name.toLowerCase().replace(/\s+/g, "-")}.html`
      };

      console.log("📤 Saving template:", payload);

      // Call API to save or update template
      if (templateId) {
        // Update existing template
        await apiClient.put(`/templates/${templateId}`, payload);
        toast.success("Cập nhật template thành công!");
      } else {
        // Create new template
        await apiClient.post("/templates", payload);
        toast.success("Template đã được lưu thành công!");
      }
      onSuccess();
    } catch (error) {
      console.error("Error saving template:", error);
      toast.error("Có lỗi khi lưu template");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg shadow-xl max-w-2xl w-full max-h-[90vh] overflow-hidden flex flex-col">
        {/* Header */}
        <div className="border-b border-gray-200 p-6 flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-bold text-gray-900">💾 Lưu Template</h2>
            <p className="text-sm text-gray-600 mt-1">
              Điền thông tin template và lưu
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-6 space-y-4">
          {/* Template Name */}
          <div>
            <label className="block text-sm font-semibold text-gray-900 mb-2">
              Tên Template <span className="text-red-600">*</span>
            </label>
            <input
              type="text"
              required
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              placeholder="VD: Professional Modern CV"
            />
          </div>

          {/* Description */}
          <div>
            <label className="block text-sm font-semibold text-gray-900 mb-2">
              Mô Tả <span className="text-red-600">*</span>
            </label>
            <textarea
              required
              rows={3}
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              placeholder="Mô tả ngắn gọn về template này..."
            />
          </div>

          {/* Category & Style */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-semibold text-gray-900 mb-2">
                Category
              </label>
              <select
                value={formData.category}
                onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                <option value="IT">IT</option>
                <option value="Business">Business</option>
                <option value="Creative">Creative</option>
                <option value="Education">Education</option>
                <option value="Healthcare">Healthcare</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-900 mb-2">
                Style
              </label>
              <select
                value={formData.style}
                onChange={(e) => setFormData({ ...formData, style: e.target.value })}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                <option value="modern">Modern</option>
                <option value="classic">Classic</option>
                <option value="minimal">Minimal</option>
                <option value="creative">Creative</option>
              </select>
            </div>
          </div>

          {/* Premium */}
          <div>
            <label className="flex items-center gap-3 cursor-pointer">
              <input
                type="checkbox"
                checked={formData.isPremium}
                onChange={(e) => setFormData({ ...formData, isPremium: e.target.checked })}
                className="w-5 h-5 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
              />
              <div>
                <span className="text-sm font-semibold text-gray-900">Premium Template</span>
                <p className="text-xs text-gray-600 mt-1">
                  Đánh dấu đây là template cao cấp (yêu cầu thanh toán)
                </p>
              </div>
            </label>
          </div>

          {/* Template Info */}
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
            <h3 className="text-sm font-semibold text-blue-900 mb-2">
              ℹ️ Thông Tin Template
            </h3>
            <div className="text-sm text-blue-800 space-y-1">
              <div className="flex justify-between">
                <span>Số sections:</span>
                <span className="font-semibold">{sections.length}</span>
              </div>
              <div className="flex justify-between">
                <span>Layout:</span>
                <span className="font-semibold capitalize">{config.layout.type}</span>
              </div>
              <div className="flex justify-between">
                <span>Font chính:</span>
                <span className="font-semibold">{config.typography.bodyFont}</span>
              </div>
            </div>
          </div>
        </form>

        {/* Footer */}
        <div className="border-t border-gray-200 p-6 flex items-center justify-end gap-3">
          <button
            type="button"
            onClick={onClose}
            disabled={saving}
            className="px-6 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors disabled:opacity-50"
          >
            Hủy
          </button>
          <button
            onClick={handleSubmit}
            disabled={saving}
            className="flex items-center gap-2 px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50"
          >
            {saving ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                Đang lưu...
              </>
            ) : (
              <>
                <Upload className="w-4 h-4" />
                Lưu Template
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}

// Helper function to get section labels
function getSectionLabel(type: string): string {
  const labels: Record<string, string> = {
    header: "Profile",
    summary: "Summary",
    experience: "Experience",
    education: "Education",
    skills: "Skills",
    projects: "Projects",
    awards: "Awards",
    languages: "Languages",
    certifications: "Certifications"
  };
  return labels[type] || type.charAt(0).toUpperCase() + type.slice(1);
}
