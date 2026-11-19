import { NextResponse, type NextRequest } from "next/server";

export function proxy(request: NextRequest) {
  const host = request.headers.get("host");
  if (host !== "localhost:3000" && host !== "127.0.0.1:3000") {
    return new NextResponse("Forbidden", { status: 403 });
  }

  return NextResponse.next();
}
