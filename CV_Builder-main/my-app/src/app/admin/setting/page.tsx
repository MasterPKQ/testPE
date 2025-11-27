"use client";

import { useState, useEffect } from "react";
import { Button, Card, Switch, message, Select, Form, Input, ConfigProvider } from "antd";
import { MoonOutlined, SunOutlined, LogoutOutlined } from "@ant-design/icons";
import { motion } from "framer-motion";

interface ProfileFormValues {
  displayName?: string;
  email?: string;
}

export default function AdminSettings() {
  const [darkMode, setDarkMode] = useState(false);
  const [language, setLanguage] = useState<"vi" | "en">("vi");
  const [form] = Form.useForm<ProfileFormValues>();

  // Load trạng thái dark mode và ngôn ngữ từ localStorage
  useEffect(() => {
    const savedTheme = localStorage.getItem("darkMode") === "true";
    setDarkMode(savedTheme);
    document.documentElement.classList.toggle("dark", savedTheme);

    const savedLang = localStorage.getItem("language") as "vi" | "en";
    if (savedLang) setLanguage(savedLang);
  }, []);

  // Toggle Dark Mode
  const handleThemeToggle = (checked: boolean) => {
    setDarkMode(checked);
    document.documentElement.classList.toggle("dark", checked);
    localStorage.setItem("darkMode", checked ? "true" : "false");
    // message.info(checked ? "Chuyển sang chế độ tối 🌙" : "Chế độ sáng ☀️");
  };

  // Đổi ngôn ngữ
  const handleLanguageChange = (value: "vi" | "en") => {
    setLanguage(value);
    localStorage.setItem("language", value);
    message.success(`Đã chuyển ngôn ngữ sang ${value === "vi" ? "Tiếng Việt" : "English"}`);
  };

  // Logout
  const handleLogout = () => {
    localStorage.removeItem("token");
    message.success("Đã đăng xuất thành công!");
    setTimeout(() => (window.location.href = "/login"), 1000);
  };

  // Lưu thông tin tài khoản
  const handleSaveProfile = (values: ProfileFormValues) => {
    console.log("Thông tin cập nhật:", values);
    message.success("Cập nhật thông tin thành công!");
  };

  // CSS chung
  const cardClass = darkMode ? "bg-gray-800 text-gray-100 shadow-md mb-6" : "bg-white text-gray-900 shadow-md mb-6";
  const inputClass =
    darkMode
      ? "!bg-gray-700 !text-gray-100 !border-gray-600 placeholder-gray-400 focus:!border-blue-400 focus:!ring-1 focus:!ring-blue-400"
      : "!bg-white !text-gray-900 !border-gray-300 placeholder-gray-500 focus:!border-blue-500 focus:!ring-1 focus:!ring-blue-500";
  const selectClass = darkMode
    ? "ant-select-selector !bg-gray-700 !text-gray-100 !border-gray-600 focus:!border-blue-400 focus:!ring-1 focus:!ring-blue-400"
    : "ant-select-selector !bg-white !text-gray-900 !border-gray-300 focus:!border-blue-500 focus:!ring-1 focus:!ring-blue-500";
  const buttonClass = darkMode ? "bg-blue-500 hover:bg-blue-600 text-white" : "bg-blue-600 hover:bg-blue-700 text-white";
  const logoutButtonClass = darkMode ? "bg-red-500 hover:bg-red-600 text-white" : "bg-red-600 hover:bg-red-700 text-white";
  const labelClass = darkMode ? "text-gray-100" : "text-gray-900";
  const textClass = darkMode ? "text-gray-200" : "text-gray-700";

  return (
    <ConfigProvider
      theme={{
        token: {
          colorPrimary: darkMode ? "#3b82f6" : "#1d4ed8",
          colorBgContainer: darkMode ? "#1f2937" : "#fff",
          colorText: darkMode ? "#f3f4f6" : "#111827",
        },
      }}
    >
      <motion.div className="max-w-3xl mx-auto space-y-8 transition-colors" initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }}>
        <h1 className={darkMode ? "text-2xl font-bold text-blue-400" : "text-2xl font-bold text-blue-600"}>⚙️ Cài Đặt Hệ Thống</h1>

        {/* Giao diện */}
        <Card title="Giao Diện" className={cardClass}>
          <div className="flex justify-between items-center">
            <span>Chế độ tối</span>
            <Switch checkedChildren={<MoonOutlined />} unCheckedChildren={<SunOutlined />} checked={darkMode} onChange={handleThemeToggle} />
          </div>
        </Card>

        {/* Ngôn ngữ */}
        <Card title="Ngôn Ngữ" className={cardClass}>
          <Select
            value={language}
            style={{ width: 200 }}
            onChange={handleLanguageChange}
            className={`w-full ${selectClass}`}
            options={[
              { label: "🇻🇳 Tiếng Việt", value: "vi" },
              { label: "🇬🇧 English", value: "en" },
            ]}
          />
        </Card>

        {/* Thông tin tài khoản */}
        <Card title="Thông Tin Tài Khoản" className={cardClass}>
          <Form<ProfileFormValues> layout="vertical" form={form} onFinish={handleSaveProfile}>
            <Form.Item label={<span className={labelClass}>Tên hiển thị</span>} name="displayName" rules={[{ required: true, message: "Vui lòng nhập tên hiển thị" }]}>
              <Input placeholder="Nhập tên hiển thị..." className={inputClass} />
            </Form.Item>

            <Form.Item label={<span className={labelClass}>Email</span>} name="email" rules={[{ type: "email", message: "Email không hợp lệ" }]}>
              <Input placeholder="Nhập email..." className={inputClass} />
            </Form.Item>

            <Button type="primary" htmlType="submit" className={`${buttonClass} mt-2 w-full`}>
              Lưu thay đổi
            </Button>
          </Form>
        </Card>

        {/* Đăng xuất */}
        <Card title="Đăng Xuất" className={cardClass}>
          <p className={textClass}>Bạn có thể đăng xuất khỏi tài khoản quản trị tại đây.</p>
          <Button type="primary" danger icon={<LogoutOutlined />} onClick={handleLogout} className={`${logoutButtonClass} mt-2 w-full`}>
            Đăng xuất
          </Button>
        </Card>

        {/* Thông tin hệ thống */}
        <Card title="Thông Tin Hệ Thống" className={cardClass}>
          <ul className={darkMode ? "list-disc pl-5 text-gray-200" : "list-disc pl-5 text-gray-700"}>
            <li>
              Phiên bản hệ thống: <strong>v1.0.3</strong>
            </li>
            <li>
              Next.js: <strong>15.5.6</strong>
            </li>
            <li>
              Thời gian hoạt động: <strong>4 giờ 25 phút</strong>
            </li>
          </ul>
        </Card>
      </motion.div>
    </ConfigProvider>
  );
}
