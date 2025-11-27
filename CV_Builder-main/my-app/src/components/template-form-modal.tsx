"use client";

import { useState, useEffect } from "react";
import { Template, TEMPLATE_CATEGORIES, TEMPLATE_STYLES } from "@/types/template";
import apiClient from "@/lib/apiClient";
import { X, Upload, Loader2 } from "lucide-react";
import { toast } from "sonner";

interface TemplateFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
  template?: Template | null; // For edit mode
}

export default function TemplateFormModal({
  isOpen,
  onClose,
  onSuccess,
  template,
}: TemplateFormModalProps) {
  const isEditMode = !!template;
  
  const [formData, setFormData] = useState({
    name: "",
    description: "",
    category: "IT" as Template["category"],
    style: "modern" as Template["style"],
    thumbnailUrl: "",
    isPremium: false,
  });
  
  // Update form data when template changes (for edit mode)
  useEffect(() => {
    if (template) {
      setFormData({
        name: template.name,
        description: template.description,
        category: template.category,
        style: template.style,
        thumbnailUrl: template.thumbnailUrl,
        isPremium: template.isPremium,
      });
    } else {
      // Reset form for create mode
      setFormData({
        name: "",
        description: "",
        category: "IT",
        style: "modern",
        thumbnailUrl: "",
        isPremium: false,
      });
    }
  }, [template, isOpen]);
  
  const [uploading, setUploading] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.name.trim()) {
      toast.error("Vui lòng nhập tên template");
      return;
    }
    
    if (!formData.thumbnailUrl.trim()) {
      toast.error("Vui lòng upload thumbnail");
      return;
    }

    setSubmitting(true);

    try {
      const templateData = {
        ...formData,
        compiledFilePath: `/templates/${formData.name.toLowerCase().replace(/\s+/g, "-")}.html`,
        templateConfig: {
          layout: {
            type: "single-column" as const,
            sections: ["header", "summary", "experience", "education", "skills"],
          },
          colors: {
            primary: "#3498db",
            secondary: "#2c3e50",
            accent: "#e74c3c",
            text: "#333333",
            background: "#ffffff",
          },
          typography: {
            headingFont: "Roboto",
            bodyFont: "Open Sans",
            headingSize: "24px",
            bodySize: "14px",
          },
          spacing: {
            sectionGap: "20px",
          },
        },
      };

      if (isEditMode && template) {
        await apiClient.put(`/templates/${template.id}`, templateData);
        toast.success("Cập nhật template thành công!");
      } else {
        await apiClient.post("/templates", templateData);
        toast.success("Tạo template mới thành công!");
      }

      onSuccess();
      onClose();
    } catch (error) {
      console.error("Error saving template:", error);
      toast.error(isEditMode ? "Không thể cập nhật template" : "Không thể tạo template");
    } finally {
      setSubmitting(false);
    }
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Validate file type
    if (!file.type.startsWith("image/")) {
      toast.error("Vui lòng chọn file ảnh");
      return;
    }

    // Validate file size (max 5MB)
    if (file.size > 5 * 1024 * 1024) {
      toast.error("File ảnh quá lớn (tối đa 5MB)");
      return;
    }

    setUploading(true);

    try {
      // TODO: Implement actual file upload to backend
      // For now, just create a local URL
      const localUrl = URL.createObjectURL(file);
      
      setFormData((prev) => ({ ...prev, thumbnailUrl: localUrl }));
      toast.success("Upload ảnh thành công!");
    } catch (error) {
      console.error("Error uploading file:", error);
      toast.error("Không thể upload ảnh");
    } finally {
      setUploading(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="bg-white rounded-xl shadow-2xl max-w-2xl w-full mx-4 max-h-[90vh] overflow-hidden flex flex-col"
      >
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200">
          <h2 className="text-2xl font-semibold text-gray-900">
            {isEditMode ? "Chỉnh sửa Template" : "Tạo Template Mới"}
          </h2>
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <X className="w-5 h-5 text-gray-500" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="flex-1 overflow-auto p-6 space-y-6">
          {/* Template Name */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Tên Template <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              placeholder="VD: Modern Professional CV"
              required
            />
          </div>

          {/* Description */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Mô tả
            </label>
            <textarea
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              placeholder="Mô tả ngắn gọn về template..."
              rows={3}
            />
          </div>

          {/* Category & Style */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Danh mục
              </label>
              <select
                value={formData.category}
                onChange={(e) => setFormData({ ...formData, category: e.target.value as Template["category"] })}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                {TEMPLATE_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Phong cách
              </label>
              <select
                value={formData.style}
                onChange={(e) => setFormData({ ...formData, style: e.target.value as Template["style"] })}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                {TEMPLATE_STYLES.map((style) => (
                  <option key={style} value={style}>
                    {style.charAt(0).toUpperCase() + style.slice(1)}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Thumbnail Upload */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Thumbnail <span className="text-red-500">*</span>
            </label>
            
            {formData.thumbnailUrl ? (
              <div className="relative w-full h-48 bg-gray-100 rounded-lg overflow-hidden">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={formData.thumbnailUrl}
                  alt="Thumbnail preview"
                  className="w-full h-full object-cover"
                />
                <button
                  type="button"
                  onClick={() => setFormData({ ...formData, thumbnailUrl: "" })}
                  className="absolute top-2 right-2 p-2 bg-red-500 text-white rounded-lg hover:bg-red-600 transition-colors"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <label className="flex flex-col items-center justify-center w-full h-48 border-2 border-dashed border-gray-300 rounded-lg cursor-pointer hover:bg-gray-50 transition-colors">
                <div className="flex flex-col items-center justify-center pt-5 pb-6">
                  {uploading ? (
                    <Loader2 className="w-10 h-10 text-blue-500 animate-spin mb-3" />
                  ) : (
                    <Upload className="w-10 h-10 text-gray-400 mb-3" />
                  )}
                  <p className="mb-2 text-sm text-gray-500">
                    <span className="font-semibold">Click để upload</span> hoặc kéo thả
                  </p>
                  <p className="text-xs text-gray-500">PNG, JPG, GIF (MAX. 5MB)</p>
                </div>
                <input
                  type="file"
                  className="hidden"
                  accept="image/*"
                  onChange={handleFileUpload}
                  disabled={uploading}
                />
              </label>
            )}
          </div>

          {/* Premium Checkbox */}
          <div>
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={formData.isPremium}
                onChange={(e) => setFormData({ ...formData, isPremium: e.target.checked })}
                className="w-4 h-4 text-blue-600 rounded focus:ring-blue-500"
              />
              <span className="text-sm font-medium text-gray-700">Template Premium</span>
            </label>
          </div>
        </form>

        {/* Footer */}
        <div className="p-6 border-t border-gray-200 flex justify-end gap-3">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors font-medium"
            disabled={submitting}
          >
            Hủy
          </button>
          <button
            onClick={handleSubmit}
            disabled={submitting || uploading}
            className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
          >
            {submitting && <Loader2 className="w-4 h-4 animate-spin" />}
            {isEditMode ? "Cập nhật" : "Tạo mới"}
          </button>
        </div>
      </div>
    </div>
  );
}
