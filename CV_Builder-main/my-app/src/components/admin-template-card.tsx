"use client";

import { Card, CardContent, CardFooter } from "@/components/ui/card";
import { Template } from "@/types/template";
import Image from "next/image";
import { Crown, Eye, Pencil, Trash2 } from "lucide-react";

interface AdminTemplateCardProps {
  template: Template;
  onPreview?: (template: Template) => void;
  onEdit?: (template: Template) => void;
  onDelete?: (template: Template) => void;
}

export function AdminTemplateCard({ 
  template, 
  onPreview,
  onEdit,
  onDelete
}: AdminTemplateCardProps) {
  const isNew = (() => {
    if (!template.createdAt) return false;
    const ts = typeof template.createdAt === "number" 
      ? template.createdAt 
      : Date.parse(String(template.createdAt));
    return Date.now() - ts < 1000 * 60 * 60 * 24 * 14;
  })();

  return (
    <div className="block group">
      <Card className="overflow-hidden border hover:border-blue-500 hover:shadow-xl transition-all duration-300">
        {/* Thumbnail Section */}
        <div className="relative w-full h-64 bg-gray-100">
          {template.thumbnailUrl ? (
            <Image
              src={template.thumbnailUrl}
              alt={template.name}
              fill
              className="object-cover group-hover:scale-105 transition-transform duration-300"
              sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-blue-50 to-purple-50">
              <span className="text-4xl">📄</span>
            </div>
          )}

          {/* Premium Badge */}
          {template.isPremium && (
            <div className="absolute top-3 right-3">
              <div className="bg-yellow-500 text-white text-xs font-semibold px-2 py-1 rounded-full shadow-md flex items-center gap-1">
                <Crown className="w-3 h-3" />
                Premium
              </div>
            </div>
          )}

          {/* New Badge */}
          {isNew && (
            <div className="absolute top-3 left-3">
              <div className="bg-emerald-500 text-white text-xs font-semibold px-2 py-1 rounded-full shadow-md flex items-center gap-1">
                <span className="w-1.5 h-1.5 bg-white rounded-full"></span>
                Mới
              </div>
            </div>
          )}

          {/* Hover Overlay with Admin Action Buttons */}
          <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center gap-2">
            {onPreview && (
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  onPreview(template);
                }}
                className="p-3 bg-white text-gray-900 rounded-lg hover:bg-gray-100 transition-colors flex items-center justify-center"
                title="Xem trước"
              >
                <Eye className="w-5 h-5" />
              </button>
            )}
            {onEdit && (
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  onEdit(template);
                }}
                className="p-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors flex items-center justify-center"
                title="Chỉnh sửa"
              >
                <Pencil className="w-5 h-5" />
              </button>
            )}
            {onDelete && (
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  onDelete(template);
                }}
                className="p-3 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors flex items-center justify-center"
                title="Xóa"
              >
                <Trash2 className="w-5 h-5" />
              </button>
            )}
          </div>
        </div>

        {/* Card Content */}
        <CardContent className="p-4">
          <h3 className="font-semibold text-lg text-gray-900 mb-2 line-clamp-1">
            {template.name}
          </h3>
          <p className="text-sm text-gray-600 line-clamp-2 mb-3">
            {template.description}
          </p>

          <div className="flex gap-2 flex-wrap">
            <span className="text-xs bg-blue-100 text-blue-700 px-2 py-1 rounded font-medium">
              {template.category}
            </span>
            <span className="text-xs bg-purple-100 text-purple-700 px-2 py-1 rounded font-medium capitalize">
              {template.style}
            </span>
          </div>
        </CardContent>

        {/* Card Footer with Stats */}
        <CardFooter className="px-4 pb-4 pt-0 flex justify-between items-center text-xs text-gray-500">
          {template.createdAt && (
            <span>
              Tạo: {new Date(template.createdAt).toLocaleDateString("vi-VN")}
            </span>
          )}
          <span className="text-gray-400">ID: {template.id}</span>
        </CardFooter>
      </Card>
    </div>
  );
}

export default AdminTemplateCard;
