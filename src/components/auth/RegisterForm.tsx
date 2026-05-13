"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Eye, EyeOff, Check, X } from "lucide-react";
import { registerSchema, type RegisterInput } from "@/lib/validations";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";
import Link from "next/link";

// ── Password strength ─────────────────────────────────────────────────────────
const RULES = [
  { label: "At least 8 characters",     test: (p: string) => p.length >= 8 },
  { label: "One uppercase letter (A-Z)", test: (p: string) => /[A-Z]/.test(p) },
  { label: "One number (0-9)",           test: (p: string) => /[0-9]/.test(p) },
  { label: "One special character",      test: (p: string) => /[^A-Za-z0-9]/.test(p) },
];

function getStrength(password: string) {
  const passed = RULES.filter((r) => r.test(password)).length;
  if (passed <= 1) return { level: 0, label: "Weak",   color: "bg-red-500"    };
  if (passed === 2) return { level: 1, label: "Fair",   color: "bg-amber-500"  };
  if (passed === 3) return { level: 2, label: "Good",   color: "bg-yellow-400" };
  return            { level: 3, label: "Strong", color: "bg-green-500"  };
}

// ─────────────────────────────────────────────────────────────────────────────

export function RegisterForm() {
  const router = useRouter();
  const [serverError, setServerError] = useState<string | null>(null);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm]   = useState(false);

  const {
    register,
    handleSubmit,
    control,
    formState: { errors, isSubmitting },
  } = useForm<RegisterInput>({ resolver: zodResolver(registerSchema), mode: "onChange" });

  const passwordValue = useWatch({ control, name: "password", defaultValue: "" });
  const strength = getStrength(passwordValue ?? "");

  const onSubmit = async (data: RegisterInput) => {
    setServerError(null);
    const res = await fetch("/api/auth/register", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });

    const json = await res.json();

    if (!res.ok) {
      const msg =
        json.error?._form?.[0] ??
        (Object.values(json.error ?? {}) as string[][])[0]?.[0] ??
        "Registration failed. Please try again.";
      setServerError(msg as string);
      return;
    }

    router.push("/login?registered=true");
  };

  const inputCls =
    "bg-gray-800/50 border-gray-700 text-white placeholder:text-gray-500 focus-visible:ring-indigo-500 pr-10";

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">

      {/* Name */}
      <div className="space-y-1.5">
        <Label htmlFor="name" className="text-gray-300">Full Name</Label>
        <Input
          id="name"
          placeholder="Arjun Sharma"
          autoComplete="name"
          className={cn(inputCls, errors.name && "border-red-500/60")}
          {...register("name")}
        />
        {errors.name && <p className="text-xs text-red-400">{errors.name.message}</p>}
      </div>

      {/* Email */}
      <div className="space-y-1.5">
        <Label htmlFor="email" className="text-gray-300">Email</Label>
        <Input
          id="email"
          type="email"
          placeholder="arjun@company.com"
          autoComplete="email"
          className={cn(inputCls, errors.email && "border-red-500/60")}
          {...register("email")}
        />
        {errors.email && <p className="text-xs text-red-400">{errors.email.message}</p>}
      </div>

      {/* Password */}
      <div className="space-y-1.5">
        <Label htmlFor="password" className="text-gray-300">Password</Label>
        <div className="relative">
          <Input
            id="password"
            type={showPassword ? "text" : "password"}
            placeholder="Create a strong password"
            autoComplete="new-password"
            className={cn(inputCls, errors.password && "border-red-500/60")}
            {...register("password")}
          />
          <button
            type="button"
            onClick={() => setShowPassword((v) => !v)}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-300 transition-colors"
            tabIndex={-1}
          >
            {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
          </button>
        </div>

        {/* Strength bar */}
        {(passwordValue?.length ?? 0) > 0 && (
          <div className="space-y-2 mt-2">
            <div className="flex gap-1">
              {[0, 1, 2, 3].map((i) => (
                <div
                  key={i}
                  className={cn(
                    "h-1 flex-1 rounded-full transition-all duration-300",
                    i <= strength.level ? strength.color : "bg-gray-700"
                  )}
                />
              ))}
              <span className={cn(
                "text-xs font-medium ml-2 transition-colors",
                strength.level === 3 ? "text-green-400" :
                strength.level === 2 ? "text-yellow-400" :
                strength.level === 1 ? "text-amber-400" : "text-red-400"
              )}>
                {strength.label}
              </span>
            </div>

            {/* Rule checklist */}
            <ul className="space-y-1">
              {RULES.map((rule) => {
                const ok = rule.test(passwordValue ?? "");
                return (
                  <li key={rule.label} className="flex items-center gap-2 text-xs">
                    {ok
                      ? <Check className="w-3 h-3 text-green-400 flex-shrink-0" />
                      : <X    className="w-3 h-3 text-gray-600 flex-shrink-0" />
                    }
                    <span className={ok ? "text-gray-400" : "text-gray-600"}>
                      {rule.label}
                    </span>
                  </li>
                );
              })}
            </ul>
          </div>
        )}

        {errors.password && !(passwordValue?.length) && (
          <p className="text-xs text-red-400">{errors.password.message}</p>
        )}
      </div>

      {/* Confirm password */}
      <div className="space-y-1.5">
        <Label htmlFor="confirmPassword" className="text-gray-300">Confirm Password</Label>
        <div className="relative">
          <Input
            id="confirmPassword"
            type={showConfirm ? "text" : "password"}
            placeholder="Re-enter your password"
            autoComplete="new-password"
            className={cn(inputCls, errors.confirmPassword && "border-red-500/60")}
            {...register("confirmPassword")}
          />
          <button
            type="button"
            onClick={() => setShowConfirm((v) => !v)}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-300 transition-colors"
            tabIndex={-1}
          >
            {showConfirm ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
          </button>
        </div>
        {errors.confirmPassword && (
          <p className="text-xs text-red-400">{errors.confirmPassword.message}</p>
        )}
      </div>

      {/* Server error */}
      {serverError && (
        <div className="rounded-lg bg-red-500/10 border border-red-500/20 p-3 text-sm text-red-400">
          {serverError}
        </div>
      )}

      <Button
        type="submit"
        className="w-full bg-indigo-600 hover:bg-indigo-500 text-white font-semibold h-11 mt-2"
        disabled={isSubmitting}
      >
        {isSubmitting ? "Creating account…" : "Create Account"}
      </Button>

      <p className="text-center text-sm text-gray-500">
        Already have an account?{" "}
        <Link href="/login" className="text-indigo-400 hover:text-indigo-300 font-medium">
          Sign in
        </Link>
      </p>
    </form>
  );
}
