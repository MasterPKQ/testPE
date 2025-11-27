"use client";
import {
    Navbar,
    NavBody,
    NavItems,
    MobileNav,
    NavbarLogo,
    NavbarButton,
    MobileNavHeader,
    MobileNavToggle,
    MobileNavMenu,
} from "@/components/ui/resizable-navbar";
import { useState } from "react";
import { ModeToggle } from "./mode-toggle";
import { useAppContext } from "@/app/app-provider";
import { UserAvt } from "./user-avt";

export function NavbarDemo() {
    const navItems = [
        {
            name: "Home",
            link: "/#",
        },
        {
            name: "Create Resume",
            link: "/templates",
        },
        {
            name: "Create Resume With AI",
            link: "/resume/ai-resume",
        },
    ];

    const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

    // Kiểm tra đăng nhập và hiển thị nút tương ứng
    const token = useAppContext().token

    return (
        <div className="border-solid border-b border-neutral-200 dark:border-neutral-700">
            <Navbar>
                {/* * FIX 1: Thêm 'hidden md:flex' để chỉ hiển thị NavBody trên desktop
                  * Thêm 'items-center' để căn giữa các item theo chiều dọc
                */}
                <NavBody className="hidden md:flex items-center">
                    <NavbarLogo />
                    <NavItems items={navItems} className={"gap-4"} />
                    
                    {/* * FIX 2: Gộp tất cả các item bên phải (nút + toggle)
                      * vào một div cha duy nhất và đặt 'ml-auto' tại đây.
                    */}
                    <div className="ml-auto flex items-center gap-4 z-20">
                        {token ? (
                            <div className="flex gap-2">
                                <UserAvt />
                            </div>
                        ):(
                            <div className="flex gap-2">
                                <NavbarButton href="/register">Register</NavbarButton>
                                <NavbarButton href="/login">Login</NavbarButton>
                            </div>
                        )}
                        <div>
                            <ModeToggle/>
                        </div>
                    </div>
                </NavBody>


                {/* * FIX 3: Thêm 'md:hidden' để ẩn toàn bộ MobileNav trên desktop
                */}
                <MobileNav className="md:hidden">
                    <MobileNavHeader>
                        <NavbarLogo />
                        <MobileNavToggle
                            isOpen={isMobileMenuOpen}
                            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                        />
                    </MobileNavHeader>

                    <MobileNavMenu
                        isOpen={isMobileMenuOpen}
                        onClose={() => setIsMobileMenuOpen(false)}
                    >
                        {navItems.map((item, idx) => (
                            <a
                                key={`mobile-link-${idx}`}
                                href={item.link}
                                onClick={() => setIsMobileMenuOpen(false)}
                                className="relative text-neutral-600 dark:text-neutral-300"
                            >
                                <span className="block">{item.name}</span>
                            </a>
                        ))}
                        
                        {/* Cập nhật: Thêm nút Register cho đồng bộ */}
                        <div className="flex w-full flex-col gap-4 relative z-20">
                            <NavbarButton
                                href="/register"
                                onClick={() => setIsMobileMenuOpen(false)}
                                variant="secondary" // Giả sử bạn có variant này, hoặc đổi thành 'primary'
                                className="w-full"
                            >
                                Register
                            </NavbarButton>
                            <NavbarButton
                                href="/login"
                                onClick={() => setIsMobileMenuOpen(false)}
                                variant="primary"
                                className="w-full"
                            >
                                Login
                            </NavbarButton>
                            <ModeToggle />
                        </div>
                    </MobileNavMenu>
                </MobileNav>
            </Navbar>
        </div>
    );
}