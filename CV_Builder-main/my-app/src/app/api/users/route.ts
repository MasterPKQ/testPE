import { NextResponse } from "next/server";

const BASE_URL = "http://localhost:8080/api/users";

// 🧠 Lấy danh sách người dùng
export async function GET() {
  try {
    const res = await fetch(BASE_URL, {
     cache: "no-store",
     headers: {
    "Authorization": `Bearer ${process.env.NEXT_PUBLIC_API_TOKEN || ""}`
  }
});

    if (!res.ok) throw new Error("Failed to fetch users");

    const data = await res.json();

    // Giả sử backend trả { result: [...] }
    const users = data.result || data || [];

    return NextResponse.json(users);
  } catch (error) {
    console.error("GET /api/users error:", error);
    return NextResponse.json(
      { message: "Error fetching users" },
      { status: 500 }
    );
  }
}

// ➕ Thêm user mới
export async function POST(req: Request) {
  try {
    const body = await req.json();
    const res = await fetch(BASE_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });

    const data = await res.json();
    if (!res.ok) throw new Error(data.message || "Failed to create user");

    return NextResponse.json(data.result || data, { status: 201 });
  } catch (error) {
    console.error("POST /api/users error:", error);
    return NextResponse.json(
      { message: "Error creating user" },
      { status: 500 }
    );
  }
}

// 🗑️ Xóa user (DELETE /api/users?id=123)
export async function DELETE(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const id = searchParams.get("id");
    if (!id) {
      return NextResponse.json({ message: "Missing user id" }, { status: 400 });
    }

    const res = await fetch(`${BASE_URL}/${id}`, { method: "DELETE" });
    const data = await res.json();

    if (!res.ok) throw new Error(data.message || "Failed to delete user");

    return NextResponse.json({ success: true, id });
  } catch (error) {
    console.error("DELETE /api/users error:", error);
    return NextResponse.json(
      { message: "Error deleting user" },
      { status: 500 }
    );
  }
}
