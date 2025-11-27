import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { ThemeProvider } from "@/components/theme-provider"
import Header from "@/components/header";
import Footer from "@/components/footer";
import { Toaster } from "@/components/ui/sonner";
import AppProvider from "./app-provider";
import { cookies } from "next/headers";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Resume Builder",
  description: "Get started with building your professional resume easily",
};


export default async function RootLayout({
  children
}: Readonly<{
  children: React.ReactNode;
}>) {

  const cookieStore = cookies();
  const token = (await cookieStore).get('token')?.value;

  let userInfo = null;
  
  if (token) {
    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/users/myInfo`, {
        method: 'GET',
        headers: {
          "Authorization": `Bearer ${token}`,
          "Content-Type": "application/json",
        }
      });
      
      if (res.ok) {
        const data = await res.json();
        userInfo = data.result;
      }
    } catch (error) {
      // Nếu có lỗi, userInfo sẽ là null và trang vẫn hoạt động bình thường
      console.error('Failed to fetch user info:', error);
    }
  }

  return (
    <html lang="en" suppressHydrationWarning>
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased`}
      >
        <ThemeProvider
            attribute="class"
            defaultTheme="system"
            enableSystem
            disableTransitionOnChange
          >
          

          <AppProvider initialToken={token} initialUserInfo={userInfo}>
            {/* Đây là header */}
            <Header/>
            {children}
            <Toaster position="top-right" richColors />
            {/* Đây là footer */}
            <Footer/>
          </AppProvider>
          
        </ThemeProvider>
        <div>
        </div>
      </body>
    </html>
  );
}