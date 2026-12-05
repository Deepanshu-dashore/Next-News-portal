"use client";

import Link from "next/link";
import { Container } from "@/components/ui/Container";
import { useAuth } from "@/src/contexts/AuthContext";
import { FEATURE_FLAGS } from "@/src/lib/constants";
import { useEffect, useState } from "react";

export function TopBar() {
  const [mounted, setMounted] = useState(false);
  const { user } = useAuth();

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) return <div className="h-10 bg-[#111827]" />;

  const isStaff = user && ["admin", "editor", "author"].includes(user.role);

  return (
    <div className="bg-[#111827] text-white py-2 text-xs font-medium">
      <Container>
        <div className="flex justify-between items-center gap-4">
          <div className="flex items-center gap-6">
            <div className="flex items-center gap-2">
              <svg
                className="w-4 h-4 text-gray-400"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"
                />
              </svg>
              <span>
                {new Date().toLocaleDateString("en-IN", {
                  weekday: "long",
                  year: "numeric",
                  month: "long",
                  day: "numeric",
                })}
              </span>
            </div>
            <div className="hidden sm:flex items-center gap-2 text-gray-300">
              <svg
                className="w-4 h-4 text-red-400"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"
                />
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"
                />
              </svg>
              <span>Khandwa, M.P.</span>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <div className="hidden md:flex items-center gap-4 border-r border-gray-700 pr-4">
              <Link href="/archive" className="hover:text-red-400 transition-colors">
                News Archive
              </Link>
              {FEATURE_FLAGS.enableVideos && (
                <Link href="/videos" className="hover:text-red-400 transition-colors">
                  Video Bulletins
                </Link>
              )}
              <Link href="/contact" className="hover:text-red-400 transition-colors">
                Contact Desk
              </Link>
            </div>
            <div className="flex items-center gap-3">
              {user ? (
                <Link
                  href={isStaff ? "/dashboard" : "/"}
                  className="px-2.5 py-1 bg-red-600 hover:bg-red-700 text-white rounded text-[11px] font-bold uppercase tracking-wider transition-colors"
                >
                  {isStaff ? `Dashboard (${user.role === "author" ? "Journalist" : user.role})` : `Reader: ${user.name}`}
                </Link>
              ) : (
                <Link
                  href="/author-login"
                  className="px-2.5 py-1 bg-white/10 hover:bg-red-600 text-white rounded text-[11px] font-bold uppercase tracking-wider transition-colors"
                >
                  Journalist / Editor Login
                </Link>
              )}
            </div>
          </div>
        </div>
      </Container>
    </div>
  );
}
