"use server";

import { cookies } from "next/headers";
import { API_BASE_URL as BASE_URL } from "../config";

export interface User {
  _id: string;
  fullName: string;
  email: string;
  phoneNumber?: string;
  profilePicture?: string;
  role: string;
  adminRequestStatus?: "none" | "pending" | "approved" | "rejected";
  createdAt: string;
}

export interface PaginationMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface UsersResponse {
  success: boolean;
  message?: string;
  data?: User[];
  meta?: PaginationMeta;
}

export interface UserResponse {
  success: boolean;
  message?: string;
  data?: User;
}

export interface CreateUserPayload {
  fullName: string;
  email: string;
  password: string;
  phoneNumber?: string;
  role?: string;
}

export interface UpdateUserPayload {
  fullName?: string;
  email?: string;
  phoneNumber?: string;
  role?: string;
  password?: string;
  adminRequestStatus?: "none" | "pending" | "approved" | "rejected";
}

function getErrorMessage(error: unknown): string {
  return error instanceof Error ? error.message : String(error);
}

async function getAuthToken(): Promise<string | undefined> {
  const cookieStore = await cookies();
  return cookieStore.get("token")?.value;
}

export async function fetchUsersAction(params: {
  page?: number;
  limit?: number;
  search?: string;
}): Promise<UsersResponse> {
  try {
    const token = await getAuthToken();
    const query = new URLSearchParams();
    if (params.page) query.set("page", String(params.page));
    if (params.limit) query.set("limit", String(params.limit));
    if (params.search) query.set("search", params.search);

    const headers: Record<string, string> = {};
    if (token) headers.Authorization = `Bearer ${token}`;

    const res = await fetch(`${BASE_URL}/admin/users?${query.toString()}`, {
      headers,
      cache: "no-store",
    });
    const data = await res.json();
    if (!res.ok) return { success: false, message: data.message };
    return { success: true, ...data };
  } catch (error: unknown) {
    console.error("fetchUsersAction error:", error);
    return { success: false, message: "Failed to connect to server: " + getErrorMessage(error) };
  }
}

export async function fetchUserByIdAction(id: string): Promise<UserResponse> {
  try {
    const token = await getAuthToken();
    const headers: Record<string, string> = {};
    if (token) headers.Authorization = `Bearer ${token}`;

    const res = await fetch(`${BASE_URL}/admin/users/${id}`, {
      headers,
      cache: "no-store",
    });
    const data = await res.json();
    if (!res.ok) return { success: false, message: data.message };
    return { success: true, ...data };
  } catch (error: unknown) {
    console.error("fetchUsersAction error:", error);
    return { success: false, message: "Failed to connect to server: " + getErrorMessage(error) };
  }
}

export async function createUserAction(payload: CreateUserPayload): Promise<UserResponse> {
  try {
    const token = await getAuthToken();
    const headers: Record<string, string> = {
      "Content-Type": "application/json",
    };
    if (token) headers.Authorization = `Bearer ${token}`;

    const res = await fetch(`${BASE_URL}/admin/users`, {
      method: "POST",
      headers,
      body: JSON.stringify(payload),
    });
    const data = await res.json();
    if (!res.ok) return { success: false, message: data.message };
    return { success: true, ...data };
  } catch (error: unknown) {
    console.error("fetchUsersAction error:", error);
    return { success: false, message: "Failed to connect to server: " + getErrorMessage(error) };
  }
}

export async function updateUserAction(
  id: string,
  payload: UpdateUserPayload
): Promise<UserResponse> {
  try {
    const token = await getAuthToken();
    const headers: Record<string, string> = {
      "Content-Type": "application/json",
    };
    if (token) headers.Authorization = `Bearer ${token}`;

    const res = await fetch(`${BASE_URL}/admin/users/${id}`, {
      method: "PATCH",
      headers,
      body: JSON.stringify(payload),
    });
    const data = await res.json();
    if (!res.ok) return { success: false, message: data.message };
    return { success: true, ...data };
  } catch (error: unknown) {
    console.error("fetchUsersAction error:", error);
    return { success: false, message: "Failed to connect to server: " + getErrorMessage(error) };
  }
}

export async function deleteUserAction(
  id: string
): Promise<{ success: boolean; message?: string }> {
  try {
    const token = await getAuthToken();
    const headers: Record<string, string> = {};
    if (token) headers.Authorization = `Bearer ${token}`;

    const res = await fetch(`${BASE_URL}/admin/users/${id}`, {
      method: "DELETE",
      headers,
    });
    const data = await res.json();
    if (!res.ok) return { success: false, message: data.message };
    return { success: true, ...data };
  } catch (error: unknown) {
    console.error("fetchUsersAction error:", error);
    return { success: false, message: "Failed to connect to server: " + getErrorMessage(error) };
  }
}
