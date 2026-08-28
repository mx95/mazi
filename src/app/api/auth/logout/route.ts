import { NextResponse } from "next/server";
import { AUTH_COOKIE } from "@/lib/auth";
import { apiSuccess } from "@/lib/api-utils";

export async function POST() {
  const response = apiSuccess({ loggedOut: true });
  response.cookies.set(AUTH_COOKIE, "", {
    httpOnly: true,
    maxAge: 0,
    path: "/",
  });
  return response;
}
