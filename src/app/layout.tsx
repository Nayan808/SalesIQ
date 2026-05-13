import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { AuthProvider } from "@/components/providers/AuthProvider";
import { Toaster } from "sonner";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "SalesIQ — Real-time Analytics",
  description: "Enterprise-grade real-time sales & inventory analytics platform",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="dark">
      <body className={inter.className}>
        <AuthProvider>
          {children}
          <Toaster
            theme="dark"
            position="bottom-right"
            toastOptions={{
              classNames: {
                toast: "bg-gray-900 border border-gray-800 text-white",
                title: "text-white font-semibold",
                description: "text-gray-400",
              },
            }}
          />
        </AuthProvider>
      </body>
    </html>
  );
}
