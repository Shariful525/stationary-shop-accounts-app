import React from "react";
import { requireAuth } from "@/lib/auth/rbac";
import { ProfileView } from "@/components/profile/profile-view";

export default async function MyProfilePage() {
  const user = await requireAuth();

  return <ProfileView user={user} />;
}
