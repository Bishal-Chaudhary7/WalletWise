
import { NextResponse } from "next/server";
import { removeAuthCookie } from "@/lib/auth";

export const POST = async () => {
  try {
    await removeAuthCookie();

    return NextResponse.json(
      {
        success: true,
        message: "Logged out successfully",
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("Logout Error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Something went wrong during logout",
      },
      { status: 500 }
    );
  }
};
