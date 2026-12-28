import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getSessionCookieName, signSession, verifyPassword, type UserRole } from "@/lib/auth";

const loginSchema = z.object({
  email: z.string().min(1),
  password: z.string().min(1),
});

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = loginSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Please enter username/email and password" }, { status: 400 });
    }

    const inputId = parsed.data.email.toLowerCase().trim();
    const inputPass = parsed.data.password;

    // Simple dev shortcut requested for Phase 1 review
    let user = null;
    if (inputId === "adminlogin" && inputPass === "1234") {
      user = await prisma.user.findFirst({ where: { role: "SUPER_ADMIN", isActive: true } });
    } else {
      const candidate = await prisma.user.findUnique({ where: { email: inputId } });
      if (candidate && candidate.isActive && verifyPassword(inputPass, candidate.passwordHash)) {
        user = candidate;
      }
    }

    if (!user) {
      return NextResponse.json({ error: "Invalid credentials" }, { status: 401 });
    }

    const token = signSession({
      userId: user.id,
      email: user.email,
      name: user.name,
      role: user.role as UserRole,
    });

    const res = NextResponse.json({
      user: { id: user.id, email: user.email, name: user.name, role: user.role, department: user.department },
    });

    res.cookies.set(getSessionCookieName(), token, {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: 60 * 60 * 24 * 7,
    });

    return res;
  } catch (err) {
    console.error("Login error:", err);
    return NextResponse.json({ error: "Authentication failed" }, { status: 500 });
  }
}
