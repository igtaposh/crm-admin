"use client";
export default function ErrorPage() {
  return (
    <main className="p-12 text-center">
      <h1 className="mb-4 text-xl font-bold">
        Unable to load the control center
      </h1>
      Check the CRM connection and{" "}
      <button
        type="button"
        className="text-primary underline"
        onClick={() => location.reload()}
      >
        retry
      </button>
      .
    </main>
  );
}
