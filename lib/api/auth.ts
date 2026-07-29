import Cookies from "js-cookie";
import { API_BASE_URL as BASE_URL } from "../config";

export interface RegisterPayload {
  fullName: string;
  email: string;
  password: string;
  phoneNumber?: string;
}

export interface RegisterRestaurantPayload {
  fullName: string;
  email: string;
  password: string;
  phoneNumber?: string;
  restaurantName: string;
  address?: string;
  latitude: number;
  longitude: number;
}

export interface LoginPayload {
  email: string;
  password: string;
}

export type UserRole = "user" | "restaurant" | "admin";

export interface UserProfile {
  id: string;
  fullName: string;
  email: string;
  phoneNumber: string | null;
  profilePicture: string | null;
  role: UserRole;
}

export const registerUser = async (payload: RegisterPayload) => {
  const res = await fetch(`${BASE_URL}/auth/register`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.message || "Registration failed");
  return data;
};

export const registerRestaurant = async (payload: RegisterRestaurantPayload) => {
  const res = await fetch(`${BASE_URL}/restaurants/register`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.message || "Restaurant registration failed");
  return data;
};

// POST /api/v1/auth/register-admin -> creates the account immediately and
// submits a pending admin access request that must be approved by an existing admin.
export const registerAdminRequest = async (payload: RegisterPayload) => {
  const res = await fetch(`${BASE_URL}/auth/register-admin`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.message || "Admin request failed");
  return data;
};

export type GoogleAuthIntent = "customer" | "restaurant" | "admin_request";

// GET /api/v1/auth/verify-email?token=... -> confirms a signup email address
export const verifyEmail = async (token: string) => {
  const res = await fetch(`${BASE_URL}/auth/verify-email?token=${encodeURIComponent(token)}`);
  const data = await res.json();
  if (!res.ok) throw new Error(data.message || "Verification failed");
  return data as { success: boolean; message: string };
};

// POST /api/v1/auth/google -> exchange a Google ID token for a QuickDine session.
// "intent" tells the backend what role/status to assign if this is a brand-new account.
export const googleAuth = async (idToken: string, intent: GoogleAuthIntent) => {
  const res = await fetch(`${BASE_URL}/auth/google`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ idToken, intent }),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.message || "Google sign-in failed");
  return data as { success: boolean; token: string; profileComplete: boolean; user: UserProfile };
};

// PATCH /api/v1/auth/complete-profile -> fills in fields Google sign-in doesn't provide
export const completeProfile = async (payload: { phoneNumber?: string; address?: string }) => {
  const token = Cookies.get("token");
  const res = await fetch(`${BASE_URL}/auth/complete-profile`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
    body: JSON.stringify(payload),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.message || "Failed to complete profile");
  return data;
};

// POST /api/v1/auth/forgot-password -> emails a 6-digit reset code if the account exists
export const requestPasswordReset = async (email: string) => {
  const res = await fetch(`${BASE_URL}/auth/forgot-password`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email }),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.message || "Failed to request password reset");
  return data as { success: boolean; message: string };
};

// POST /api/v1/auth/reset-password -> verifies the code and sets the new password
export const resetPassword = async (email: string, code: string, password: string) => {
  const res = await fetch(`${BASE_URL}/auth/reset-password`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, code, password }),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.message || "Failed to reset password");
  return data as { success: boolean; message: string };
};

export const loginUser = async (payload: LoginPayload) => {
  const res = await fetch(`${BASE_URL}/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.message || "Login failed");
  return data;
};

// GET /api/v1/auth/whoami -> details of the currently logged in user
export const whoami = async (): Promise<{ success: boolean; data: UserProfile }> => {
  const token = Cookies.get("token");
  const res = await fetch(`${BASE_URL}/auth/whoami`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.message || "Failed to fetch user details");
  return data;
};

// PATCH /api/v1/auth/update -> update profile fields and/or password and/or profile picture
// Pass a FormData instance so the profile picture file (if any) goes through multipart/form-data.
export const updateProfile = async (formData: FormData) => {
  const token = Cookies.get("token");
  const res = await fetch(`${BASE_URL}/auth/update`, {
    method: "PATCH",
    headers: { Authorization: `Bearer ${token}` },
    // Do NOT set Content-Type manually here - the browser sets the
    // multipart/form-data boundary automatically when body is a FormData.
    body: formData,
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.message || "Failed to update profile");
  return data;
};

// DELETE /api/v1/auth/me -> permanently deletes the current account. Requires
// the account's password as confirmation since this is irreversible.
export const deleteAccount = async (password: string) => {
  const token = Cookies.get("token");
  const res = await fetch(`${BASE_URL}/auth/me`, {
    method: "DELETE",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({ password }),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.message || "Failed to delete account");
  return data as { success: boolean; message: string };
};
