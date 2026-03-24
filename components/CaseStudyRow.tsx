import { ArrowUpRight, Eye, MousePointerClick } from "lucide-react";
import Image from "next/image";

interface CaseStudyRowProps {
  name: string;
  date: string;
  logoUrl?: string;
  views?: number;
  clicks?: number;
}

export default function CaseStudyRow({
  name,
  date,
  logoUrl,
  views = 1535,
  clicks = 34
}: CaseStudyRowProps) {
  return (
    <div className="bg-[#f7f7f7] hover:bg-[#efefef] transition-colors flex items-center gap-4 h-[72px] px-4 rounded-xl cursor-default group">
      <div className="flex items-center gap-3 flex-1 min-w-0">
        {logoUrl ? (
          <Image
            src={logoUrl}
            alt={name}
            width={40}
            height={40}
            unoptimized
            className="w-10 h-10 rounded-full object-cover opacity-50 grayscale group-hover:grayscale-0 group-hover:opacity-100 transition-all"
          />
        ) : (
          <div className="w-10 h-10 rounded-full bg-[#e0e0e0] flex items-center justify-center font-semibold text-sm text-[#1e1e1e]/40">
            {name.charAt(0)}
          </div>
        )}
        <div className="flex flex-col gap-0.5">
          <p className="font-semibold text-sm text-[#1e1e1e] leading-none">{name}</p>
          <p className="font-medium text-xs text-[#1e1e1e] opacity-40 leading-none">{date}</p>
        </div>
      </div>

      <div className="flex items-center gap-6 mr-4 opacity-40 group-hover:opacity-100 transition-opacity">
        <div className="flex items-center gap-1.5 text-xs font-semibold text-[#1e1e1e]">
          <Eye className="w-3.5 h-3.5" />
          {views.toLocaleString()}
        </div>
        <div className="flex items-center gap-1.5 text-xs font-semibold text-[#1e1e1e]">
          <MousePointerClick className="w-3.5 h-3.5" />
          {clicks.toLocaleString()}
        </div>
      </div>

      <button className="bg-white border border-black/5 flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-semibold text-[#1e1e1e]/60 hover:text-[#1e1e1e] transition-colors">
        View Details
        <ArrowUpRight className="w-3.5 h-3.5" />
      </button>
    </div>
  );
}
