"use client";

import { useEffect, useRef, useState } from "react";
import { Button } from "@/app/components/ui/button";
import { Input } from "@/app/components/ui/input";
import { getMyRestaurant, updateMyRestaurant, type Restaurant } from "@/lib/api/restaurants";
import { Camera, Store } from "lucide-react";

export default function RestaurantProfilePage() {
  const [restaurant, setRestaurant] = useState<Restaurant | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [name, setName] = useState("");
  const [address, setAddress] = useState("");
  const [description, setDescription] = useState("");
  const [cuisineType, setCuisineType] = useState("");
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    getMyRestaurant()
      .then((res) => {
        setRestaurant(res.data);
        setName(res.data.name);
        setAddress(res.data.address || "");
        setDescription(res.data.description || "");
        setCuisineType(res.data.cuisineType || "");
        setImagePreview(res.data.coverImage);
      })
      .catch((err: unknown) => setError(err instanceof Error ? err.message : "Failed to load restaurant"))
      .finally(() => setLoading(false));
  }, []);

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setImageFile(file);
    setImagePreview(URL.createObjectURL(file));
  };

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSuccess("");
    setSaving(true);
    try {
      const formData = new FormData();
      formData.append("name", name);
      formData.append("address", address);
      formData.append("description", description);
      formData.append("cuisineType", cuisineType);
      if (restaurant?.location) {
        formData.append("latitude", String(restaurant.location.latitude));
        formData.append("longitude", String(restaurant.location.longitude));
      }
      if (imageFile) formData.append("coverImage", imageFile);

      const res = await updateMyRestaurant(formData);
      setRestaurant(res.data);
      setImageFile(null);
      setSuccess("Restaurant profile updated");
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Failed to update restaurant");
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <p className="text-muted-foreground">Loading...</p>;

  return (
    <div className="bg-card rounded-3xl shadow-[0_8px_30px_rgba(33,26,20,0.06)] p-8 max-w-xl">
      <h1 className="text-xl font-bold text-foreground mb-6">Restaurant Profile</h1>

      {error && (
        <div className="mb-4 p-3 bg-destructive/10 border border-destructive/30 text-destructive rounded-xl text-sm">
          {error}
        </div>
      )}
      {success && (
        <div className="mb-4 p-3 bg-primary/10 border border-primary/30 text-primary-dark rounded-xl text-sm">
          {success}
        </div>
      )}

      <form onSubmit={onSubmit} className="space-y-6">
        <div className="flex flex-col items-center">
          <div className="relative">
            <div className="h-24 w-24 rounded-2xl bg-muted overflow-hidden flex items-center justify-center border-4 border-card shadow-md">
              {imagePreview ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={imagePreview} alt="Cover" className="h-full w-full object-cover" />
              ) : (
                <Store size={32} className="text-muted-foreground" />
              )}
            </div>
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="absolute bottom-0 right-0 h-8 w-8 rounded-full bg-gradient-to-br from-primary to-primary-dark text-primary-foreground flex items-center justify-center shadow-md hover:brightness-105"
              aria-label="Change cover image"
            >
              <Camera size={15} />
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/jpeg,image/png"
              onChange={handleImageChange}
              className="hidden"
            />
          </div>
        </div>

        <div className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-muted-foreground mb-1.5">Restaurant Name</label>
            <Input value={name} onChange={(e) => setName(e.target.value)} placeholder="Burger House" />
          </div>
          <div>
            <label className="block text-xs font-medium text-muted-foreground mb-1.5">Address</label>
            <Input value={address} onChange={(e) => setAddress(e.target.value)} placeholder="Street, City" />
          </div>
          <div>
            <label className="block text-xs font-medium text-muted-foreground mb-1.5">Cuisine Type</label>
            <Input value={cuisineType} onChange={(e) => setCuisineType(e.target.value)} placeholder="Fast Food" />
          </div>
          <div>
            <label className="block text-xs font-medium text-muted-foreground mb-1.5">Description</label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={3}
              className="flex w-full rounded-xl border border-input bg-card px-4 py-3 text-sm text-foreground shadow-[0_1px_2px_rgba(33,26,20,0.04)] outline-none transition-colors placeholder:text-muted-foreground focus-visible:border-primary focus-visible:ring-2 focus-visible:ring-ring/40"
              placeholder="Tell customers about your restaurant"
            />
          </div>
        </div>

        <Button type="submit" disabled={saving} className="w-full">
          {saving ? "Saving..." : "Save Changes"}
        </Button>
      </form>
    </div>
  );
}
