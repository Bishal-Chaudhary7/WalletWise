"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import {
  FiGrid,
  FiCreditCard,
  FiTag,
  FiUsers,
  FiShare2,
  FiRepeat,
  FiBarChart2,
  FiSettings,
  FiLogOut,
  FiChevronLeft,
  FiChevronRight,
  FiX,
  FiDollarSign,
} from "react-icons/fi";

import api from "@/lib/axios";
import toast from "react-hot-toast";

interface SidebarProps {
  mobileOpen?: boolean;
  onClose?: () => void;
}

const menuItems = [
  {
    title: "OVERVIEW",
    items: [
      {
        name: "Dashboard",
        href: "/dashboard",
        icon: FiGrid,
      },
    ],
  },
  {
    title: "FINANCES",
    items: [
      {
        name: "Transactions",
        href: "/transactions",
        icon: FiCreditCard,
      },
      {
        name: "Categories",
        href: "/categories",
        icon: FiTag,
      },
      {
        name: "Shared Expenses",
        href: "/shared-expenses",
        icon: FiShare2,
      },
      {
        name: "Settlements",
        href: "/settlements",
        icon: FiRepeat,
      },
    ],
  },
  {
    title: "MANAGEMENT",
    items: [
      {
        name: "Groups",
        href: "/groups",
        icon: FiUsers,
      },
      {
        name: "Reports",
        href: "/reports",
        icon: FiBarChart2,
      },
    ],
  },
];

export default function Sidebar({ mobileOpen = false, onClose }: SidebarProps) {
  const pathname = usePathname();
  const router = useRouter();

  const [collapsed, setCollapsed] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  const isActive = (href: string) => {
    if (href === "/dashboard") {
      return pathname === href;
    }

    return pathname === href || pathname.startsWith(`${href}/`);
  };

  const handleLogout = async () => {
    try {
      setLoggingOut(true);

      await api.post("/auth/logout");
      toast.success("Logged out successfully");
      router.replace("/login");
      router.refresh();
    } catch (error) {
      console.error("Logout failed:", error);
    } finally {
      setLoggingOut(false);
    }
  };

  return (
    <>
      {mobileOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/50 lg:hidden"
          onClick={onClose}
        />
      )}

      <aside
        className={`
          fixed left-0 top-0 z-50 flex h-screen flex-col
          border-r border-gray-200 bg-white
          transition-all duration-300
          ${collapsed ? "w-[85px]" : "w-[260px]"}
          ${mobileOpen ? "translate-x-0" : "-translate-x-full"}
          lg:translate-x-0
        `}
      >
        {/* Logo */}
        <div className="flex h-[75px] items-center justify-between border-b border-gray-100 px-5">
          <Link
            href="/dashboard"
            className="flex items-center gap-3 overflow-hidden"
          >
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-indigo-600 text-white">
              <FiDollarSign size={23} />
            </div>

            {!collapsed && (
              <span className="whitespace-nowrap text-xl font-bold text-gray-900">
                Wallet<span className="text-indigo-600">Wise</span>
              </span>
            )}
          </Link>

          <button
            onClick={() => {
              if (mobileOpen) {
                onClose?.();
              } else {
                setCollapsed(!collapsed);
              }
            }}
            className="rounded-lg p-2 text-gray-500 hover:bg-gray-100"
          >
            {mobileOpen ? (
              <FiX size={19} />
            ) : collapsed ? (
              <FiChevronRight size={19} />
            ) : (
              <FiChevronLeft size={19} />
            )}
          </button>
        </div>

        {/* Navigation */}
        <nav className="flex-1 space-y-7 overflow-y-auto px-3 py-7">
          {menuItems.map((section) => (
            <div key={section.title}>
              {!collapsed && (
                <p className="mb-3 px-3 text-[11px] font-semibold tracking-widest text-gray-400">
                  {section.title}
                </p>
              )}

              <div className="space-y-1">
                {section.items.map((item) => {
                  const Icon = item.icon;
                  const active = isActive(item.href);

                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      onClick={onClose}
                      title={collapsed ? item.name : undefined}
                      className={`
                        flex items-center gap-3 rounded-xl px-3 py-3
                        text-sm font-medium transition-all
                        ${
                          active
                            ? "bg-indigo-50 text-indigo-600"
                            : "text-gray-500 hover:bg-gray-50 hover:text-gray-900"
                        }
                        ${collapsed ? "justify-center" : ""}
                      `}
                    >
                      <Icon size={20} className="shrink-0" />

                      {!collapsed && (
                        <span className="whitespace-nowrap">{item.name}</span>
                      )}

                      {active && !collapsed && (
                        <span className="ml-auto h-2 w-2 rounded-full bg-indigo-600" />
                      )}
                    </Link>
                  );
                })}
              </div>
            </div>
          ))}

          {/* Preferences */}
          <div>
            {!collapsed && (
              <p className="mb-3 px-3 text-[11px] font-semibold tracking-widest text-gray-400">
                PREFERENCES
              </p>
            )}

            <Link
              href="/settings"
              onClick={onClose}
              title={collapsed ? "Settings" : undefined}
              className={`
                flex items-center gap-3 rounded-xl px-3 py-3
                text-sm font-medium transition-all
                ${
                  isActive("/settings")
                    ? "bg-indigo-50 text-indigo-600"
                    : "text-gray-500 hover:bg-gray-50 hover:text-gray-900"
                }
                ${collapsed ? "justify-center" : ""}
              `}
            >
              <FiSettings size={20} />

              {!collapsed && <span>Settings</span>}
            </Link>
          </div>
        </nav>

        {/* Bottom section */}
        <div className="border-t border-gray-100 p-3">
          <button
            onClick={handleLogout}
            disabled={loggingOut}
            title={collapsed ? "Logout" : undefined}
            className={`
              flex w-full items-center gap-3 rounded-xl px-3 py-3
              text-sm font-medium text-red-500 transition-colors
              hover:bg-red-50 disabled:opacity-50
              ${collapsed ? "justify-center" : ""}
            `}
          >
            <FiLogOut size={20} />

            {!collapsed && (
              <span>{loggingOut ? "Logging out..." : "Logout"}</span>
            )}
          </button>
        </div>
      </aside>
    </>
  );
}
