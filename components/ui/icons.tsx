import * as React from "react";
import { Search, ChevronDown, Check, X, Info, Lock, Shield, Bell, MessageSquare, User, LogOut, PieChart, Briefcase, LineChart, FileText, CreditCard, BarChart, Settings, LayoutDashboard, Trash, Copy, Eye, EyeOff } from "lucide-react";

export const Icons = {
    logo: (props: React.SVGProps<SVGSVGElement>) => (
        <svg
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 200 60"
            fill="none"
            className={props.className}
            {...props}
        >
            <path
                d="M30 15L15 45H22L30 28L38 45H45L30 15Z"
                fill="currentColor"
            />
            <path
                d="M40 25L45 15H55L45 35H35L40 25Z"
                fill="currentColor"
                opacity="0.8"
            />
        </svg>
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
