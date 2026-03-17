"use client";

import React from "react";
import Link from "next/link";
import {
    BarChart,
    Grid,
    Edit3,
    Image as ImageIcon,
    Settings,
    HelpCircle,
} from "lucide-react";

type MainSidebarActiveItem = "Design" | "Editor" | "Assets" | "Data" | "Settings";

interface MainSidebarProps {
    activeItem?: MainSidebarActiveItem;
    avatarUrl?: string;
}

function NavItem({ icon, label, active = false }: { icon: React.ReactNode; label: string; active?: boolean }) {
    return (
        <a
            href="#"
            className={`flex flex-col items-center py-3 transition-colors rounded-lg w-full ${active
                ? "text-[#8b3dff] bg-white border border-[#e2e4e7] shadow-sm font-bold"
                : "text-[#5e6670] hover:text-[#111827] font-medium"
                }`}
        >
            {icon}
            <span className="text-[10px] mt-1">{label}</span>
        </a>
    );
}

export function MainSidebar({ activeItem = "Editor", avatarUrl }: MainSidebarProps) {
    const isActive = (label: MainSidebarActiveItem) => activeItem === label;

    return (
        <aside className="w-[72px] border-r border-[#e2e4e7] flex flex-col items-center py-4 gap-4 bg-[#f4f5f7] z-30">
            <div className="mb-4">
                <Link href="/" className="w-12 h-12 rounded-lg flex items-center justify-center overflow-hidden">
                    <img
                        src="/images/logo.png"
                        alt="Logo"
                        className="w-12 h-12 object-contain"
                    />
                </Link>
            </div>
            <nav className="flex flex-col gap-2 w-full px-2">
                <NavItem icon={<Grid size={24} />} label="Design" active={isActive("Design")} />
                <NavItem icon={<Edit3 size={24} />} label="Editor" active={isActive("Editor")} />
                <NavItem icon={<ImageIcon size={24} />} label="Assets" active={isActive("Assets")} />
                <NavItem icon={<BarChart size={24} />} label="Data" active={isActive("Data")} />
                <NavItem icon={<Settings size={24} />} label="Settings" active={isActive("Settings")} />
            </nav>
            <div className="mt-auto flex flex-col gap-6 items-center pb-4">
                <div className="w-8 h-8 rounded-full border border-[#e2e4e7] flex items-center justify-center cursor-pointer hover:bg-white transition-colors">
                    <HelpCircle size={18} className="text-[#5e6670]" />
                </div>
                <img
                    alt="User Profile"
                    className="w-8 h-8 rounded-full object-cover border border-[#e2e4e7]"
                    src={avatarUrl ?? "https://lh3.googleusercontent.com/aida-public/AB6AXuCQ4_-ewXY3hhXT0vatzuXvqVY3kgtgXVvN7EX-rowGNKkY9PbMzu0NdKxm0P1uw0YlZ8WesVAS-21MTZTPepH8MLlgP9O1pLAZmAF8jJTv9Ed3EeMPc5f8LjRV1t6B7k4XHPsvgvYNNU7a_R17bxh2bMoFsUlsNz-leJI6tzCwQ2-jaQAVO85x3aUJi2g3kzD7VU6fmoPQzatdN0ARSNW1IEOeNx8LfM3p3WzpBkS1nXbNO6-e9ic9PuMlPWOZVy6erb3JWiK3npM"}
                />
            </div>
        </aside>
    );
}

