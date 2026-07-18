import { fetchBlogByIdAction } from "@/lib/actions/blog-action";
import Link from "next/link";

export default async function Page({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const blogResponse = await fetchBlogByIdAction(id);

  if (!blogResponse.success) {
    throw new Error(blogResponse.message || "Failed to fetch blog");
  }
  if (!blogResponse.data) {
    throw new Error("No blog data available");
  }

  const blog = blogResponse.data;

  return (
    <div className="mt-4">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-semibold text-foreground">Blog Details</h1>
        <div className="flex gap-2">
          <Link href={`/admin/blogs/${id}/edit`}>
            <button className="bg-green-500 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-green-600 transition">
              Edit
            </button>
          </Link>
          <Link href="/admin/blogs">
            <button className="bg-muted text-foreground px-4 py-2 rounded-lg text-sm font-medium hover:bg-muted/70 transition">
              Back
            </button>
          </Link>
        </div>
      </div>

      <div className="space-y-4">
        <div className="mb-4">
          <span className="text-sm text-muted-foreground font-medium">Author:</span>
          <p className="mt-1 text-foreground">{blog.authorId?.email}</p>
        </div>

        <div className="mb-4 text-xl font-bold text-foreground">
          Blog Title: {blog.title}
        </div>

        <div className="mb-4">
          <span className="text-sm text-muted-foreground font-medium">Published:</span>
          <p className="mt-1 text-muted-foreground text-sm">
            {new Date(blog.createdAt).toLocaleString()}
          </p>
        </div>

        <div className="mb-4">
          <span className="text-sm text-muted-foreground font-medium">Content:</span>
          <div className="mt-2 p-4 bg-muted rounded-lg border border-border text-foreground whitespace-pre-wrap leading-relaxed">
            {blog.content}
          </div>
        </div>
      </div>
    </div>
  );
}
