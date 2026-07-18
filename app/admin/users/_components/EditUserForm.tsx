"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import type { User } from "@/lib/actions/user-action";
import { updateUserAction } from "@/lib/actions/user-action";

export default function EditUserForm({ user }: { user: User }) {
  const router = useRouter();
  const [fullName, setFullName] = useState(user.fullName || "");
  const [email, setEmail] = useState(user.email || "");
  const [phoneNumber, setPhoneNumber] = useState(user.phoneNumber || "");
  const [role, setRole] = useState(user.role || "user");
  const [password, setPassword] = useState("");

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setSuccess(false);

    try {
      const res = await updateUserAction(user._id, {
        fullName,
        email,
        phoneNumber,
        role,
        ...(password ? { password } : {}), // only send password if it's set
      });

      if (res.success) {
        setSuccess(true);
        setTimeout(() => {
          router.push(`/admin/users/${user._id}`);
        }, 1000);
      } else {
        setError(res.message || "Failed to update user");
      }
    } catch {
      setError("An unexpected error occurred");
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-5 bg-card p-6 rounded-xl border border-border shadow-sm">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
        <div>
          <label className="block text-sm font-medium text-foreground mb-1">
            Full Name
          </label>
          <input
            type="text"
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            required
            className="border border-input rounded-lg px-3 py-2 w-full bg-card text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-foreground mb-1">
            Email Address
          </label>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            className="border border-input rounded-lg px-3 py-2 w-full bg-card text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-foreground mb-1">
            Phone Number
          </label>
          <input
            type="text"
            value={phoneNumber}
            onChange={(e) => setPhoneNumber(e.target.value)}
            className="border border-input rounded-lg px-3 py-2 w-full bg-card text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-foreground mb-1">
            Role
          </label>
          <select
            value={role}
            onChange={(e) => setRole(e.target.value)}
            className="border border-input rounded-lg px-3 py-2 w-full bg-card text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
          >
            <option value="user">User</option>
            <option value="admin">Admin</option>
          </select>
        </div>
      </div>

      <hr className="my-4 border-border" />

      <div>
        <label className="block text-sm font-medium text-foreground mb-1">
          New Password <span className="text-muted-foreground font-normal">(Leave blank to keep current)</span>
        </label>
        <input
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          className="border border-input rounded-lg px-3 py-2 w-full sm:max-w-md bg-card text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
          placeholder="New password"
        />
      </div>

      {error && (
        <div className="text-destructive text-sm bg-destructive/10 border border-destructive/30 rounded-lg p-3">
          {error}
        </div>
      )}

      {success && (
        <div className="text-green-600 text-sm bg-green-50 border border-green-200 rounded-lg p-3">
          User updated successfully! Redirecting...
        </div>
      )}

      <div className="pt-2">
        <button
          type="submit"
          disabled={loading}
          className="bg-primary text-primary-foreground px-6 py-2 rounded-lg font-medium hover:brightness-105 transition disabled:opacity-50"
        >
          {loading ? "Saving..." : "Save Changes"}
        </button>
      </div>
    </form>
  );
}
