import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { usersStore } from "@/lib/users-store";
import { registerSchema } from "@/lib/validations";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = registerSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.flatten().fieldErrors },
        { status: 400 }
      );
    }

    const { name, email, password } = parsed.data;

    if (usersStore.exists(email)) {
      return NextResponse.json(
        { error: { email: ["This email is already registered"] } },
        { status: 409 }
      );
    }

    // 12-round salt — OWASP minimum for bcrypt
    const hashedPassword = await bcrypt.hash(password, 12);
    const user = usersStore.create({ name, email, password: hashedPassword });

    return NextResponse.json(
      { message: "Account created successfully", id: user.id },
      { status: 201 }
    );
  } catch {
    return NextResponse.json(
      { error: { _form: ["Internal server error. Please try again."] } },
      { status: 500 }
    );
  }
}
