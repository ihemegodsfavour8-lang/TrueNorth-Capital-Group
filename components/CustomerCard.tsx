import { RefreshCw, Code, Copy } from "lucide-react";

interface CustomerCardProps {
  type: "connect" | "code";
}

export default function CustomerCard({ type }: CustomerCardProps) {
  if (type === "connect") {
    return (
      <div className="bg-[#f7f7f7] flex flex-col gap-4 p-6 rounded-xl overflow-hidden">
        <div className="bg-[rgba(30,30,30,0.08)] flex items-center justify-center w-12 h-12 rounded-xl">
          <RefreshCw className="w-6 h-6" />
        </div>
        <div className="flex flex-col gap-4">
          <div className="flex flex-col">
            <p className="font-semibold text-xl text-[#1e1e1e]">Customers list is not connected</p>
            <p className="font-medium text-base text-[#1e1e1e] opacity-50">
              Connect your customer list to unlock powerful insights
            </p>
          </div>
          <button className="bg-[#1e1e1e] text-[#f7f7f7] font-semibold text-sm px-3 py-2 rounded-md self-start">
            Connect Customers
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-[#f7f7f7] flex flex-col gap-4 p-6 rounded-xl overflow-hidden">
      <div className="bg-[rgba(30,30,30,0.08)] flex items-center justify-center w-12 h-12 rounded-xl">
        <Code className="w-6 h-6" />
      </div>
      <div className="flex flex-col gap-1">
        <p className="font-semibold text-xl text-[#1e1e1e]">Reveal people view at case studies.</p>
        <p className="font-medium text-base text-[#1e1e1e] opacity-50">
          Add this code to your homepage of your website.
        </p>
      </div>
      <div className="bg-[rgba(30,30,30,0.08)] p-3 rounded-lg relative flex-1 min-h-[120px] overflow-hidden">
        <pre className="font-mono text-sm text-[#1e1e1e] opacity-70 whitespace-pre-wrap break-all">
{`<script>
!function(key) {
  if (window.reb2b) return;
  window.reb2b = { loaded: true };
  var s = document.createElement("script");
  s.async = true;
  ...
}("ZQ6J2RHV5L6D");
</script>`}
        </pre>
        <button className="absolute bottom-2 right-2 bg-[#f7f7f7] flex items-center gap-2 px-3 py-1.5 rounded-md text-sm font-semibold">
          <Copy className="w-4 h-4" />
          Copy
        </button>
      </div>
    </div>
  );
}
