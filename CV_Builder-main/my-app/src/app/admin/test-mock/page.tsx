"use client";

import { useEffect, useState } from "react";
import apiClient from "@/lib/apiClient";
import { Template } from "@/types/template";

/**
 * Test Page - Kiểm Tra Mock Data
 * Truy cập: http://localhost:3000/admin/test-mock
 */
export default function TestMockPage() {
  const [templates, setTemplates] = useState<Template[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [mockMode, setMockMode] = useState(false);

  useEffect(() => {
    const useMock = process.env.NEXT_PUBLIC_USE_MOCK_TEMPLATES === "true";
    setMockMode(useMock);
    
    console.log("🔍 Environment Check:");
    console.log("NEXT_PUBLIC_USE_MOCK_TEMPLATES:", process.env.NEXT_PUBLIC_USE_MOCK_TEMPLATES);
    console.log("Mock Mode Active:", useMock);
    
    loadTemplates();
  }, []);

  const loadTemplates = async () => {
    try {
      setLoading(true);
      setError(null);
      console.log("📡 Fetching templates...");
      const response = await apiClient.get("/templates");
      
      // Handle both array and single object responses
      let data: Template[];
      const responseData = response as { result?: Template | Template[] } | Template | Template[];
      
      if (responseData && typeof responseData === 'object' && 'result' in responseData && responseData.result) {
        data = Array.isArray(responseData.result) ? responseData.result : [responseData.result];
      } else if (Array.isArray(responseData)) {
        data = responseData;
      } else {
        data = [responseData as Template];
      }
      
      console.log("✅ Templates loaded:", data.length, "items");
      setTemplates(data);
    } catch (err) {
      console.error("❌ Error loading templates:", err);
      setError(err instanceof Error ? err.message : "Unknown error");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-50 dark:from-gray-800 dark:to-gray-900 p-8">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-8 mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-4">
            🧪 Mock Data Test Page
          </h1>
          <p className="text-gray-600 mb-4">
            Trang này giúp kiểm tra xem mock data có hoạt động hay không.
          </p>
          
          {/* Status Badges */}
          <div className="flex gap-4 flex-wrap">
            <div className={`px-4 py-2 rounded-lg ${mockMode ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
              <span className="font-bold">Mock Mode:</span> {mockMode ? '✅ ENABLED' : '❌ DISABLED'}
            </div>
            <div className={`px-4 py-2 rounded-lg ${loading ? 'bg-yellow-100 text-yellow-800' : 'bg-blue-100 text-blue-800'}`}>
              <span className="font-bold">Status:</span> {loading ? '⏳ Loading...' : '✅ Ready'}
            </div>
            <div className="px-4 py-2 rounded-lg bg-purple-100 text-purple-800">
              <span className="font-bold">Templates:</span> {templates.length}
            </div>
          </div>
        </div>

        {/* Error Display */}
        {error && (
          <div className="bg-red-50 border-l-4 border-red-500 p-6 rounded-lg mb-8">
            <h3 className="text-lg font-bold text-red-800 mb-2">❌ Error Occurred</h3>
            <p className="text-red-700 font-mono text-sm">{error}</p>
          </div>
        )}

        {/* Loading State */}
        {loading && (
          <div className="bg-white rounded-lg shadow-lg p-8 text-center">
            <div className="animate-spin w-12 h-12 border-4 border-blue-600 border-t-transparent rounded-full mx-auto mb-4"></div>
            <p className="text-gray-600">Đang tải templates...</p>
          </div>
        )}

        {/* Templates Display */}
        {!loading && templates.length > 0 && (
          <div className="bg-white rounded-lg shadow-lg p-8">
            <h2 className="text-2xl font-bold text-gray-900 mb-6">
              📋 Templates Loaded ({templates.length})
            </h2>
            <div className="space-y-4">
              {templates.map((template, index) => (
                <div key={template.id} className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <span className="text-2xl font-bold text-gray-400">#{index + 1}</span>
                        <h3 className="text-lg font-bold text-gray-900">{template.name}</h3>
                        {template.isPremium && (
                          <span className="px-2 py-1 bg-yellow-100 text-yellow-800 text-xs font-bold rounded">
                            👑 PREMIUM
                          </span>
                        )}
                      </div>
                      <p className="text-gray-600 text-sm mb-2">{template.description}</p>
                      <div className="flex gap-2 flex-wrap">
                        <span className="px-2 py-1 bg-blue-100 text-blue-800 text-xs rounded">
                          {template.category}
                        </span>
                        <span className="px-2 py-1 bg-purple-100 text-purple-800 text-xs rounded">
                          {template.style}
                        </span>
                        <span className="px-2 py-1 bg-green-100 text-green-800 text-xs rounded">
                          ID: {template.id}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Empty State */}
        {!loading && templates.length === 0 && !error && (
          <div className="bg-white rounded-lg shadow-lg p-12 text-center">
            <div className="text-6xl mb-4">📭</div>
            <h3 className="text-xl font-bold text-gray-900 mb-2">
              No Templates Found
            </h3>
            <p className="text-gray-600 mb-6">
              Không có templates nào được tải. Kiểm tra:
            </p>
            <ul className="text-left text-gray-600 space-y-2 max-w-md mx-auto mb-6">
              <li>✓ File .env có dòng NEXT_PUBLIC_USE_MOCK_TEMPLATES=true</li>
              <li>✓ Dev server đã được khởi động lại sau khi sửa .env</li>
              <li>✓ File mockTemplateData.ts có dữ liệu mock</li>
              <li>✓ Xem Console (F12) để kiểm tra log</li>
            </ul>
            <button
              onClick={loadTemplates}
              className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium"
            >
              🔄 Thử Lại
            </button>
          </div>
        )}

        {/* Instructions */}
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-6 mt-8">
          <h3 className="text-lg font-bold text-blue-900 mb-3">
            💡 Hướng Dẫn Sử Dụng
          </h3>
          <ol className="text-blue-800 space-y-2 text-sm">
            <li><strong>1.</strong> Đảm bảo file <code className="bg-blue-100 px-2 py-1 rounded">.env</code> có dòng: <code className="bg-blue-100 px-2 py-1 rounded">NEXT_PUBLIC_USE_MOCK_TEMPLATES=true</code></li>
            <li><strong>2.</strong> Khởi động lại dev server: <code className="bg-blue-100 px-2 py-1 rounded">npm run dev</code></li>
            <li><strong>3.</strong> Mở DevTools Console (F12) để xem log chi tiết</li>
            <li><strong>4.</strong> Nếu thấy &ldquo;🎭 Using mock template data&rdquo; trong console, mock mode đã hoạt động</li>
            <li><strong>5.</strong> Quay lại <a href="/admin/template" className="text-blue-600 underline hover:text-blue-800">/admin/template</a> để xem trang quản lý template</li>
          </ol>
        </div>
      </div>
    </div>
  );
}
