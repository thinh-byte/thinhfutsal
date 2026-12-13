import { NextRequest, NextResponse } from "next/server";
import {
  createSessionToken,
  hashPassword,
  SESSION_COOKIE_NAME,
} from "@/lib/auth";
import { getDb } from "@/lib/db";
import type { UserRole } from "@/lib/types";

export async function GET(request: NextRequest) {
  const code = request.nextUrl.searchParams.get("code");
  const origin = request.nextUrl.origin;
  const clientId = process.env.GOOGLE_CLIENT_ID;
  const clientSecret = process.env.GOOGLE_CLIENT_SECRET;

  if (!code || !clientId || !clientSecret) {
    return NextResponse.redirect(
      new URL("/login?error=google_not_configured", origin)
    );
  }

  try {
    const tokenRes = await fetch("https://oauth2.googleapis.com/token", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        code,
        client_id: clientId,
        client_secret: clientSecret,
        redirect_uri: `${origin}/api/auth/google/callback`,
        grant_type: "authorization_code",
      }),
    });

    if (!tokenRes.ok) {
      return NextResponse.redirect(new URL("/login?error=google_failed", origin));
    }

    const tokenData = (await tokenRes.json()) as { access_token?: string };
    const userRes = await fetch(
      "https://www.googleapis.com/oauth2/v2/userinfo",
      {
        headers: { Authorization: `Bearer ${tokenData.access_token}` },
      }
    );

    if (!userRes.ok) {
      return NextResponse.redirect(new URL("/login?error=google_failed", origin));
    }

    const profile = (await userRes.json()) as {
      email?: string;
      name?: string;
    };
    const email = profile.email?.trim().toLowerCase();
    const name = profile.name?.trim() || "Google User";

    if (!email) {
      return NextResponse.redirect(new URL("/login?error=google_failed", origin));
    }

    const db = getDb();
    let user = db
      .prepare("SELECT id, name, email, role FROM users WHERE email = ?")
      .get(email) as
      | { id: number; name: string; email: string; role: UserRole }
      | undefined;

    if (!user) {
      const result = db
        .prepare(
          "INSERT INTO users (name, email, password_hash, role) VALUES (?, ?, ?, 'customer')"
        )
        .run(name, email, hashPassword(crypto.randomUUID()));
      user = {
        id: Number(result.lastInsertRowid),
        name,
        email,
        role: "customer",
      };
    }

    const token = createSessionToken(user);
    const response = NextResponse.redirect(new URL("/", origin));
    response.cookies.set(SESSION_COOKIE_NAME, token, {
      httpOnly: true,
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 60 * 24 * 7,
    });
    return response;
  } catch (error) {
    console.error("Google OAuth callback error:", error);
    return NextResponse.redirect(new URL("/login?error=google_failed", origin));
  }
}
