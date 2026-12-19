import "server-only";

import { cache } from "react";
import { headers } from "next/headers";
import { redirect } from "next/navigation";

export const getSession = cache(async () => {
  const requestHeaders = await headers();
  const { auth } = await import("@/lib/auth");

  return auth.api.getSession({
    headers: requestHeaders,
  });
});

export const requireUser = cache(async () => {
  const session = await getSession();

  if (!session) {
    redirect("/login");
  }

  return session.user;
});