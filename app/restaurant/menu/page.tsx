"use client";

import { useEffect, useState } from "react";
import { Button } from "@/app/components/ui/button";
import { Input } from "@/app/components/ui/input";
import { getMyMenu, createMenuItem, updateMenuItem, deleteMenuItem, type MenuItem } from "@/lib/api/menu";
import { Plus, Trash2, Pencil, X } from "lucide-react";

interface FormState {
  name: string;
  description: string;
  price: string;
  tokenPrice: string;
  category: string;
  isAvailable: boolean;
}

const emptyForm: FormState = {
  name: "",
  description: "",
  price: "",
  tokenPrice: "",
  category: "General",
  isAvailable: true,
};

export default function RestaurantMenuPage() {
  const [items, setItems] = useState<MenuItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<FormState>(emptyForm);
  const [saving, setSaving] = useState(false);

  const load = () => {
    setLoading(true);
    getMyMenu()
      .then((res) => setItems(res.data))
      .catch((err: unknown) => setError(err instanceof Error ? err.message : "Failed to load menu"))
      .finally(() => setLoading(false));
  };

  useEffect(load, []);

  const startCreate = () => {
    setEditingId(null);
    setForm(emptyForm);
    setShowForm(true);
  };

  const startEdit = (item: MenuItem) => {
    setEditingId(item.id);
    setForm({
      name: item.name,
      description: item.description || "",
      price: String(item.price),
      tokenPrice: String(item.tokenPrice),
      category: item.category,
      isAvailable: item.isAvailable,
    });
    setShowForm(true);
  };

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError("");
    try {
      const formData = new FormData();
      formData.append("name", form.name);
      formData.append("description", form.description);
      formData.append("price", form.price);
      formData.append("tokenPrice", form.tokenPrice || form.price);
      formData.append("category", form.category);
      formData.append("isAvailable", String(form.isAvailable));

      if (editingId) {
        await updateMenuItem(editingId, formData);
      } else {
        await createMenuItem(formData);
      }
      setShowForm(false);
      load();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Failed to save menu item");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Delete this menu item?")) return;
    try {
      await deleteMenuItem(id);
      setItems((prev) => prev.filter((i) => i.id !== id));
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Failed to delete item");
    }
  };

  const toggleAvailability = async (item: MenuItem) => {
    try {
      const formData = new FormData();
      formData.append("isAvailable", String(!item.isAvailable));
      const res = await updateMenuItem(item.id, formData);
      setItems((prev) => prev.map((i) => (i.id === item.id ? res.data : i)));
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Failed to update availability");
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-foreground">Menu</h1>
        <Button onClick={startCreate} className="gap-2">
          <Plus size={16} />
          Add Item
        </Button>
      </div>

      {error && (
        <div className="p-3 bg-destructive/10 border border-destructive/30 text-destructive rounded-xl text-sm">
          {error}
        </div>
      )}

      {showForm && (
        <form onSubmit={onSubmit} className="bg-card rounded-3xl shadow-[0_8px_30px_rgba(33,26,20,0.06)] p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-semibold text-foreground">{editingId ? "Edit Item" : "New Item"}</h2>
            <button type="button" onClick={() => setShowForm(false)} aria-label="Close">
              <X size={18} className="text-muted-foreground" />
            </button>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-medium text-muted-foreground mb-1.5">Name</label>
              <Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
            </div>
            <div>
              <label className="block text-xs font-medium text-muted-foreground mb-1.5">Category</label>
              <Input value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} />
            </div>
            <div>
              <label className="block text-xs font-medium text-muted-foreground mb-1.5">Price (Rs.)</label>
              <Input
                type="number"
                step="any"
                value={form.price}
                onChange={(e) => setForm({ ...form, price: e.target.value })}
                required
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-muted-foreground mb-1.5">Token Price</label>
              <Input
                type="number"
                step="any"
                value={form.tokenPrice}
                onChange={(e) => setForm({ ...form, tokenPrice: e.target.value })}
                placeholder="Defaults to price"
              />
            </div>
          </div>
          <div>
            <label className="block text-xs font-medium text-muted-foreground mb-1.5">Description</label>
            <Input value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
          </div>
          <label className="flex items-center gap-2 text-sm text-foreground">
            <input
              type="checkbox"
              checked={form.isAvailable}
              onChange={(e) => setForm({ ...form, isAvailable: e.target.checked })}
              className="h-4 w-4 rounded border border-primary"
            />
            Available
          </label>
          <Button type="submit" disabled={saving} className="w-full">
            {saving ? "Saving..." : "Save Item"}
          </Button>
        </form>
      )}

      {loading && <p className="text-muted-foreground text-sm">Loading menu...</p>}

      <div className="space-y-2">
        {items.map((item) => (
          <div
            key={item.id}
            className="flex items-center justify-between gap-4 bg-card rounded-2xl p-4 shadow-[0_2px_8px_rgba(33,26,20,0.04)]"
          >
            <div className="min-w-0">
              <p className="font-medium text-foreground truncate">{item.name}</p>
              <p className="text-xs text-muted-foreground">{item.category} · Rs. {item.price}</p>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <button
                onClick={() => toggleAvailability(item)}
                className={`text-xs font-semibold px-2.5 py-1 rounded-full ${
                  item.isAvailable ? "bg-primary/10 text-primary-dark" : "bg-muted text-muted-foreground"
                }`}
              >
                {item.isAvailable ? "Available" : "Unavailable"}
              </button>
              <button
                onClick={() => startEdit(item)}
                className="h-8 w-8 rounded-full flex items-center justify-center hover:bg-muted/60"
                aria-label="Edit item"
              >
                <Pencil size={14} />
              </button>
              <button
                onClick={() => handleDelete(item.id)}
                className="h-8 w-8 rounded-full flex items-center justify-center text-destructive hover:bg-destructive/10"
                aria-label="Delete item"
              >
                <Trash2 size={14} />
              </button>
            </div>
          </div>
        ))}
        {!loading && items.length === 0 && (
          <p className="text-muted-foreground text-sm">No menu items yet. Add your first one above.</p>
        )}
      </div>
    </div>
  );
}
