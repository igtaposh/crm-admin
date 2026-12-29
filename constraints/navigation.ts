import {
  LayoutDashboard,
  Building2,
  Users,
  UserRound,
  Settings,
} from "lucide-react";
export const links = [
  {
    title: "Dashboard",
    href: "/dashboard",
    icon: LayoutDashboard,
    section: "Overview",
  },
  {
    title: "Organizations",
    href: "/organizations",
    icon: Building2,
    section: "Platform management",
  },
  { title: "Users", href: "/users", icon: Users },
  {
    title: "Profile",
    href: "/profile",
    icon: UserRound,
    section: "Administration",
  },
  { title: "Settings", href: "/settings", icon: Settings },
];
