"use client";

import { useState } from "react";
import { TemplateSection } from "@/types/template-builder";
import { X, Save } from "lucide-react";

interface SectionEditModalProps {
  isOpen: boolean;
  section: TemplateSection | null;
  onClose: () => void;
  onSave: (sectionId: string, config: Record<string, unknown>) => void;
}

export default function SectionEditModal({ 
  isOpen, 
  section, 
  onClose, 
  onSave 
}: SectionEditModalProps) {
  const [config, setConfig] = useState(section?.config || {});

  if (!isOpen || !section) return null;

  const handleSave = () => {
    onSave(section.id, config);
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg shadow-xl max-w-2xl w-full max-h-[90vh] overflow-hidden flex flex-col">
        {/* Header */}
        <div className="border-b border-gray-200 p-6 flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-bold text-gray-900">⚙️ Cấu Hình Section</h2>
            <p className="text-sm text-gray-600 mt-1">
              Chỉnh sửa nội dung và hiển thị của section
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-6 space-y-4">
          {section.type === "header" && (
            <>
              <div>
                <label className="block text-sm font-semibold text-gray-900 mb-2">
                  Căn Chỉnh
                </label>
                <select
                  value={config.alignment || "center"}
                  onChange={(e) => setConfig({ ...config, alignment: e.target.value as "left" | "center" | "right" })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg"
                >
                  <option value="left">Trái</option>
                  <option value="center">Giữa</option>
                  <option value="right">Phải</option>
                </select>
              </div>
              <div>
                <label className="flex items-center gap-3 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={config.showPhoto !== false}
                    onChange={(e) => setConfig({ ...config, showPhoto: e.target.checked })}
                    className="w-5 h-5 rounded border-gray-300"
                  />
                  <span className="text-sm font-semibold text-gray-900">Hiển thị ảnh đại diện</span>
                </label>
              </div>
            </>
          )}

          {section.type === "summary" && (
            <div>
              <label className="block text-sm font-semibold text-gray-900 mb-2">
                Số dòng tối đa
              </label>
              <input
                type="number"
                min="3"
                max="10"
                value={config.maxLines || 5}
                onChange={(e) => setConfig({ ...config, maxLines: parseInt(e.target.value) })}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg"
              />
            </div>
          )}

          {(section.type === "experience" || section.type === "education") && (
            <>
              <div>
                <label className="block text-sm font-semibold text-gray-900 mb-2">
                  Layout
                </label>
                <select
                  value={config.layout || "vertical"}
                  onChange={(e) => setConfig({ ...config, layout: e.target.value as "vertical" | "horizontal" | "grid" })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg"
                >
                  <option value="vertical">Dọc</option>
                  <option value="horizontal">Ngang</option>
                </select>
              </div>
              <div>
                <label className="flex items-center gap-3 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={config.showCompanyLogo || config.showLogo || false}
                    onChange={(e) => setConfig({ 
                      ...config, 
                      [section.type === "experience" ? "showCompanyLogo" : "showLogo"]: e.target.checked 
                    })}
                    className="w-5 h-5 rounded border-gray-300"
                  />
                  <span className="text-sm font-semibold text-gray-900">
                    Hiển thị logo {section.type === "experience" ? "công ty" : "trường"}
                  </span>
                </label>
              </div>
            </>
          )}

          {section.type === "skills" && (
            <>
              <div>
                <label className="block text-sm font-semibold text-gray-900 mb-2">
                  Layout
                </label>
                <select
                  value={config.layout || "grid"}
                  onChange={(e) => setConfig({ ...config, layout: e.target.value as "grid" | "list" | "tags" })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg"
                >
                  <option value="grid">Grid</option>
                  <option value="list">List</option>
                  <option value="tags">Tags</option>
                </select>
              </div>
              {config.layout === "grid" && (
                <div>
                  <label className="block text-sm font-semibold text-gray-900 mb-2">
                    Số cột: {config.columns || 3}
                  </label>
                  <input
                    type="range"
                    min="2"
                    max="4"
                    value={config.columns || 3}
                    onChange={(e) => setConfig({ ...config, columns: parseInt(e.target.value) })}
                    className="w-full"
                  />
                </div>
              )}
              <div>
                <label className="flex items-center gap-3 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={config.showLevel !== false}
                    onChange={(e) => setConfig({ ...config, showLevel: e.target.checked })}
                    className="w-5 h-5 rounded border-gray-300"
                  />
                  <span className="text-sm font-semibold text-gray-900">Hiển thị mức độ thành thạo</span>
                </label>
              </div>
            </>
          )}

          {section.type === "projects" && (
            <div>
              <label className="flex items-center gap-3 cursor-pointer">
                <input
                  type="checkbox"
                  checked={config.showThumbnail || false}
                  onChange={(e) => setConfig({ ...config, showThumbnail: e.target.checked })}
                  className="w-5 h-5 rounded border-gray-300"
                />
                <span className="text-sm font-semibold text-gray-900">Hiển thị ảnh thumbnail dự án</span>
              </label>
            </div>
          )}

          {/* Text content editor */}
          <div className="border-t border-gray-200 pt-4 mt-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-3">📝 Nội Dung Mẫu</h3>
            <p className="text-xs text-gray-600 mb-4">
              💡 Chỉnh sửa text mẫu hiển thị trong preview. User sẽ thay thế bằng nội dung thực tế khi tạo CV.
            </p>

            {/* Header sample data */}
            {section.type === "header" && (
              <div className="space-y-3">
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">Tên</label>
                  <input
                    type="text"
                    value={config.sampleData?.name || "Quách Hữu Vinh"}
                    onChange={(e) => setConfig({ 
                      ...config, 
                      sampleData: { ...config.sampleData, name: e.target.value } 
                    })}
                    className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg"
                    placeholder="Họ và tên"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">Vị trí</label>
                  <input
                    type="text"
                    value={config.sampleData?.title || "Senior Full-Stack Developer"}
                    onChange={(e) => setConfig({ 
                      ...config, 
                      sampleData: { ...config.sampleData, title: e.target.value } 
                    })}
                    className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg"
                    placeholder="Chức danh"
                  />
                </div>
                <div className="grid grid-cols-3 gap-2">
                  <div>
                    <label className="block text-xs font-semibold text-gray-700 mb-1">Email</label>
                    <input
                      type="text"
                      value={config.sampleData?.email || "email@example.com"}
                      onChange={(e) => setConfig({ 
                        ...config, 
                        sampleData: { ...config.sampleData, email: e.target.value } 
                      })}
                      className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg"
                      placeholder="Email"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-gray-700 mb-1">Phone</label>
                    <input
                      type="text"
                      value={config.sampleData?.phone || "0123 456 789"}
                      onChange={(e) => setConfig({ 
                        ...config, 
                        sampleData: { ...config.sampleData, phone: e.target.value } 
                      })}
                      className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg"
                      placeholder="Số điện thoại"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-gray-700 mb-1">Địa chỉ</label>
                    <input
                      type="text"
                      value={config.sampleData?.location || "Hà Nội, VN"}
                      onChange={(e) => setConfig({ 
                        ...config, 
                        sampleData: { ...config.sampleData, location: e.target.value } 
                      })}
                      className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg"
                      placeholder="Địa chỉ"
                    />
                  </div>
                </div>
              </div>
            )}

            {/* Summary sample data */}
            {section.type === "summary" && (
              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">Nội dung tóm tắt</label>
                <textarea
                  value={config.sampleData?.summary || "Mô tả ngắn gọn về bản thân, kinh nghiệm và mục tiêu nghề nghiệp..."}
                  onChange={(e) => setConfig({ 
                    ...config, 
                    sampleData: { ...config.sampleData, summary: e.target.value } 
                  })}
                  rows={4}
                  className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg"
                  placeholder="Nhập nội dung tóm tắt mẫu"
                />
              </div>
            )}

            {/* Other sections info */}
            {!["header", "summary"].includes(section.type) && (
              <div className="bg-gray-50 border border-gray-200 rounded-lg p-3">
                <p className="text-xs text-gray-600">
                  ℹ️ Section này sẽ sử dụng dữ liệu mặc định trong preview. 
                  Nội dung chi tiết sẽ do user điền khi tạo CV.
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Footer */}
        <div className="border-t border-gray-200 p-6 flex items-center justify-end gap-3">
          <button
            type="button"
            onClick={onClose}
            className="px-6 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
          >
            Hủy
          </button>
          <button
            onClick={handleSave}
            className="flex items-center gap-2 px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
          >
            <Save className="w-4 h-4" />
            Lưu Thay Đổi
          </button>
        </div>
      </div>
    </div>
  );
}
