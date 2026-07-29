"use client";

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="min-h-[50vh] flex items-center justify-center p-6">
      <div className="max-w-sm w-full text-center bg-card border border-border rounded-2xl shadow-sm p-8">
        <h2 className="text-lg font-semibold text-foreground mb-2">
          Something went wrong
        </h2>
        <p className="text-sm text-muted-foreground mb-6">
          {error.message || "An unexpected error occurred while loading this page."}
        </p>
        <button
          onClick={() => reset()}
          className="bg-primary text-primary-foreground px-5 py-2 rounded-lg text-sm font-medium hover:brightness-105 transition"
        >
          Try again
        </button>
      </div>
    </div>
  );
}
