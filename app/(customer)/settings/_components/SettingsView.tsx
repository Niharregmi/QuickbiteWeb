"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useRef, useState } from "react";
import Image from "next/image";
import { Button } from "@/app/components/ui/button";
import { Input } from "@/app/components/ui/input";
import {
  updateProfileSchema,
  changePasswordSchema,
  type UpdateProfileFormData,
  type ChangePasswordFormData,
} from "./schema";
import { updateProfile, type UserProfile } from "@/lib/api/auth";
import { useAuth } from "@/lib/contexts/AuthContext";
import Link from "next/link";
import { Camera, User, Eye, EyeOff, CreditCard, History, ChevronRight, LogOut } from "lucide-react";

export default function SettingsView({ user }: { user: UserProfile }) {
  const { setUser, logout } = useAuth();

  // Personal information (profile photo + fields) -- kept genuinely functional
  // per the sprint brief ("load user detail and prefill the update form").
  const [isSavingProfile, setIsSavingProfile] = useState(false);
  const [profileError, setProfileError] = useState("");
  const [profileSuccess, setProfileSuccess] = useState("");
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(user.profilePicture);
  const [imageError, setImageError] = useState("");
  const fileInputRef = useRef<HTMLInputElement>(null);

  const {
    register: registerProfile,
    handleSubmit: handleProfileSubmit,
    formState: { errors: profileErrors },
  } = useForm<UpdateProfileFormData>({
    resolver: zodResolver(updateProfileSchema),
    defaultValues: {
      fullName: user.fullName || "",
      email: user.email || "",
      phoneNumber: user.phoneNumber || "",
    },
  });

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    setImageError("");
    if (!file) return;

    if (!["image/jpeg", "image/png", "image/gif"].includes(file.type)) {
      setImageError("Only JPG, GIF or PNG images are allowed");
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setImageError("Image must be smaller than 5MB");
      return;
    }

    setImageFile(file);
    setImagePreview(URL.createObjectURL(file));
  };

  const onProfileSubmit = async (data: UpdateProfileFormData) => {
    setProfileError("");
    setProfileSuccess("");
    setIsSavingProfile(true);
    try {
      const formData = new FormData();
      formData.append("fullName", data.fullName || "");
      formData.append("email", data.email || "");
      formData.append("phoneNumber", data.phoneNumber || "");
      if (imageFile) {
        formData.append("profilePicture", imageFile);
      }

      const result = await updateProfile(formData);
      setUser(result.data);
      setImageFile(null);
      setProfileSuccess("Profile updated successfully");
    } catch (error: unknown) {
      setProfileError(error instanceof Error ? error.message : "Failed to update profile");
    } finally {
      setIsSavingProfile(false);
    }
  };

  // Password -- kept genuinely functional per the sprint brief.
  const [isSavingPassword, setIsSavingPassword] = useState(false);
  const [passwordError, setPasswordError] = useState("");
  const [passwordSuccess, setPasswordSuccess] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  const {
    register: registerPassword,
    handleSubmit: handlePasswordSubmit,
    formState: { errors: passwordErrors },
    reset: resetPassword,
  } = useForm<ChangePasswordFormData>({
    resolver: zodResolver(changePasswordSchema),
  });

  const onPasswordSubmit = async (data: ChangePasswordFormData) => {
    setPasswordError("");
    setPasswordSuccess("");
    setIsSavingPassword(true);
    try {
      const formData = new FormData();
      formData.append("password", data.password);
      formData.append("confirmPassword", data.confirmPassword);

      await updateProfile(formData);
      setPasswordSuccess("Password updated successfully");
      resetPassword();
    } catch (error: unknown) {
      setPasswordError(error instanceof Error ? error.message : "Failed to update password");
    } finally {
      setIsSavingPassword(false);
    }
  };

  // quickdine's ProfileScreen shows "Payment Methods" and "Order History" as
  // dead stub tiles -- info-toast-only, no real screen behind them. Preserved
  // literally rather than built out, per spec.
  const [stubMessage, setStubMessage] = useState("");

  const handleLogout = () => {
    if (window.confirm("Are you sure you want to logout?")) {
      logout();
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-foreground">Profile</h1>
      </div>

      <form onSubmit={handleProfileSubmit(onProfileSubmit)} className="space-y-4">
        {profileError && (
          <div className="p-3 bg-destructive/10 border border-destructive/30 text-destructive rounded-xl text-sm">
            {profileError}
          </div>
        )}
        {profileSuccess && (
          <div className="p-3 bg-primary/10 border border-primary/30 text-primary-dark rounded-xl text-sm">
            {profileSuccess}
          </div>
        )}

        <div className="bg-card rounded-3xl shadow-[0_4px_16px_rgba(33,26,20,0.05)] p-6 space-y-4">
          <div className="flex flex-col items-center">
            <div className="relative h-24 w-24">
              <div className="h-full w-full rounded-full bg-muted overflow-hidden flex items-center justify-center border-4 border-background shadow-md">
                {imagePreview ? (
                  imagePreview.startsWith("blob:") ? (
                    // eslint-disable-next-line @next/next/no-img-element -- transient local blob URL preview
                    <img src={imagePreview} alt="Profile" className="h-full w-full object-cover" />
                  ) : (
                    <div className="relative h-full w-full">
                      <Image src={imagePreview} alt="Profile" fill sizes="96px" className="object-cover rounded-full" />
                    </div>
                  )
                ) : (
                  <User size={36} className="text-muted-foreground" />
                )}
              </div>
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="absolute bottom-0 right-0 h-8 w-8 rounded-full bg-primary text-primary-foreground flex items-center justify-center shadow-md hover:brightness-105"
                aria-label="Change photo"
              >
                <Camera size={15} />
              </button>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/jpeg,image/png,image/gif"
                onChange={handleImageChange}
                className="hidden"
              />
            </div>
            {imageError && <p className="text-destructive text-xs mt-2">{imageError}</p>}
          </div>

          <div>
            <label className="block text-xs font-medium text-muted-foreground mb-1.5">Full Name</label>
            <Input {...registerProfile("fullName")} placeholder="Jane Doe" />
            {profileErrors.fullName && (
              <p className="text-destructive text-xs mt-1">{profileErrors.fullName.message}</p>
            )}
          </div>

          <div>
            <label className="block text-xs font-medium text-muted-foreground mb-1.5">Email Address</label>
            <Input type="email" {...registerProfile("email")} placeholder="you@example.com" />
            {profileErrors.email && (
              <p className="text-destructive text-xs mt-1">{profileErrors.email.message}</p>
            )}
          </div>

          <div>
            <label className="block text-xs font-medium text-muted-foreground mb-1.5">Phone Number</label>
            <Input {...registerProfile("phoneNumber")} placeholder="98XXXXXXXX" />
          </div>

          <div>
            <label className="block text-xs font-medium text-muted-foreground mb-1.5">Student ID</label>
            {/* Literal quickdine ProfileScreen quirk: this is hardcoded filler
                text, not real data -- there is no student-ID field anywhere in
                the account model. Never bound to the form, never submitted. */}
            <Input value="Enter ID number" disabled />
          </div>
        </div>

        <Button type="submit" disabled={isSavingProfile} className="w-full sm:w-auto">
          {isSavingProfile ? "Saving..." : "Save Changes"}
        </Button>
      </form>

      <div className="bg-card rounded-3xl shadow-[0_4px_16px_rgba(33,26,20,0.05)] p-6 space-y-4">
        <h2 className="text-lg font-bold text-foreground">Change Password</h2>

        {passwordError && (
          <div className="p-3 bg-destructive/10 border border-destructive/30 text-destructive rounded-xl text-sm">
            {passwordError}
          </div>
        )}
        {passwordSuccess && (
          <div className="p-3 bg-primary/10 border border-primary/30 text-primary-dark rounded-xl text-sm">
            {passwordSuccess}
          </div>
        )}

        <form onSubmit={handlePasswordSubmit(onPasswordSubmit)} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-medium text-muted-foreground mb-1.5">New Password</label>
              <div className="relative">
                <Input
                  type={showPassword ? "text" : "password"}
                  placeholder="••••••••"
                  className="pr-10"
                  {...registerPassword("password")}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                  tabIndex={-1}
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
              {passwordErrors.password ? (
                <p className="text-destructive text-sm mt-1">{passwordErrors.password.message}</p>
              ) : (
                <p className="text-muted-foreground text-xs mt-1">
                  At least 8 characters, with one capital letter, one number, and one special character.
                </p>
              )}
            </div>
            <div>
              <label className="block text-xs font-medium text-muted-foreground mb-1.5">Confirm Password</label>
              <div className="relative">
                <Input
                  type={showConfirm ? "text" : "password"}
                  placeholder="••••••••"
                  className="pr-10"
                  {...registerPassword("confirmPassword")}
                />
                <button
                  type="button"
                  onClick={() => setShowConfirm((v) => !v)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                  tabIndex={-1}
                >
                  {showConfirm ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
              {passwordErrors.confirmPassword && (
                <p className="text-destructive text-sm mt-1">{passwordErrors.confirmPassword.message}</p>
              )}
            </div>
          </div>
          <Button type="submit" disabled={isSavingPassword} className="w-full sm:w-auto">
            {isSavingPassword ? "Updating..." : "Update Password"}
          </Button>
        </form>
      </div>

      <div className="bg-card rounded-3xl shadow-[0_4px_16px_rgba(33,26,20,0.05)] p-2">
        {stubMessage && <p className="px-4 pt-3 pb-1 text-xs text-muted-foreground">{stubMessage}</p>}
        <Link
          href="/settings/payment-methods"
          className="w-full flex items-center justify-between px-4 py-3 text-sm font-medium text-foreground hover:bg-muted/60 rounded-2xl"
        >
          <span className="flex items-center gap-2">
            <CreditCard size={16} className="text-muted-foreground" />
            Payment Methods
          </span>
          <ChevronRight size={16} className="text-muted-foreground" />
        </Link>
        <button
          onClick={() => setStubMessage("No past orders recorded.")}
          className="w-full flex items-center justify-between px-4 py-3 text-sm font-medium text-foreground hover:bg-muted/60 rounded-2xl"
        >
          <span className="flex items-center gap-2">
            <History size={16} className="text-muted-foreground" />
            Order History
          </span>
          <ChevronRight size={16} className="text-muted-foreground" />
        </button>
      </div>

      <button
        onClick={handleLogout}
        className="w-full flex items-center justify-center gap-2 rounded-2xl border border-destructive/30 bg-card px-5 py-3.5 text-sm font-semibold text-destructive hover:bg-destructive/5 transition-colors"
      >
        <LogOut size={16} />
        Logout
      </button>
    </div>
  );
}
