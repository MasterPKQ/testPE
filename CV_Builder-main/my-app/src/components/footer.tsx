"use client";

import React from 'react';
import { IconBrandLinkedin, IconBrandTwitter, IconBrandGithub } from '@tabler/icons-react';

// Bạn có thể thay đổi logo/tên "CVBuilder" 
// thành component NavbarLogo của bạn nếu muốn
const Logo = () => (
    <h2 className="text-2xl font-bold text-black dark:text-white">
        CVBuilder
    </h2>
);

export default function Footer() {
    // Lấy các link từ navbar của bạn và thêm các link khác
    const productLinks = [
        { name: "Create Resume", href: "/resume/create-resume" },
        { name: "AI Resume", href: "/resume/ai-resume" },
        { name: "CV Templates", href: "/templates" },
        { name: "Pricing", href: "/pricing" },
    ];

    const companyLinks = [
        { name: "About Us", href: "/about" },
        { name: "Blog (Career Advice)", href: "/blog" },
        { name: "Contact Us", href: "/contact" },
    ];

    const legalLinks = [
        { name: "Privacy Policy", href: "/privacy" },
        { name: "Terms of Service", href: "/terms" },
    ];

    const socialLinks = [
        { name: "Twitter", icon: IconBrandTwitter, href: "#" },
        { name: "LinkedIn", icon: IconBrandLinkedin, href: "#" },
        { name: "GitHub", icon: IconBrandGithub, href: "#" },
    ];

    return (
        <footer className="bg-gray-50 dark:bg-neutral-900 border-t border-neutral-200 dark:border-neutral-700">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
                    
                    {/* 1. Cột Branding/Logo */}
                    <div className="mb-6 md:mb-0 lg:col-span-1">
                        <Logo />
                        <p className="text-neutral-600 dark:text-neutral-300 mt-3 text-sm">
                            Build your professional CV in minutes.
                        </p>
                    </div>

                    {/* 2. Cột Product Links */}
                    <div>
                        <h3 className="text-sm font-semibold text-neutral-800 dark:text-neutral-200 tracking-wider uppercase">
                            Product
                        </h3>
                        <ul className="mt-4 space-y-3">
                            {productLinks.map((link) => (
                                <li key={link.name}>
                                    <a 
                                        href={link.href} 
                                        className="text-base text-neutral-600 dark:text-neutral-300 hover:text-black dark:hover:text-white transition-colors duration-200"
                                    >
                                        {link.name}
                                    </a>
                                </li>
                            ))}
                        </ul>
                    </div>

                    {/* 3. Cột Company Links */}
                    <div>
                        <h3 className="text-sm font-semibold text-neutral-800 dark:text-neutral-200 tracking-wider uppercase">
                            Company
                        </h3>
                        <ul className="mt-4 space-y-3">
                            {companyLinks.map((link) => (
                                <li key={link.name}>
                                    <a 
                                        href={link.href} 
                                        className="text-base text-neutral-600 dark:text-neutral-300 hover:text-black dark:hover:text-white transition-colors duration-200"
                                    >
                                        {link.name}
                                    </a>
                                </li>
                            ))}
                        </ul>
                    </div>

                    {/* 4. Cột Legal Links */}
                    <div>
                        <h3 className="text-sm font-semibold text-neutral-800 dark:text-neutral-200 tracking-wider uppercase">
                            Legal
                        </h3>
                        <ul className="mt-4 space-y-3">
                            {legalLinks.map((link) => (
                                <li key={link.name}>
                                    <a 
                                        href={link.href} 
                                        className="text-base text-neutral-600 dark:text-neutral-300 hover:text-black dark:hover:text-white transition-colors duration-200"
                                    >
                                        {link.name}
                                    </a>
                                </li>
                            ))}
                        </ul>
                    </div>
                </div>

                {/* Thanh ngang dưới cùng: Copyright & Socials */}
                <div className="mt-12 pt-8 border-t border-neutral-200 dark:border-neutral-700 flex flex-col sm:flex-row justify-between items-center">
                    <p className="text-sm text-neutral-500 dark:text-neutral-400 order-2 sm:order-1 mt-4 sm:mt-0">
                        © {new Date().getFullYear()} CVBuilder. All rights reserved.
                    </p>
                    <div className="flex space-x-6 order-1 sm:order-2">
                        {socialLinks.map((link) => (
                            <a 
                                key={link.name} 
                                href={link.href} 
                                className="text-neutral-500 hover:text-neutral-800 dark:hover:text-neutral-200 transition-colors duration-200"
                                aria-label={link.name}
                            >
                                <link.icon size={20} />
                            </a>
                        ))}
                    </div>
                </div>
            </div>
        </footer>
    );
}