"use client";

import { useState, useEffect } from "react";
import type { UserInfo } from "@/types/userInfo";

type Props = {
  show: boolean;
  user: UserInfo | null;
  onClose: () => void;
  onSubmit: (userData: UserInfo, isEdit: boolean) => Promise<void>;
};

export default function UserModal({ show, user, onClose, onSubmit }: Props) {
  const [form, setForm] = useState<UserInfo>({
    id: "",
    username: "",
    email: "",
    password: "",
    firstName: "",
    lastName: "",
    dob: "",
    roles: ["USER"], // Mặc định USER
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [darkMode, setDarkMode] = useState(false);

  // Theo dõi dark mode realtime
  useEffect(() => {
    const updateDarkMode = () =>
      setDarkMode(document.documentElement.classList.contains("dark"));
    updateDarkMode();
    const observer = new MutationObserver(updateDarkMode);
    observer.observe(document.documentElement, { attributes: true });
    return () => observer.disconnect();
  }, []);

  // Cập nhật form khi edit
  useEffect(() => {
    if (user) {
      setForm({
        id: user.id || "",
        username: user.username || "",
        email: user.email || "",
        password: "",
        firstName: user.firstName || "",
        lastName: user.lastName || "",
        dob: user.dob || "",
        roles: ["USER"], // Luôn USER
      });
    } else {
      setForm({
        id: "",
        username: "",
        email: "",
        password: "",
        firstName: "",
        lastName: "",
        dob: "",
        roles: ["USER"], // Luôn USER
      });
    }
  }, [user]);

  const handleChange = (field: keyof UserInfo, value: string) => {
    setForm((prev) => ({ ...prev, [field]: value }));
  };

  const handleSave = async () => {
    const stringFields: (keyof UserInfo)[] = [
      "username",
      "email",
      "password",
      "firstName",
      "lastName",
      "dob",
    ];

    for (const field of stringFields) {
      const value = form[field];
      if (typeof value !== "string") continue;

      // Nếu sửa user, password có thể để trống
      if (field === "password" && user?.id && !value.trim()) continue;

      if (!value.trim()) {
        const fieldName =
          field === "username"
            ? "Tên đăng nhập"
            : field === "email"
            ? "Email"
            : field === "password"
            ? "Mật khẩu"
            : field === "firstName"
            ? "Tên"
            : field === "lastName"
            ? "Họ"
            : field === "dob"
            ? "Ngày sinh"
            : field;
        setError(`${fieldName} không được để trống!`);
        return;
      }
    }

    // Vai trò luôn là USER, không cần validate

    setLoading(true);
    setError("");

    try {
      await onSubmit(form, !!user?.id);
      onClose();
    } catch (err: unknown) {
      console.error("❌ Lỗi lưu người dùng:", err);
      setError(
        err instanceof Error
          ? err.message
          : "Không thể lưu người dùng, vui lòng thử lại."
      );
    } finally {
      setLoading(false);
    }
  };

  if (!show) return null;

  const placeholders: Record<string, string> = {
    username: "Tên đăng nhập",
    email: "Email",
    password: user?.id ? "Mật khẩu để trống nếu không đổi" : "Mật khẩu",   
    firstName: "Tên",
    lastName: "Họ",
    dob: "Ngày sinh (YYYY-MM-DD)",
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/30 animate-fadeIn">
      <div
        className={`relative rounded-2xl p-6 w-full max-w-md shadow-lg border animate-slideUp
        ${
          darkMode
            ? "bg-gray-900 border-gray-700 text-gray-200"
            : "bg-white border-gray-200 text-gray-800"
        }`}
      >
        <button
          onClick={onClose}
          className={`absolute top-3 right-3 text-xl ${
            darkMode
              ? "text-gray-400 hover:text-gray-200"
              : "text-gray-400 hover:text-gray-600"
          }`}
        >
          ✕
        </button>

        <h2 className="text-lg font-semibold mb-5 flex items-center gap-2">
          {user?.id ? "✏️ Sửa người dùng" : "➕ Thêm người dùng"}
        </h2>

        <div className="space-y-3">
          {["username", "email", "password", "lastName", "firstName", "dob"].map(
            (field, key) => (
              <input
                key={key}
                type={field === "password" ? "password" : "text"}
                placeholder={placeholders[field]}
                value={form[field as keyof UserInfo] as string || ""}
                onChange={(e) =>
                  handleChange(field as keyof UserInfo, e.target.value)
                }
                className={`w-full border rounded-lg px-3 py-2 focus:ring ${
                  darkMode
                    ? "border-gray-700 bg-gray-800 text-gray-200 focus:ring-blue-500"
                    : "border-gray-300 bg-white text-gray-800 focus:ring-blue-100"
                }`}
              />
            )
          )}

          {/* Hiển thị vai trò cố định */}
          <p className="text-gray-500 mt-1">Vai trò: USER</p>
        </div>

        {error && <p className="text-red-500 text-sm mt-3">{error}</p>}

        <div className="flex justify-end mt-6 gap-3">
          <button
            onClick={onClose}
            disabled={loading}
            className={`px-4 py-2 rounded-md transition ${
              darkMode
                ? "bg-gray-700 text-gray-200 hover:bg-gray-600"
                : "bg-gray-200 text-gray-700 hover:bg-gray-300"
            }`}
          >
            Hủy
          </button>
          <button
            onClick={handleSave}
            disabled={loading}
            className={`px-4 py-2 rounded-md text-white ${
              loading ? "bg-blue-400 cursor-not-allowed" : "bg-blue-600 hover:bg-blue-700"
            }`}
          >
            {loading ? "Đang lưu..." : user?.id ? "Cập nhật" : "Thêm mới"}
          </button>
        </div>
      </div>
    </div>
  );
}
