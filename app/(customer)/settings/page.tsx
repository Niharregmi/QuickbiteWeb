"use client";

import { useAuth } from "@/lib/contexts/AuthContext";
import SettingsView from "./_components/SettingsView";

export default function Settings() {
  const { user, loading } = useAuth();

  if (loading) return <p className="text-muted-foreground text-sm">Loading...</p>;
  if (!user) return <p className="text-destructive text-sm">Failed to load user details.</p>;

  return <SettingsView user={user} />;
}
