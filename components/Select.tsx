export default function Select({
  label,
  ...props
}: React.SelectHTMLAttributes<HTMLSelectElement> & { label: string }) {
  return (
    <label className="grid min-w-0 gap-1.5 text-[13px] font-medium">
      {label}
      <select
        {...props}
        className="h-[42px] w-full min-w-0 rounded-lg border border-line bg-panel px-3 text-sm font-normal focus:outline-primary"
      />
    </label>
  );
}
