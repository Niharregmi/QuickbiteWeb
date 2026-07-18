"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createBlogAction } from "@/lib/actions/blog-action";

export default function Page() {
  const router = useRouter();
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setSuccess(false);

    try {
      const res = await createBlogAction({ title, content });
      if (res.success) {
        setSuccess(true);
        setTimeout(() => {
          router.push("/admin/blogs");
        }, 1000);
      } else {
        setError(res.message || "Failed to create blog");
      }
    } catch {
      setError("An unexpected error occurred");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-semibold text-foreground">Create New Blog</h1>
        <button
          onClick={() => router.back()}
          className="bg-muted text-foreground px-4 py-2 rounded-lg text-sm font-medium hover:bg-muted/70 transition"
        >
          Back
        </button>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label
            htmlFor="create-title"
            className="block text-sm font-medium text-foreground mb-1"
          >
            Title
          </label>
          <input
            id="create-title"
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            required
            className="border border-input rounded px-3 py-2 w-full bg-card text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
            placeholder="Blog title"
          />
        </div>

        <div>
          <label
            htmlFor="create-content"
            className="block text-sm font-medium text-foreground mb-1"
          >
            Content
          </label>
          <textarea
            id="create-content"
            value={content}
            onChange={(e) => setContent(e.target.value)}
            required
            rows={12}
            className="border border-input rounded px-3 py-2 w-full bg-card text-foreground focus:outline-none focus:ring-2 focus:ring-ring resize-y"
            placeholder="Write your blog content here..."
          />
        </div>

        {error && (
          <div className="text-destructive text-sm bg-destructive/10 border border-destructive/30 rounded p-3">
            {error}
          </div>
        )}

        {success && (
          <div className="text-green-600 text-sm bg-green-50 border border-green-200 rounded p-3">
            Blog created successfully! Redirecting…
          </div>
        )}

        <div className="flex gap-3">
          <button
            type="submit"
            disabled={loading}
            className="bg-primary text-primary-foreground px-6 py-2 rounded-lg font-medium hover:brightness-105 transition disabled:opacity-50"
          >
            {loading ? "Creating…" : "Create Blog"}
          </button>
          <button
            type="button"
            onClick={() => router.back()}
            className="bg-muted text-foreground px-6 py-2 rounded-lg font-medium hover:bg-muted/70 transition"
          >
            Cancel
          </button>
        </div>
      </form>
    </div>
  );
}
