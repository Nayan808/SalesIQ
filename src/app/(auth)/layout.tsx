import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import { authOptions } from "@/lib/auth";

export default async function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await getServerSession(authOptions);
  if (session) redirect("/dashboard");

  return (
    <div className="min-h-screen bg-gray-950 flex">
      {/* Left pane — branding */}
      <div className="hidden lg:flex lg:w-1/2 flex-col justify-between p-12 bg-gradient-to-br from-gray-900 via-indigo-950/30 to-gray-950 border-r border-gray-800">
        <div>
          <div className="flex items-center gap-2 mb-12">
            <div className="w-8 h-8 rounded-lg bg-indigo-600 flex items-center justify-center">
              <svg className="w-5 h-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
              </svg>
            </div>
            <span className="text-white font-bold text-xl">SalesIQ</span>
          </div>
          <h1 className="text-4xl font-bold text-white leading-tight mb-4">
            Real-time sales<br />
            <span className="text-indigo-400">intelligence</span>
          </h1>
          <p className="text-gray-400 text-lg leading-relaxed max-w-sm">
            Monitor live transactions, forecast next-day revenue, and segment your customers — all in one dashboard.
          </p>
        </div>

        <div className="grid grid-cols-2 gap-4">
          {[
            { label: "Live Orders / sec", value: "0.5" },
            { label: "Forecast Accuracy", value: "94%" },
            { label: "Regions Tracked", value: "4" },
            { label: "Latency", value: "<2s" },
          ].map((stat) => (
            <div key={stat.label} className="bg-gray-800/50 rounded-xl p-4 border border-gray-700/50">
              <p className="text-2xl font-bold text-indigo-400">{stat.value}</p>
              <p className="text-xs text-gray-500 mt-1">{stat.label}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Right pane — form */}
      <div className="flex-1 flex items-center justify-center p-8">
        {children}
      </div>
    </div>
  );
}
