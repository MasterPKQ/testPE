import { NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ all: string[] }> }
) {
  const cookieStore = await cookies();
  const token = cookieStore.get("token")?.value || null;

  // Lấy path từ dynamic segment
  const resolvedParams = await params;
  const path = resolvedParams.all?.join("/") || "";
  
  const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/${path}`, {
    method: "GET",
    headers: {
      Authorization: token ? `Bearer ${token}` : "",
      "Content-Type": "application/json",
    },
  });

  const data = await res.json();
  
  return NextResponse.json(data, { status: res.status });
}

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ all: string[] }> }
) {
  const cookieStore = await cookies();
  const token = cookieStore.get("token")?.value || null;
  
  const resolvedParams = await params;
  const path = resolvedParams.all?.join("/") || "";
  const body = await request.json();

  const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/${path}`, {
    method: "POST",
    headers: {
      Authorization: token ? `Bearer ${token}` : "",
      "Content-Type": "application/json",
    },
    body: JSON.stringify(body),
  });

  const data = await res.json();
  
  return NextResponse.json(data, { status: res.status });
}

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ all: string[] }> }
) {
  const cookieStore = await cookies();
  const token = cookieStore.get("token")?.value || null;
  
  const resolvedParams = await params;
  const path = resolvedParams.all?.join("/") || "";
  const body = await request.json();

  const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/${path}`, {
    method: "PUT",
    headers: {
      Authorization: token ? `Bearer ${token}` : "",
      "Content-Type": "application/json",
    },
    body: JSON.stringify(body),
  });

  const data = await res.json();
  
  return NextResponse.json(data, { status: res.status });
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ all: string[] }> }
) {
  const cookieStore = await cookies();
  const token = cookieStore.get("token")?.value || null;
  
  const resolvedParams = await params;
  const path = resolvedParams.all?.join("/") || "";

  const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/${path}`, {
    method: "DELETE",
    headers: {
      Authorization: token ? `Bearer ${token}` : "",
      "Content-Type": "application/json",
    },
  });

  const data = await res.json();
  
  return NextResponse.json(data, { status: res.status });
}

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ all: string[] }> }
) {
  const cookieStore = await cookies();
  const token = cookieStore.get("token")?.value || null;
  
  const resolvedParams = await params;
  const path = resolvedParams.all?.join("/") || "";
  const body = await request.json();

  const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/${path}`, {
    method: "PATCH",
    headers: {
      Authorization: token ? `Bearer ${token}` : "",
      "Content-Type": "application/json",
    },
    body: JSON.stringify(body),
  });

  const data = await res.json();
  
  return NextResponse.json(data, { status: res.status });
}

