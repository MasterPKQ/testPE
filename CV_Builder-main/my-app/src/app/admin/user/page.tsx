"use client";

import { useState, useEffect } from "react";
import { Search, XCircle, Trash2, ChevronRight, ChevronLeft, Edit, PlusCircle } from "lucide-react";
import Image from "next/image";
import UserModal from "@/components/user/UserModal";
import { useAppContext } from "@/app/app-provider";
import { UserInfo } from "@/types/userInfo";

type User = {
  id: number;
  first_name: string;
  last_name: string;
  email: string;
  dob: string;
  created_at: string;
  avatar?: string;
};

export default function AdminUserPage() {
  const { token } = useAppContext();
  const [users, setUsers] = useState<UserInfo[]>([]);
  const [filtered, setFiltered] = useState<UserInfo[]>([]);
  const [search, setSearch] = useState({
    // id: "",
    name: "",
    email: "",
    dob: "",
    status: "",
  });

  // Dark mode state
  const [darkMode, setDarkMode] = useState(false);
  useEffect(() => {
    const saved = localStorage.getItem("darkMode");
    if (saved === "true") {
      setDarkMode(true);
      document.documentElement.classList.add("dark");
    }
  }, []);

  // const toggleDarkMode = () => {
  //   const newMode = !darkMode;
  //   setDarkMode(newMode);
  //   document.documentElement.classList.toggle("dark", newMode);
  //   localStorage.setItem("darkMode", newMode ? "true" : "false");
  // };

  // 🔢 Phân trang
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;
  const totalPages = Math.ceil(filtered.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const currentData = filtered.slice(startIndex, startIndex + itemsPerPage);

  // 🧩 Modal thêm/sửa người dùng
  const [showModal, setShowModal] = useState(false);
  const [selectedUser, setSelectedUser] = useState<UserInfo | null>(null);

  // 🌟 Toast
  const [toast, setToast] = useState<{ message: string; type: "success" | "error" } | null>(
    null
  );
  const showToast = (message: string, type: "success" | "error" = "success") => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3000);
  };

  // 🧠 Lấy danh sách user
  useEffect(() => {
    fetch(`${process.env.NEXT_PUBLIC_API_URL}/users`, {
      method: "GET",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
    })
      .then((res) => res.json())
      .then((data) => {
        // Handle both array and object responses
        const userList = Array.isArray(data) ? data : (data?.result || []);
        setUsers(userList);
        setFiltered(userList);
      })
      .catch((err) => {
        console.error("❌ Fetch error:", err);
        setUsers([]);
        setFiltered([]);
      });
  }, [token]);

  // 🔍 Tìm kiếm
  const handleSearch = () => {
    const filteredUsers = users.filter((u) => {
      // const matchesId = !search.id || u.id.toString().includes(search.id.trim());
      const matchesName =
        !search.name ||
        `${u.firstName || ""} ${u.lastName || ""}`
          .toLowerCase()
          .includes(search.name.toLowerCase().trim());
      const matchesEmail =
        !search.email || u.email.toLowerCase().includes(search.email.toLowerCase().trim());
      const matchesDob =
        !search.dob || (u.dob || "").toLowerCase().includes(search.dob.toLowerCase().trim());
      const matchesStatus =
        !search.status || u.status === search.status; 
      return matchesName && matchesEmail && matchesDob && matchesStatus;
    });
    setFiltered(filteredUsers);
    setCurrentPage(1);
  };

  // 🔄 Xóa bộ lọc
  const handleReset = () => {
    setSearch({name: "", email: "", dob: "", status: ""});
    setFiltered(users);
    setCurrentPage(1);
  };

  // 🗑️ Xóa người dùng
  const handleDelete = async (id: string | number) => {
    if (!confirm("Bạn có chắc muốn xóa người dùng này?")) return;
    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/users/${id}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });

      if (!res.ok) {
        const errorText = await res.text();
        console.error("❌ API error:", res.status, errorText);
        if (res.status === 403 || errorText.includes("admin")) {
          showToast("🚫 Không thể xóa tài khoản ADMIN!", "error");
        } else {
          showToast(`Xóa người dùng thất bại (${res.status})`, "error");
        }
        return;
      }

      setUsers((prev) => prev.filter((u) => u.id !== id));
      setFiltered((prev) => prev.filter((u) => u.id !== id));
      showToast("🗑️ Người dùng đã xóa thành công!", "success");
    } catch (err) {
      console.error("🚨 Delete failed:", err);
      showToast("Lỗi khi xóa người dùng!", "error");
    }
  };

  // 📝 Sửa người dùng
  const handleEdit = (user: UserInfo) => {
    setSelectedUser(user);
    setShowModal(true);
  };

  // ➕ Thêm người dùng mới
  const handleAdd = () => {
    setSelectedUser(null);
    setShowModal(true);
  };

  // 💾 Lưu người dùng (thêm/sửa)
  const handleSaveUser = async (userData: UserInfo, isEdit: boolean) => {
    try {
      const method = isEdit ? "PUT" : "POST";
      const url = isEdit
        ? `${process.env.NEXT_PUBLIC_API_URL}/users/${userData.id}`
        : `${process.env.NEXT_PUBLIC_API_URL}/users`;

      const payload = isEdit
        ? {
            password: userData.password || undefined,
            firstName: userData.firstName,
            lastName: userData.lastName,
            dob: userData.dob,
          }
        : {
            username: userData.username,
            email: userData.email,
            password: userData.password,
            firstName: userData.firstName,
            lastName: userData.lastName,
            dob: userData.dob,
            roles: ["USER"],
            status: userData.status || "ACTIVE",
          };

      const res = await fetch(url, {
        method,
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      });
      
      if (!res.ok) {
        const errorText = await res.text();
        console.error("❌ API error:", res.status, errorText);
        showToast(`Không thể lưu người dùng (${res.status}). ${errorText}`, "error");
        return;
      }

      showToast(`💾 Người dùng đã ${isEdit ? "cập nhật" : "thêm"} thành công!`, "success");

      
      // Reload danh sách
      // Reload danh sách
const listRes = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/users`, {
  headers: {
    Authorization: `Bearer ${token}`,
    "Content-Type": "application/json",
  },
});
const data = await listRes.json();
const listData: UserInfo[] = Array.isArray(data)
  ? data
  : Array.isArray(data.result)
  ? data.result
  : [];

// Sắp xếp: ADMIN luôn đầu, user vừa thêm/sửa lên đầu danh sách user thường
const adminUsers = listData.filter(u => u.roles.includes("ADMIN"));
const otherUsers = listData.filter(u => !u.roles.includes("ADMIN"));

const updatedOrNewUser = userData;
const filteredOtherUsers = [
  updatedOrNewUser,
  ...otherUsers.filter(u => u.id !== updatedOrNewUser.id)
];

const finalList = [...adminUsers, ...filteredOtherUsers];

setUsers(finalList);
setFiltered(finalList);

      setShowModal(false);
      setSelectedUser(null);
    } catch (err) {
      console.error("🚨 Save user failed:", err);
      showToast("Lưu người dùng thất bại!", "error");
    }
  };
  // 🛠️ Thêm vào AdminUserPage bên trên return
const handleChangeStatus = async (userId: string | number, newStatus: "ACTIVE" | "INACTIVE" | "BLOCKED") => {
  try {
    // Gọi API cập nhật status
    const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/users/${userId}/status`, {
      method: "PUT",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ status: newStatus }),
    });
    console.log("🔄 Updating status:", userId, newStatus);
    console.log("🔄 API response:", res);

    if (!res.ok) {
      const errorText = await res.text();
      console.error("❌ API error:", res.status, errorText);
      showToast(`Không thể thay đổi trạng thái (${res.status})`, "error");
      return;
    }

    // Cập nhật local state
    setUsers((prev) =>
      prev.map((u) => (u.id === userId ? { ...u, status: newStatus } : u))
    );
    setFiltered((prev) =>
      prev.map((u) => (u.id === userId ? { ...u, status: newStatus } : u))
    );

    showToast("✅ Trạng thái người dùng đã được cập nhật!", "success");
  } catch (err) {
    console.error("🚨 Update status failed:", err);
    showToast("Lỗi khi cập nhật trạng thái!", "error");
  }
};


  return (
    <div className="bg-gray-50 dark:bg-gray-900 p-6 rounded-lg text-gray-900 dark:text-gray-100 shadow-sm relative">
      {/* Header */}
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-semibold text-blue-700 dark:text-blue-400">
          👥 Quản Lý Người Dùng
        </h1>
        <button
          onClick={handleAdd}
          className="flex items-center bg-green-600 dark:bg-green-500 text-white px-4 py-2 rounded-md hover:bg-green-700 dark:hover:bg-green-600 transition"
        >
          <PlusCircle className="w-5 h-5 mr-2" /> Thêm người dùng
        </button>
      </div>

      {/* 🔍 Bộ lọc tìm kiếm */}
        <div className="grid grid-cols-4 gap-4 mb-4">
          {["name", "email", "dob", "status"].map((field) => (
            field !== "status" ? (
              <input
                key={field}
                type="text"
                placeholder={
                  field === "name"
                    ? "Tên người dùng"
                    : field === "email"
                    ? "Email"
                    : "DOB (YYYY-MM-DD)"
                }
                value={(search as any)[field]}
                onChange={(e) => setSearch((prev) => ({ ...prev, [field]: e.target.value }))}
                className="border border-gray-300 dark:border-gray-600 rounded-lg px-3 py-2 text-sm bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 focus:ring focus:ring-blue-100 dark:focus:ring-blue-400"
              />
            ) : (
              <select
                key={field}
                value={search.status}
                onChange={(e) => setSearch((prev) => ({ ...prev, [field]: e.target.value }))}
                className="border border-gray-300 dark:border-gray-600 rounded-lg px-3 py-2 text-sm bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 focus:ring focus:ring-blue-100 dark:focus:ring-blue-400"
              >
                <option value="">Tất cả trạng thái</option>
                <option value="ACTIVE">Hoạt động</option>
                <option value="INACTIVE">Không hoạt động</option>
                <option value="BLOCKED">Bị khóa</option>
              </select>
            )
          ))}
        </div>

        <div className="flex gap-3">
          <button
            onClick={handleSearch}
            className="flex items-center bg-blue-600 dark:bg-blue-500 text-white px-4 py-2 rounded-md hover:bg-blue-700 dark:hover:bg-blue-600 transition text-sm"
          >
            <Search className="w-4 h-4 mr-2" /> Tìm kiếm
          </button>
          <button
            onClick={handleReset}
            className="flex items-center bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-200 px-4 py-2 rounded-md hover:bg-gray-300 dark:hover:bg-gray-600 transition text-sm"
          >
            <XCircle className="w-4 h-4 mr-2" /> Xóa bộ lọc
          </button>
      </div>
      

      {/* 📋 Danh sách người dùng */}
      <div className="bg-white dark:bg-gray-700 rounded-lg shadow border border-gray-200 dark:border-gray-600">
        <table className="min-w-full text-sm text-left">
          <thead className="bg-gray-100 dark:bg-gray-600 text-gray-700 dark:text-gray-200 uppercase text-xs">
            <tr>
              <th className="px-4 py-3">Tên người dùng</th>
              <th className="px-4 py-3">Email</th>
              <th className="px-4 py-3">DOB</th>
              <th className="px-4 py-3 text-center" >Trạng thái</th>
              <th className="px-4 py-3 text-center">Tác vụ</th>
            </tr>
          </thead>

          <tbody>
            {Array.isArray(currentData) && currentData.length > 0 ? (
              currentData.map((user) => {
                const displayName =
                  (user.firstName && user.lastName
                    ? `${user.lastName} ${user.firstName}`
                    : user.firstName || user.lastName || user.username) || "Không rõ";
                const isAdmin = Array.isArray(user.roles) && user.roles.includes("ADMIN");

                return (
                  <tr
                    key={user.id}
                    className="border-t border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700 transition text-gray-900 dark:text-gray-100"
                  >
                    <td className="px-4 py-2">{displayName}</td>
                    <td className="px-4 py-2">{user.email}</td>
                    <td className="px-4 py-2">{user.dob || "-"}</td>
                   <td className="px-4 py-2 text-center font-semibold">
                      {user.status === "ACTIVE" ? (
                        <span className="text-green-600">Hoạt động</span>
                      ) : user.status === "INACTIVE" ? (
                        <span className="text-yellow-500">Không hoạt động</span>
                      ) : (
                        <span className="text-red-600">Bị khóa</span>
                      )}
                   </td>
                    <td className="px-4 py-2 text-center space-x-2">
                      {isAdmin ? (
                        <span className="text-gray-400 italic">Không thể thao tác</span>
                      ) : (
                        <>
                          <button
                            onClick={() => handleEdit(user)}
                            className="text-blue-600 dark:text-blue-400 hover:text-blue-800 dark:hover:text-blue-300 transition inline-flex items-center"
                          >
                            <Edit className="w-4 h-4 mr-1" /> Sửa
                          </button>
                          {/* <button
                            onClick={() => handleDelete(user.id)}
                            className="text-gray-500 dark:text-gray-300 hover:text-gray-700 dark:hover:text-gray-100 transition inline-flex items-center"
                          >
                            <Trash2 className="w-4 h-4 mr-1" /> Xóa
                          </button> */}
                        <select
                          value={user.status || "INACTIVE"  }
                          onChange={(e) =>
                            handleChangeStatus(
                              user.id,
                              e.target.value as "ACTIVE" | "INACTIVE" | "BLOCKED"
                            )
                          }
                          className="border border-gray-300 dark:border-gray-600 rounded px-2 py-1 text-sm bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100"
                        >
                          <option value="ACTIVE">Hoạt động</option>
                          <option value="INACTIVE">Không hoạt động</option>
                          <option value="BLOCKED">Bị khóa</option>
                        </select>

                        </>
                      )}
                    </td>
                  </tr>
                );
              })
            ) : (
              <tr>
                <td colSpan={6} className="text-center py-6 text-gray-500 dark:text-gray-400 italic">
                  Không tìm thấy người dùng nào.
                </td>
              </tr>
            )}
          </tbody>
        </table>

        {/* 📄 Phân trang */}
        <div className="flex items-center justify-between p-4 border-t border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-700">
          <span className="text-sm text-gray-600 dark:text-gray-300">
            Trang {currentPage}/{totalPages || 1}
          </span>
          <div className="flex items-center gap-2">
            <button
              disabled={currentPage === 1}
              onClick={() => setCurrentPage((p) => Math.max(p - 1, 1))}
              className="flex items-center bg-gray-200 dark:bg-gray-600 px-3 py-1 rounded-md hover:bg-gray-300 dark:hover:bg-gray-500 disabled:opacity-50 transition"
            >
              <ChevronLeft className="w-4 h-4 mr-1" /> Trước
            </button>
            <button
              disabled={currentPage === totalPages || totalPages === 0}
              onClick={() => setCurrentPage((p) => Math.min(p + 1, totalPages))}
              className="flex items-center bg-gray-200 dark:bg-gray-600 px-3 py-1 rounded-md hover:bg-gray-300 dark:hover:bg-gray-500 disabled:opacity-50 transition"
            >
              Sau <ChevronRight className="w-4 h-4 ml-1" />
            </button>
          </div>
        </div>
      </div>

      {/* 🧩 Modal thêm/sửa */}
      <UserModal
        show={showModal}
        user={selectedUser}
        onClose={() => {
          setShowModal(false);
          setSelectedUser(null);
        }}
        onSubmit={handleSaveUser}
      />

      {/* 🌟 Toast */}
      {toast && (
        <div
          className={`fixed top-4 right-4 z-50 px-4 py-2 rounded shadow text-white ${
            toast.type === "success" ? "bg-green-500" : "bg-red-500"
          }`}
        >
          {toast.message}
        </div>
      )}
    </div>
  );
}
