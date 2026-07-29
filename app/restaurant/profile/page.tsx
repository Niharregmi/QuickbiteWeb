"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { Button } from "@/app/components/ui/button";
import { Input } from "@/app/components/ui/input";
import { getMyRestaurant, updateMyRestaurant, type Restaurant } from "@/lib/api/restaurants";
import { updateProfile } from "@/lib/api/auth";
import { useAuth } from "@/lib/contexts/AuthContext";
import { Camera, Store, MapPin, User } from "lucide-react";

export default function RestaurantProfilePage() {
  const { user, setUser } = useAuth();
  const [restaurant, setRestaurant] = useState<Restaurant | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [ownerPhotoFile, setOwnerPhotoFile] = useState<File | null>(null);
  const [ownerPhotoPreview, setOwnerPhotoPreview] = useState<string | null>(user?.profilePicture ?? null);
  const [ownerPhotoSaving, setOwnerPhotoSaving] = useState(false);
  const [ownerPhotoError, setOwnerPhotoError] = useState("");
  const ownerPhotoInputRef = useRef<HTMLInputElement>(null);

  const handleOwnerPhotoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setOwnerPhotoFile(file);
    setOwnerPhotoPreview(URL.createObjectURL(file));
    setOwnerPhotoError("");

    setOwnerPhotoSaving(true);
    const formData = new FormData();
    formData.append("profilePicture", file);
    updateProfile(formData)
      .then((res) => setUser(res.data))
      .catch((err: unknown) => setOwnerPhotoError(err instanceof Error ? err.message : "Failed to update photo"))
      .finally(() => setOwnerPhotoSaving(false));
  };

  const [name, setName] = useState("");
  const [address, setAddress] = useState("");
  const [description, setDescription] = useState("");
  const [cuisineType, setCuisineType] = useState("");
  const [isOpen, setIsOpen] = useState(true);
  const [latitude, setLatitude] = useState("");
  const [longitude, setLongitude] = useState("");
  const [locating, setLocating] = useState(false);
  const [locationError, setLocationError] = useState("");
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Capturing current location only fills the fields -- the user must still
  // tap "Save Changes" to persist it, matching the Flutter app's behavior.
  const useCurrentLocation = (silent = false) => {
    if (!navigator.geolocation) {
      if (!silent) setLocationError("Geolocation is not supported in this browser.");
      return;
    }
    // The Geolocation API is only available in a "secure context" -- HTTPS,
    // or plain HTTP on localhost/127.0.0.1. Opening the dev server via its
    // LAN IP (e.g. http://192.168.x.x:3000) from another device fails this
    // check silently otherwise, so surface that explicitly rather than
    // letting it look like a generic failure.
    if (!window.isSecureContext) {
      if (!silent) {
        setLocationError(
          "Location isn't available here: this page must be opened over HTTPS, or via http://localhost (not a LAN IP like 192.168.x.x), for the browser to allow it."
        );
      }
      return;
    }
    if (!silent) setLocationError("");
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setLatitude(pos.coords.latitude.toFixed(6));
        setLongitude(pos.coords.longitude.toFixed(6));
        setLocating(false);
      },
      (err) => {
        if (!silent) {
          setLocationError(
            err.code === err.PERMISSION_DENIED
              ? "Location permission is blocked for this site. Click the icon next to the address bar, allow location, then try again."
              : "Couldn't get your location (timed out or unavailable). Enter coordinates manually below."
          );
        }
        setLocating(false);
      },
      // Without a timeout, a desktop without real GPS hardware can leave
      // getCurrentPosition waiting indefinitely for a high-accuracy fix that
      // never arrives, stranding the button on "Locating..." forever.
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 }
    );
  };

  useEffect(() => {
    getMyRestaurant()
      .then((res) => {
        setRestaurant(res.data);
        setName(res.data.name);
        setAddress(res.data.address || "");
        setDescription(res.data.description || "");
        setCuisineType(res.data.cuisineType || "");
        setIsOpen(res.data.isOpen);
        setLatitude(res.data.location ? String(res.data.location.latitude) : "");
        setLongitude(res.data.location ? String(res.data.location.longitude) : "");
        setImagePreview(res.data.coverImage);

        // Only auto-fetch when the restaurant has no location on file yet --
        // once a real location is saved, silently overwriting it on every
        // page load (e.g. if the owner opens this from somewhere else) would
        // be an unwelcome surprise. A manual re-locate is still one click away.
        if (!res.data.location) {
          useCurrentLocation(true);
        }
      })
      .catch((err: unknown) => setError(err instanceof Error ? err.message : "Failed to load restaurant"))
      .finally(() => setLoading(false));
    // eslint-disable-next-line react-hooks/exhaustive-deps -- intentionally mount-only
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

    const lat = Number(latitude);
    const lng = Number(longitude);
    if (latitude && (Number.isNaN(lat) || lat < -90 || lat > 90)) {
      setError("Latitude must be a number between -90 and 90");
      return;
    }
    if (longitude && (Number.isNaN(lng) || lng < -180 || lng > 180)) {
      setError("Longitude must be a number between -180 and 180");
      return;
    }

    setSaving(true);
    try {
      const formData = new FormData();
      formData.append("name", name);
      formData.append("address", address);
      formData.append("description", description);
      formData.append("cuisineType", cuisineType);
      formData.append("isOpen", String(isOpen));
      if (latitude) formData.append("latitude", String(lat));
      if (longitude) formData.append("longitude", String(lng));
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
    <div className="space-y-6 max-w-xl">
      <div className="bg-card rounded-3xl shadow-[0_8px_30px_rgba(33,26,20,0.06)] p-8">
        <h2 className="text-lg font-bold text-foreground mb-1">Your Photo</h2>
        <p className="text-sm text-muted-foreground mb-5">
          Shown in your sidebar and profile menu. This is separate from your restaurant&apos;s cover image.
        </p>
        <div className="flex items-center gap-5">
          <div className="relative shrink-0">
            <div className="h-20 w-20 rounded-full bg-muted overflow-hidden flex items-center justify-center border-4 border-card shadow-md">
              {ownerPhotoPreview ? (
                // eslint-disable-next-line @next/next/no-img-element -- may be a transient blob: preview URL
                <img src={ownerPhotoPreview} alt={user?.fullName ?? "Owner"} className="h-full w-full object-cover" />
              ) : (
                <User size={28} className="text-muted-foreground" />
              )}
            </div>
            <button
              type="button"
              onClick={() => ownerPhotoInputRef.current?.click()}
              disabled={ownerPhotoSaving}
              className="absolute bottom-0 right-0 h-7 w-7 rounded-full bg-primary text-primary-foreground flex items-center justify-center shadow-md hover:brightness-105 disabled:opacity-50"
              aria-label="Change your photo"
            >
              <Camera size={13} />
            </button>
            <input
              ref={ownerPhotoInputRef}
              type="file"
              accept="image/jpeg,image/png"
              onChange={handleOwnerPhotoChange}
              className="hidden"
            />
          </div>
          <div>
            <p className="font-semibold text-foreground text-sm">{user?.fullName}</p>
            <p className="text-xs text-muted-foreground mt-0.5">{user?.email}</p>
            {ownerPhotoSaving && <p className="text-xs text-primary-dark mt-1">Uploading...</p>}
            {ownerPhotoError && <p className="text-xs text-destructive mt-1">{ownerPhotoError}</p>}
          </div>
        </div>
      </div>

      <div className="bg-card rounded-3xl shadow-[0_8px_30px_rgba(33,26,20,0.06)] p-8">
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
                imagePreview.startsWith("blob:") ? (
                  // eslint-disable-next-line @next/next/no-img-element -- transient local blob URL preview; not a remote/static asset for next/image to optimize
                  <img src={imagePreview} alt="Cover" className="h-full w-full object-cover" />
                ) : (
                  <div className="relative h-full w-full">
                    <Image src={imagePreview} alt="Cover" fill sizes="96px" className="object-cover" />
                  </div>
                )
              ) : (
                <Store size={32} className="text-muted-foreground" />
              )}
            </div>
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="absolute bottom-0 right-0 h-8 w-8 rounded-full bg-primary text-primary-foreground flex items-center justify-center shadow-md hover:brightness-105"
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

          <label className="flex items-center justify-between gap-3 rounded-xl border border-border px-4 py-3">
            <span className="text-sm font-medium text-foreground">Open for pre-orders</span>
            <input
              type="checkbox"
              checked={isOpen}
              onChange={(e) => setIsOpen(e.target.checked)}
              className="h-5 w-5 rounded border border-primary"
            />
          </label>

          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label className="block text-xs font-medium text-muted-foreground">Location</label>
              <button
                type="button"
                onClick={() => useCurrentLocation()}
                disabled={locating}
                className="text-xs font-semibold text-primary-dark hover:underline flex items-center gap-1 disabled:opacity-50"
              >
                <MapPin size={12} />
                {locating ? "Locating..." : "Use Current Location"}
              </button>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <Input
                type="number"
                step="any"
                value={latitude}
                onChange={(e) => setLatitude(e.target.value)}
                placeholder="Latitude"
              />
              <Input
                type="number"
                step="any"
                value={longitude}
                onChange={(e) => setLongitude(e.target.value)}
                placeholder="Longitude"
              />
            </div>
            {locationError && <p className="text-destructive text-xs">{locationError}</p>}
          </div>
        </div>

        <Button type="submit" disabled={saving} className="w-full">
          {saving ? "Saving..." : "Save Changes"}
        </Button>
      </form>
      </div>
    </div>
  );
}
