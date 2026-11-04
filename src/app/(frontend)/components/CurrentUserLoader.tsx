"use client";

import { useGetCurrentUser } from "../../../hooks/useGetCurrentUser";

// This is used to return the current user from hooks
// because hooks cant be used inside layout as a wrapper

export default function CurrentUserLoader() {
  useGetCurrentUser();
  return null;
}
