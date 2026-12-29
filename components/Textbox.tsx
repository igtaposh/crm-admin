export default function Textbox({
  label,
  ...props
}: React.TextareaHTMLAttributes<HTMLTextAreaElement> & { label: string }) {
  return (
    <label className="grid gap-2 font-medium">
      {label}
      <textarea
        {...props}
        className="rounded-lg border border-line bg-panel p-3 font-normal focus:outline-primary"
      />
    </label>
  );
}
