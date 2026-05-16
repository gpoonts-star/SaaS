import type { UserRole } from "@/lib/types";
import {
  Building2,
  GraduationCap,
  LayoutDashboard,
  School,
  Settings,
  Users,
  BookOpen,
  BarChart3,
  Zap,
  Gamepad2,
  Bot,
  Trophy,
  Flame,
  Radio,
  ClipboardList,
  UserCog,
  Globe,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";

export const ROLE_LABELS: Record<UserRole, string> = {
  super_admin: "Super Admin",
  tenant_admin: "School Director",
  teacher: "Teacher",
  student: "Student",
};

export const ROLE_DESCRIPTIONS: Record<UserRole, string> = {
  super_admin: "Enterprise platform management",
  tenant_admin: "School administration",
  teacher: "Classroom & live sessions",
  student: "Learning & progress",
};

export type NavItem = {
  title: string;
  href: string;
  icon: LucideIcon;
  badge?: string;
};

export const ROLE_NAV: Record<UserRole, NavItem[]> = {
  super_admin: [
    { title: "Overview", href: "/dashboard", icon: LayoutDashboard },
    { title: "Students", href: "/dashboard/students", icon: GraduationCap },
    { title: "Partner Schools", href: "/dashboard/schools", icon: Building2 },
    { title: "Platform Analytics", href: "/dashboard/analytics", icon: BarChart3 },
    { title: "Global Users", href: "/dashboard/users", icon: Users },
    { title: "Settings", href: "/dashboard/settings", icon: Settings },
  ],
  tenant_admin: [
    { title: "School Overview", href: "/dashboard", icon: School },
    { title: "Teachers", href: "/dashboard/teachers", icon: UserCog },
    { title: "Students", href: "/dashboard/students", icon: GraduationCap },
    { title: "Reports", href: "/dashboard/reports", icon: BarChart3 },
    { title: "Settings", href: "/dashboard/settings", icon: Settings },
  ],
  teacher: [
    { title: "Control Panel", href: "/dashboard", icon: LayoutDashboard },
    { title: "Students", href: "/dashboard/students", icon: GraduationCap },
    { title: "Classrooms", href: "/dashboard/classrooms", icon: BookOpen },
    { title: "Student Lists", href: "/dashboard/roster", icon: ClipboardList },
    { title: "Live Quiz", href: "/dashboard/live-quiz", icon: Radio, badge: "Live" },
    { title: "Settings", href: "/dashboard/settings", icon: Settings },
  ],
  student: [
    { title: "My Hub", href: "/dashboard", icon: Zap },
    { title: "Language Games", href: "/dashboard/games", icon: Gamepad2 },
    { title: "Robotics Lab", href: "/dashboard/robotics", icon: Bot },
    { title: "Achievements", href: "/dashboard/achievements", icon: Trophy },
    { title: "Profile", href: "/dashboard/profile", icon: GraduationCap },
  ],
};

export const ROLE_THEME: Record<UserRole, { label: string }> = {
  super_admin: { label: "Enterprise" },
  tenant_admin: { label: "School" },
  teacher: { label: "Instructor" },
  student: { label: "Learner" },
};

export const ALL_ROLES: UserRole[] = [
  "super_admin",
  "tenant_admin",
  "teacher",
  "student",
];

export const MOCK_SCHOOLS = [
  { id: "1", name: "Lincoln Academy", region: "North America", students: 1240, status: "active" },
  { id: "2", name: "Tokyo International", region: "Asia Pacific", students: 890, status: "active" },
  { id: "3", name: "Berlin STEM School", region: "Europe", students: 654, status: "active" },
  { id: "4", name: "São Paulo Colégio", region: "South America", students: 1102, status: "pending" },
];

export const MOCK_TEACHERS = [
  { name: "Dr. Sarah Chen", subject: "Robotics", classes: 4 },
  { name: "Marcus Webb", subject: "Languages", classes: 6 },
  { name: "Elena Rossi", subject: "STEM", classes: 3 },
];

export const MOCK_CLASSROOMS = [
  { name: "Robotics 101", students: 28, nextSession: "Today 2:00 PM" },
  { name: "Spanish Beginners", students: 32, nextSession: "Tomorrow 9:00 AM" },
  { name: "Advanced Coding", students: 18, nextSession: "Mon 11:00 AM" },
];
