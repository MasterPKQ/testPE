"use client";

import { useEffect, useState } from "react";

/**
 * Mock Data Indicator Component
 * Hiển thị badge nhỏ để báo hiệu đang dùng mock data
 */
export default function MockDataIndicator() {
  const [useMock, setUseMock] = useState(false);

  useEffect(() => {
    const mockEnabled = process.env.NEXT_PUBLIC_USE_MOCK_TEMPLATES === "true";
    setUseMock(mockEnabled);
    
    if (mockEnabled) {
      console.log("🎭 Mock Data Mode: ENABLED");
    }
  }, []);

  if (!useMock) return null;

  return (
    <div className="fixed bottom-4 right-4 z-50">
      <div className="bg-yellow-500 text-white px-4 py-2 rounded-lg shadow-lg flex items-center gap-2 animate-pulse">
        <span className="text-xl">🎭</span>
        <div className="text-sm">
          <div className="font-bold">Mock Data Mode</div>
          <div className="text-xs opacity-90">Dữ liệu demo, không kết nối API</div>
        </div>
      </div>
    </div>
  );
}
