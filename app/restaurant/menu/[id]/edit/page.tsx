"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { getMenuItemById, type MenuItem } from "@/lib/api/menu";
import MenuItemForm from "@/app/restaurant/menu/_components/MenuItemForm";

export default function EditMenuItemPage() {
  const { id } = useParams<{ id: string }>();
  const [item, setItem] = useState<MenuItem | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    getMenuItemById(id)
      .then((res) => setItem(res.data))
      .catch((err: unknown) => setError(err instanceof Error ? err.message : "Failed to load menu item"));
  }, [id]);

  if (error) return <p className="text-destructive text-sm">{error}</p>;
  if (!item) return <p className="text-muted-foreground text-sm">Loading...</p>;

  return <MenuItemForm item={item} />;
}
