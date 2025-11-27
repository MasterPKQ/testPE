"use client";

import { useState, useEffect } from "react";
import { BarChart3, Users, FileText } from "lucide-react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
} from "recharts";
import { useAppContext } from "@/app/app-provider";
import { useTheme } from "next-themes"; // <-- thêm import này

interface UserGrowth {
  month: string;
  users: number;
}

interface StatsData {
  totalUsers: number;
  totalProfiles: number;
  pageViews: number;
  userGrowth: UserGrowth[];
}

export default function AdminPage() {
  const { token } = useAppContext();
  const { theme } = useTheme(); 

  const [stats, setStats] = useState<StatsData>({
    totalUsers: 0,
    totalProfiles: 0,
    pageViews: 0,
    userGrowth: [],
  });

  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/stats`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (!res.ok) throw new Error("Lấy dữ liệu thống kê thất bại");
        const data = await res.json();
        setStats({
          totalUsers: data.totalUsers || 0,
          totalProfiles: data.totalProfiles || 0,
          pageViews: data.pageViews || 0,
          userGrowth: Array.isArray(data.userGrowth) ? data.userGrowth : [],
        });
      } catch (err) {
        console.error("❌ Fetch stats error:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchStats();
  }, [token]);

  if (loading)
    return (
      <p className="text-gray-600 dark:text-gray-300">Đang tải dữ liệu...</p>
    );

  return (
    <div>
      <h2 className="text-3xl font-semibold text-gray-800 dark:text-gray-100 mb-8">
        Tổng Quan Hệ Thống
      </h2>

      {/* Thống kê tổng */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow hover:shadow-lg transition">
          <div className="flex justify-between items-center mb-2">
            <h3 className="text-gray-700 dark:text-gray-300 text-sm font-semibold">
              Tổng Người Dùng
            </h3>
            <Users className="w-5 h-5 text-blue-500 dark:text-blue-400" />
          </div>
          <p className="text-3xl font-bold text-gray-900 dark:text-gray-100">
            {stats.totalUsers.toLocaleString()}
          </p>
        </div>

        <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow hover:shadow-lg transition">
          <div className="flex justify-between items-center mb-2">
            <h3 className="text-gray-700 dark:text-gray-300 text-sm font-semibold">
              Hồ Sơ Đã Tải Lên
            </h3>
            <FileText className="w-5 h-5 text-green-500 dark:text-green-400" />
          </div>
          <p className="text-3xl font-bold text-gray-900 dark:text-gray-100">
            {stats.totalProfiles.toLocaleString()}
          </p>
        </div>

        <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow hover:shadow-lg transition">
          <div className="flex justify-between items-center mb-2">
            <h3 className="text-gray-700 dark:text-gray-300 text-sm font-semibold">
              Lượt Truy Cập Trang
            </h3>
            <BarChart3 className="w-5 h-5 text-purple-500 dark:text-purple-400" />
          </div>
          <p className="text-3xl font-bold text-gray-900 dark:text-gray-100">
            {stats.pageViews.toLocaleString()}
          </p>
        </div>
      </div>

      {/* Biểu đồ tăng trưởng */}
      <div className="mt-10 bg-white dark:bg-gray-800 p-6 rounded-xl shadow">
        <h3 className="text-lg font-semibold mb-4 text-gray-800 dark:text-gray-100">
          Tăng Trưởng Người Dùng (6 Tháng Gần Đây)
        </h3>
        {stats.userGrowth.length > 0 ? (
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={stats.userGrowth}>
              <CartesianGrid
                strokeDasharray="3 3"
                stroke={theme === "dark" ? "#444" : "#ccc"}
              />
              <XAxis tick={{ fill: theme === "dark" ? "#eee" : "#555" }} dataKey="month" />
              <YAxis tick={{ fill: theme === "dark" ? "#eee" : "#555" }} />
              <Tooltip
                contentStyle={{
                  backgroundColor: theme === "dark" ? "#1f2937" : "#fff",
                  color: theme === "dark" ? "#eee" : "#000",
                }}
              />
              <Bar dataKey="users" fill="#3b82f6" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        ) : (
          <p className="text-gray-500 dark:text-gray-300 text-center">
            Không có dữ liệu biểu đồ
          </p>
        )}
      </div>
    </div>
  );
}
