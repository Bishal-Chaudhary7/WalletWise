
"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  FiBell,
  FiChevronDown,
  FiLogOut,
  FiMenu,
  FiSearch,
  FiSettings,
  FiUser,
} from "react-icons/fi";
import toast from "react-hot-toast";

import api from "@/lib/axios";

interface HeaderProps {
  onMenuClick?: () => void;
}

export default function Header({ onMenuClick }: HeaderProps) {
  const router = useRouter();

  const [search, setSearch] = useState("");
  const [showProfile, setShowProfile] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  const profileRef = useRef<HTMLDivElement>(null);
  const notificationRef = useRef<HTMLDivElement>(null);

  // Close dropdowns when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      const target = event.target as Node;

      if (!profileRef.current?.contains(target)) {
        setShowProfile(false);
      }

      if (!notificationRef.current?.contains(target)) {
        setShowNotifications(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  // Logout
  const handleLogout = async () => {
    try {
      setLoggingOut(true);

      await api.post("/auth/logout");

      toast.success("Logged out successfully");

      router.replace("/login");
      router.refresh();
    } catch (error) {
      console.error("Logout failed:", error);
      toast.error("Unable to logout. Please try again.");
    } finally {
      setLoggingOut(false);
      // setShowProfile(false);
    }
  };

  

  return (
    <header className="sticky top-0 z-40 w-full border-b border-slate-200 bg-white/95 backdrop-blur-md">
      <div className="flex h-20 items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">

        {/* Left Section */}
        <div className="flex min-w-0 flex-1 items-center gap-4">

          {/* Mobile Menu */}
          <button
            onClick={onMenuClick}
            className="shrink-0 rounded-lg p-2 text-gray-600 transition hover:bg-gray-100 lg:hidden"
            aria-label="Open navigation menu"
          >
            <FiMenu size={23} />
          </button>

          {/* Search */}
          <div className="relative w-full max-w-xl">
            <FiSearch
              size={21}
              className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500"
            />

            <input
              type="text"
              placeholder="Search transactions..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="h-12 w-full rounded-full border border-slate-200 bg-slate-50/70 pl-12 pr-5 text-sm text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-500/10"
            />
          </div>
        </div>

        {/* Right Actions */}
        <div className="flex shrink-0 items-center gap-2 sm:gap-5">

          {/* Notifications */}
          <div className="relative" ref={notificationRef}>
            <button
              onClick={() => {
                setShowNotifications(!showNotifications);
                setShowProfile(false);
              }}
              className="relative flex h-11 w-11 items-center justify-center rounded-full text-slate-700 transition hover:bg-slate-100"
              aria-label="Notifications"
            >
              <FiBell size={22} />

              <span className="absolute right-2 top-2 h-2.5 w-2.5 rounded-full border-2 border-white bg-red-500" />
            </button>

            {showNotifications && (
              <div className="absolute right-0 top-14 z-50 w-72 rounded-xl border border-slate-200 bg-white p-4 shadow-xl">
                <h3 className="font-semibold text-slate-900">
                  Notifications
                </h3>

                <p className="mt-3 text-sm text-slate-500">
                  You're all caught up!
                </p>
              </div>
            )}
          </div>

          {/* Profile */}
          <div className="relative" ref={profileRef}>
            <button
              onClick={() => {
                setShowProfile(!showProfile);
                setShowNotifications(false);
              }}
              className="flex items-center gap-2 rounded-full p-1.5 transition hover:bg-slate-50 sm:gap-3"
            >
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-blue-600 text-sm font-semibold text-white">
                JD
              </div>

              <span className="hidden text-sm font-semibold text-slate-800 sm:block">
                John Doe
              </span>

              <FiChevronDown
                size={17}
                className={`hidden text-slate-500 transition sm:block ${
                  showProfile ? "rotate-180" : ""
                }`}
              />
            </button>

            {showProfile && (
              <div className="absolute right-0 top-14 z-50 w-52 overflow-hidden rounded-xl border border-slate-200 bg-white py-2 shadow-xl">

                <Link
                  href="/settings"
                  onClick={() => setShowProfile(false)}
                  className="flex w-full items-center gap-3 px-4 py-3 text-sm text-slate-600 transition hover:bg-slate-50"
                >
                  <FiUser size={17} />
                  My Profile
                </Link>

                <Link
                  href="/settings"
                  onClick={() => setShowProfile(false)}
                  className="flex w-full items-center gap-3 px-4 py-3 text-sm text-slate-600 transition hover:bg-slate-50"
                >
                  <FiSettings size={17} />
                  Settings
                </Link>

                <div className="my-1 border-t border-slate-100" />

                <button
                  onClick={handleLogout}
                  disabled={loggingOut}
                  className="flex w-full items-center gap-3 px-4 py-3 text-sm text-red-500 transition hover:bg-red-50 disabled:opacity-50"
                >
                  <FiLogOut size={17} />
                  {loggingOut ? "Logging out..." : "Logout"}
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
