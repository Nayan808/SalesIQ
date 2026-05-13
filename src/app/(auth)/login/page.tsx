import { Suspense } from "react";
import { LoginForm } from "@/components/auth/LoginForm";

export const metadata = { title: "Sign In — SalesIQ" };

export default function LoginPage() {
  return (
    <div className="w-full max-w-md">
      <div className="mb-8">
        <h2 className="text-3xl font-bold text-white">Welcome back</h2>
        <p className="text-gray-400 mt-2">Sign in to access your dashboard</p>
      </div>
      <Suspense>
        <LoginForm />
      </Suspense>
    </div>
  );
}
