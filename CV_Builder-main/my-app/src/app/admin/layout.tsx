"use client";

import { LayoutDashboard, Users, Settings } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useTheme } from "next-themes";
import { useEffect, useState } from "react";

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const [mounted, setMounted] = useState(false);

  // Đánh dấu component đã mount để tránh hydration error
  useEffect(() => setMounted(true), []);

  const menu = [
    { label: "Tổng Quan", href: "/admin", icon: <LayoutDashboard className="w-5 h-5" /> },
    { label: "Người Dùng", href: "/admin/user", icon: <Users className="w-5 h-5" /> },
    { label: "Cài Đặt", href: "/admin/setting", icon: <Settings className="w-5 h-5" /> },
  ];

  return (
    <div className="min-h-screen flex bg-gray-50 dark:bg-gray-900 text-gray-900 dark:text-gray-100">
      {/* Sidebar trái */}
      <aside className="w-64 bg-white dark:bg-gray-800 border-r border-gray-200 dark:border-gray-700 flex flex-col justify-between shadow-sm">
        <div>
          <div className="p-6 pb-4 border-b border-gray-200 dark:border-gray-700">
            <h2 className="text-2xl font-semibold text-blue-600 dark:text-blue-400 tracking-wide">
              Bảng Quản Trị
            </h2>
          </div>

          <nav className="mt-4 space-y-1">
            {menu.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center gap-3 px-6 py-3 rounded-lg transition-colors
                  ${pathname === item.href
                    ? "bg-blue-100 dark:bg-blue-900 text-blue-600 dark:text-blue-400"
                    : "hover:bg-blue-50 dark:hover:bg-gray-700 hover:text-blue-600 dark:hover:text-blue-300"
                  }`}
              >
                {item.icon}
                <span>{item.label}</span>
              </Link>
            ))}
          </nav>
        </div>

        {/* Toggle Dark Mode + Avatar */}
        <div className="p-6 border-t border-gray-200 dark:border-gray-700 flex flex-col items-center gap-4">
          {/* Toggle Dark Mode */}
  

          {/* Avatar */}
          <div className="w-10 h-10 bg-blue-600 text-white flex items-center justify-center rounded-full text-sm font-medium shadow-inner">
            N
          </div>
        </div>
      </aside>

      {/* Nội dung chính */}
      <main className="flex-1 bg-white dark:bg-gray-900 m-6 rounded-xl shadow-md p-8 transition-colors">
        {children}
      </main>
    </div>
  );
}