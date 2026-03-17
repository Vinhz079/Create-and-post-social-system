"use client";

import { useState } from "react";
import Image from "next/image";

import SignInForm from "@/components/sign-in-form";
import SignUpForm from "@/components/sign-up-form";
import { MagicCard } from "@/components/ui/magic-card";

export default function LoginPage() {
  const [mode, setMode] = useState<"signin" | "signup">("signin");

  return (
    <div className="min-h-svh flex bg-background text-foreground relative">
      {/* Fade mềm giữa ảnh nền và khu vực form trắng */}
      <div className="pointer-events-none absolute inset-y-0 left-1/2 w-12 -translate-x-1/2 bg-gradient-to-r from-transparent via-white/80 to-white dark:via-background/60 dark:to-background z-10 hidden lg:block" />
      {/* Left side illustration (desktop only) */}
      <div className="hidden lg:flex lg:w-1/2 relative overflow-hidden items-center justify-center p-12">
        {/* Background image + dark overlay */}
        <div className="absolute inset-0 z-0">
          <div
            className="w-full h-full bg-cover bg-center"
            aria-hidden="true"
            style={{
              backgroundImage: "url('/images/login-bg.jpg')",
            }}
          />
          {/* <div className="absolute inset-0 bg-black/10" aria-hidden="true" /> */}
        </div>

        {/* Glass overlay content */}
        <div className="relative z-10 bg-white/5 border border-white/20 rounded-xl px-10 py-8 backdrop-blur-xl shadow-2xl max-w-lg text-white">
          <div className="flex items-center gap-3 text-white mb-8">
            <div className="relative h-10 w-10">
              <Image
                src="/images/logo-black.png"
                alt="Logo thương hiệu"
                fill
                className="object-contain"
                priority
              />
            </div>
            <h2 className="text-2xl font-semibold tracking-tight font-sans">
              SOCIALIZ
            </h2>
          </div>

          <h1 className="text-white text-4xl font-bold leading-tight mb-4">
            "Sự tối giản là tinh hoa của sự hiện đại."
          </h1>
          <p className="text-white/80 text-lg">
            Khám phá không gian sáng tạo vô tận cùng giải pháp quản lý tiên tiến nhất.
          </p>
        </div>
      </div>

      {/* Right side: auth panel */}
      <div className="w-full lg:w-1/2 flex flex-col justify-center items-center px-4 sm:px-6 py-10 lg:py-12">
        <div className="w-full max-w-md">
          {/* Mobile logo */}
          <div className="lg:hidden flex justify-center mb-8">
            <div className="flex items-center gap-3">
              <div className="size-8 inline-flex items-center justify-center rounded-xl bg-primary/10 text-primary">
                <svg
                  viewBox="0 0 48 48"
                  xmlns="http://www.w3.org/2000/svg"
                  className="w-6 h-6"
                  aria-hidden="true"
                >
                  <path d="M42.4379 44C42.4379 44 36.0744 33.9038 41.1692 24C46.8624 12.9336 42.2078 4 42.2078 4L7.01134 4C7.01134 4 11.6577 12.932 5.96912 23.9969C0.876273 33.9029 7.27094 44 7.27094 44L42.4379 44Z" />
                </svg>
              </div>
              <span className="text-lg font-semibold">THƯƠNG HIỆU</span>
            </div>
          </div>

          <MagicCard 
          className="mt-6 rounded-2xl"
          gradientColor="#ffffff"
          gradientOpacity={0.18}
          gradientSize={260}
          gradientFrom="#3B82F6"
          gradientTo="#8b3dff"
          >
            {/* <div className="bg-card/80 backdrop-blur-sm rounded-2xl shadow-sm"> */}
              {mode === "signin" ? (
                <SignInForm onSwitchToSignUp={() => setMode("signup")} />
              ) : (
                <SignUpForm onSwitchToSignIn={() => setMode("signin")} />
              )}
            {/* </div> */}
          </MagicCard>

        </div>
      </div>
    </div>
  );
}

