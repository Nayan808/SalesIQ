import { RegisterForm } from "@/components/auth/RegisterForm";

export const metadata = { title: "Create Account — SalesIQ" };

export default function RegisterPage() {
  return (
    <div className="w-full max-w-md">
      <div className="mb-8">
        <h2 className="text-3xl font-bold text-white">Create account</h2>
        <p className="text-gray-400 mt-2">Start monitoring your sales in real time</p>
      </div>
      <RegisterForm />
    </div>
  );
}
