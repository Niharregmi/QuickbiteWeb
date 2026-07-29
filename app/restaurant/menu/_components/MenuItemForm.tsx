"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { Button } from "@/app/components/ui/button";
import { Input } from "@/app/components/ui/input";
import { createMenuItem, updateMenuItem, deleteMenuItem, type MenuItem } from "@/lib/api/menu";
import { ImageIcon, Trash2, Loader2 } from "lucide-react";

interface FormState {
  name: string;
  description: string;
  price: string;
  tokenPrice: string;
  category: string;
  isAvailable: boolean;
}

// Literal port of quickdine's AddEditMenuItemPage: a dedicated full-page form
// (not an inline drawer), with no positivity check on price/token price
// (matches the Flutter source exactly -- do not add a min="0" here), and
// partial-update image semantics (only appended if a new file was picked).
export default function MenuItemForm({ item }: { item?: MenuItem }) {
  const router = useRouter();
  const isEditing = !!item;
  const [form, setForm] = useState<FormState>({
    name: item?.name ?? "",
    description: item?.description ?? "",
    price: item ? String(item.price) : "",
    tokenPrice: item ? String(item.tokenPrice) : "",
    category: item?.category ?? "",
    isAvailable: item?.isAvailable ?? true,
  });
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(item?.image ?? null);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState("");
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    return () => {
      if (imagePreview?.startsWith("blob:")) URL.revokeObjectURL(imagePreview);
    };
  }, [imagePreview]);

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setImageFile(file);
    setImagePreview(URL.createObjectURL(file));
  };

  const validate = () => {
    if (!form.name.trim()) return "Please enter the item name";
    if (!form.price.trim()) return "Please enter a price";
    if (Number.isNaN(Number(form.price))) return "Please enter a valid number";
    if (!form.tokenPrice.trim()) return "Please enter a token price";
    if (Number.isNaN(Number(form.tokenPrice))) return "Please enter a valid number";
    return "";
  };

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const validationError = validate();
    if (validationError) {
      setError(validationError);
      return;
    }
    setError("");
    setSaving(true);
    try {
      const formData = new FormData();
      formData.append("name", form.name.trim());
      formData.append("description", form.description.trim());
      formData.append("price", form.price.trim());
      formData.append("tokenPrice", form.tokenPrice.trim());
      formData.append("category", form.category.trim() || "General");
      formData.append("isAvailable", String(form.isAvailable));
      if (imageFile) formData.append("image", imageFile);

      if (isEditing) {
        await updateMenuItem(item.id, formData);
      } else {
        await createMenuItem(formData);
      }
      router.push("/restaurant/menu");
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Failed to save menu item");
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!item) return;
    if (!confirm("Are you sure you want to delete this menu item?")) return;
    setDeleting(true);
    try {
      await deleteMenuItem(item.id);
      router.push("/restaurant/menu");
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Failed to delete menu item");
      setDeleting(false);
    }
  };

  return (
    <div className="max-w-lg">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-xl font-bold" style={{ color: "#2B2118" }}>
          {isEditing ? "Edit Menu Item" : "Add Menu Item"}
        </h1>
        {isEditing && (
          <button
            onClick={handleDelete}
            disabled={deleting}
            aria-label="Delete item"
            className="h-9 w-9 rounded-full flex items-center justify-center text-destructive hover:bg-destructive/10 disabled:opacity-50"
          >
            {deleting ? <Loader2 size={16} className="animate-spin" /> : <Trash2 size={16} />}
          </button>
        )}
      </div>

      {error && (
        <div className="mb-4 p-3 bg-destructive/10 border border-destructive/30 text-destructive rounded-xl text-sm">
          {error}
        </div>
      )}

      <form onSubmit={onSubmit} className="space-y-5">
        <div className="flex justify-center">
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="relative h-40 w-full rounded-[20px] overflow-hidden flex items-center justify-center"
            style={{ backgroundColor: "#F0EAE1", border: "1px solid #E7DCCB" }}
          >
            {imagePreview ? (
              imagePreview.startsWith("blob:") ? (
                // eslint-disable-next-line @next/next/no-img-element -- transient local blob preview
                <img src={imagePreview} alt="Preview" className="h-full w-full object-cover" />
              ) : (
                <Image src={imagePreview} alt="Preview" fill sizes="400px" className="object-cover" />
              )
            ) : (
              <ImageIcon size={40} style={{ color: "#9C6B00" }} />
            )}
          </button>
          <input ref={fileInputRef} type="file" accept="image/*" onChange={handleImageChange} className="hidden" />
        </div>

        <div>
          <label className="block text-sm font-bold mb-2" style={{ color: "#5B5147" }}>Item Name</label>
          <Input placeholder="e.g. Dal Bhat Set" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
        </div>

        <div>
          <label className="block text-sm font-bold mb-2" style={{ color: "#5B5147" }}>Description</label>
          <Input placeholder="Describe the dish" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
        </div>

        <div>
          <label className="block text-sm font-bold mb-2" style={{ color: "#5B5147" }}>Price (Rs.)</label>
          <Input type="number" step="any" placeholder="e.g. 350" value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} />
        </div>

        <div>
          <label className="block text-sm font-bold mb-2" style={{ color: "#5B5147" }}>Token Price</label>
          <Input type="number" step="any" placeholder="e.g. 35" value={form.tokenPrice} onChange={(e) => setForm({ ...form, tokenPrice: e.target.value })} />
        </div>

        <div>
          <label className="block text-sm font-bold mb-2" style={{ color: "#5B5147" }}>Category</label>
          <Input placeholder="e.g. Main Course" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} />
        </div>

        <label className="flex items-center justify-between rounded-2xl border p-4" style={{ borderColor: "#E7DCCB" }}>
          <span className="font-bold text-sm" style={{ color: "#3D3126" }}>Available for order</span>
          <input
            type="checkbox"
            checked={form.isAvailable}
            onChange={(e) => setForm({ ...form, isAvailable: e.target.checked })}
            className="h-5 w-5 rounded"
            style={{ accentColor: "#FFB800" }}
          />
        </label>

        <Button type="submit" disabled={saving} className="w-full h-14 text-lg">
          {saving ? "Saving..." : isEditing ? "Save Changes" : "Add Item"}
        </Button>
      </form>
    </div>
  );
}
