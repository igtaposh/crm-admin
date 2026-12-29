export default function Skeleton() {
  return (
    <div aria-busy="true" className="grid gap-4 motion-safe:animate-pulse">
      <span className="sr-only">Loading</span>
      <div className="h-12 w-1/3 rounded-xl bg-line" />
      <div className="h-32 rounded-xl bg-line" />
      <div className="h-64 rounded-xl bg-line" />
    </div>
  );
}
