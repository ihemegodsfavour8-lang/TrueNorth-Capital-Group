import * as React from "react";
import { Search, ChevronDown, Check, X, Info, Lock, Shield, Bell, MessageSquare, User, LogOut, PieChart, Briefcase, LineChart, FileText, CreditCard, BarChart, Settings, LayoutDashboard, Trash, Copy, Eye, EyeOff } from "lucide-react";
 

import Image from "next/image";

export const Icons = {
  logo: (props: React.ImgHTMLAttributes<HTMLImageElement>) => (
  <img
    src="/logo.png"
    alt="TrueNorth Capital Group"
    style={{ height: "150px", width: "auto" }}
    {...props}
  />
),
    search: Search,
    chevronDown: ChevronDown,
    check: Check,
    close: X,
    info: Info,
    lock: Lock,
    shield: Shield,
    bell: Bell,
    message: MessageSquare,
    user: User,
    logout: LogOut,
    pieChart: PieChart,
    briefcase: Briefcase,
    lineChart: LineChart,
    fileText: FileText,
    creditCard: CreditCard,
    barChart: BarChart,
    settings: Settings,
    layoutDashboard: LayoutDashboard,
    trash: Trash,
    copy: Copy,
    eye: Eye,
    eyeOff: EyeOff,
};
