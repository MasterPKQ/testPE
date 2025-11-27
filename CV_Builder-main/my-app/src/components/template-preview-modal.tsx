"use client";

import { Template } from "@/types/template";
import { X, Crown, FileText } from "lucide-react";
import { useEffect, useRef } from "react";

interface TemplatePreviewModalProps {
  template: Template;
  previewHtml?: string;
  isOpen: boolean;
  onClose: () => void;
  onSelect: (template: Template) => void;
}

export default function TemplatePreviewModal({
  template,
  previewHtml,
  isOpen,
  onClose,
  onSelect,
}: TemplatePreviewModalProps) {
  const modalRef = useRef<HTMLDivElement>(null);

  // Close on ESC key
  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };

    if (isOpen) {
      document.addEventListener("keydown", handleEscape);
      document.body.style.overflow = "hidden";
    }

    return () => {
      document.removeEventListener("keydown", handleEscape);
      document.body.style.overflow = "unset";
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        ref={modalRef}
        onClick={(e) => e.stopPropagation()}
        className="bg-white rounded-xl shadow-2xl max-w-6xl w-full mx-4 max-h-[90vh] overflow-hidden flex flex-col"
      >
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200">
          <div className="flex items-center gap-3">
            <FileText className="w-6 h-6 text-blue-600" />
            <div>
              <h2 className="text-xl font-semibold text-gray-900 flex items-center gap-2">
                {template.name}
                {template.isPremium && (
                  <span className="inline-flex items-center gap-1 text-xs bg-yellow-500 text-white px-2 py-0.5 rounded-full">
                    <Crown className="w-3 h-3" />
                    Premium
                  </span>
                )}
              </h2>
              <p className="text-sm text-gray-600 mt-1">{template.description}</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <X className="w-5 h-5 text-gray-500" />
          </button>
        </div>

        {/* Content - Preview Area */}
        <div className="flex-1 overflow-auto bg-gray-50 p-6">
          {previewHtml ? (
            <div className="bg-white rounded-lg shadow-lg max-w-4xl mx-auto">
              <iframe
                srcDoc={previewHtml}
                className="w-full h-[600px] border-0 rounded-lg"
                sandbox="allow-same-origin"
                title={`Preview of ${template.name}`}
              />
            </div>
          ) : (
            <div className="flex items-center justify-center h-[600px] bg-white rounded-lg shadow-lg max-w-4xl mx-auto">
              <div className="text-center">
                <FileText className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                <p className="text-gray-500">Đang tải xem trước...</p>
              </div>
            </div>
          )}
        </div>

        {/* Footer - Template Info & Actions */}
        <div className="p-6 border-t border-gray-200 bg-white">
          <div className="flex items-center justify-between">
            <div className="flex gap-2">
              <span className="text-sm bg-blue-100 text-blue-700 px-3 py-1 rounded font-medium">
                {template.category}
              </span>
              <span className="text-sm bg-purple-100 text-purple-700 px-3 py-1 rounded font-medium capitalize">
                {template.style}
              </span>
            </div>

            <div className="flex gap-3">
              <button
                onClick={onClose}
                className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors font-medium"
              >
                Đóng
              </button>
              <button
                onClick={() => {
                  onSelect(template);
                  onClose();
                }}
                className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium"
              >
                Sử dụng Template Này
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
