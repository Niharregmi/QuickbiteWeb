"use client";

import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";
import type { User, PaginationMeta } from "@/lib/actions/user-action";
import { deleteUserAction, updateUserAction } from "@/lib/actions/user-action";

interface UserTableProps {
  users: User[];
  meta?: PaginationMeta;
  search?: string;
}

export default function UserTable({ users, meta, search }: UserTableProps) {
  const router = useRouter();
  const [searchTerm, setSearchTerm] = useState(search || "");
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [decidingId, setDecidingId] = useState<string | null>(null);

  const pendingCount = users.filter((u) => u.adminRequestStatus === "pending").length;

  const decideAdminRequest = async (id: string, approve: boolean) => {
    setDecidingId(id);
    try {
      const res = await updateUserAction(id, {
        adminRequestStatus: approve ? "approved" : "rejected",
        ...(approve ? { role: "admin" } : {}),
      });
      if (res.success) {
        router.refresh();
      } else {
        alert(res.message || "Failed to update request");
      }
    } finally {
      setDecidingId(null);
    }
  };

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearchTerm(e.target.value);
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const params = new URLSearchParams();
    params.set("page", "1");
    params.set("limit", String(meta?.limit || 10));
    if (searchTerm) params.set("search", searchTerm);
    router.push(`/admin/users?${params.toString()}`);
  };

  const makePaginationLink = (page: number) => {
    let link = `/admin/users?page=${page}&limit=${meta?.limit || 10}`;
    if (searchTerm) {
      link += `&search=${encodeURIComponent(searchTerm)}`;
    }
    return link;
  };

  const handleDeleteClick = (id: string) => {
    setDeletingId(id);
  };

  const confirmDelete = async () => {
    if (!deletingId) return;
    try {
      const res = await deleteUserAction(deletingId);
      if (res.success) {
        router.refresh();
      } else {
        alert(res.message || "Failed to delete user");
      }
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div>
      {pendingCount > 0 && (
        <div className="mb-4 p-3 bg-amber-50 border border-amber-200 text-amber-800 rounded-lg text-sm">
          {pendingCount} pending admin access {pendingCount === 1 ? "request" : "requests"} below.
        </div>
      )}

      {/* Search */}
      <form onSubmit={handleSearchSubmit} className="mb-4 flex gap-2">
        <input
          type="text"
          value={searchTerm}
          onChange={handleSearchChange}
          placeholder="Search by name or email..."
          className="border border-input rounded px-3 py-2 w-full max-w-md bg-card text-foreground"
        />
        <button
          type="submit"
          className="bg-primary text-primary-foreground px-4 py-2 rounded hover:brightness-105 transition"
        >
          Search
        </button>
      </form>

      {/* User Table */}
      <div className="overflow-x-auto bg-card rounded-lg border border-border">
        <table className="min-w-full table-auto border-collapse">
          <thead>
            <tr className="bg-muted border-b border-border">
              <th className="hidden md:table-cell px-4 py-3 text-left text-sm font-semibold text-foreground">ID</th>
              <th className="px-4 py-3 text-left text-sm font-semibold text-foreground">Name</th>
              <th className="px-4 py-3 text-left text-sm font-semibold text-foreground">Email</th>
              <th className="px-4 py-3 text-left text-sm font-semibold text-foreground">Role</th>
              <th className="hidden md:table-cell px-4 py-3 text-left text-sm font-semibold text-foreground">Created Date</th>
              <th className="px-4 py-3 text-left text-sm font-semibold text-foreground">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {users.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-4 py-8 text-center text-muted-foreground">
                  No users found.
                </td>
              </tr>
            ) : (
              users.map((user) => (
                <tr key={user._id} className="hover:bg-muted/60">
                  <td className="hidden md:table-cell px-4 py-3 text-xs text-muted-foreground max-w-[100px] truncate">
                    {user._id}
                  </td>
                  <td className="px-4 py-3 font-medium text-foreground">{user.fullName}</td>
                  <td className="px-4 py-3 text-sm text-muted-foreground">{user.email}</td>
                  <td className="px-4 py-3 text-sm">
                    <div className="flex items-center gap-2">
                      <span
                        className={`px-2 py-1 rounded-full text-xs font-medium ${
                          user.role === "admin"
                            ? "bg-purple-100 text-purple-800"
                            : "bg-muted text-foreground"
                        }`}
                      >
                        {user.role}
                      </span>
                      {user.adminRequestStatus === "pending" && (
                        <span className="px-2 py-1 rounded-full text-xs font-medium bg-amber-100 text-amber-800">
                          Admin requested
                        </span>
                      )}
                    </div>
                  </td>
                  <td className="hidden md:table-cell px-4 py-3 text-sm text-muted-foreground">
                    {new Date(user.createdAt).toLocaleDateString()}
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex gap-2">
                      {user.adminRequestStatus === "pending" && (
                        <>
                          <button
                            onClick={() => decideAdminRequest(user._id, true)}
                            disabled={decidingId === user._id}
                            className="bg-purple-600 text-white px-3 py-1 rounded text-sm hover:bg-purple-700 transition disabled:opacity-50"
                          >
                            Approve
                          </button>
                          <button
                            onClick={() => decideAdminRequest(user._id, false)}
                            disabled={decidingId === user._id}
                            className="bg-muted-foreground text-white px-3 py-1 rounded text-sm hover:brightness-95 transition disabled:opacity-50"
                          >
                            Reject
                          </button>
                        </>
                      )}
                      <Link href={`/admin/users/${user._id}`}>
                        <button className="bg-blue-500 text-white px-3 py-1 rounded text-sm hover:bg-blue-600 transition">
                          View
                        </button>
                      </Link>
                      <Link href={`/admin/users/${user._id}/edit`}>
                        <button className="bg-green-500 text-white px-3 py-1 rounded text-sm hover:bg-green-600 transition">
                          Edit
                        </button>
                      </Link>
                      <button
                        onClick={() => handleDeleteClick(user._id)}
                        className="bg-red-500 text-white px-3 py-1 rounded text-sm hover:bg-red-600 transition"
                      >
                        Delete
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      <div className="mt-4 flex justify-end items-center gap-3">
        <Link
          href={makePaginationLink((meta?.page || 1) - 1)}
          className={
            (meta?.page || 1) > 1 ? "text-primary-dark hover:underline" : "pointer-events-none text-muted-foreground"
          }
        >
          Previous
        </Link>
        <span className="mx-2 text-sm text-muted-foreground">
          Page {meta?.page || 1} of {meta?.totalPages || 1}
        </span>
        <Link
          href={makePaginationLink((meta?.page || 1) + 1)}
          className={
            (meta?.page || 1) < (meta?.totalPages || 1)
              ? "text-primary-dark hover:underline"
              : "pointer-events-none text-muted-foreground"
          }
        >
          Next
        </Link>
      </div>

      {/* Delete Confirmation Modal */}
      {deletingId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
          <div className="bg-card p-6 rounded-xl shadow-lg max-w-sm w-full">
            <h3 className="text-lg font-semibold text-foreground mb-2">Confirm Delete</h3>
            <p className="text-muted-foreground mb-6">Are you sure you want to delete this user? This action cannot be undone.</p>
            <div className="flex justify-end gap-3">
              <button
                onClick={() => setDeletingId(null)}
                className="px-4 py-2 text-muted-foreground hover:bg-muted rounded-lg transition"
              >
                Cancel
              </button>
              <button
                onClick={confirmDelete}
                className="px-4 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600 transition"
              >
                Delete User
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
