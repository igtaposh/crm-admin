import { Search } from "lucide-react";
export default function Searchbox(
  props: React.InputHTMLAttributes<HTMLInputElement>,
) {
  return (
    <div className="relative min-w-0 flex-1">
      <Search size={17} className="absolute top-3 left-3 text-muted" />
      <input
        type="search"
        aria-label={props.placeholder}
        {...props}
        className="h-[42px] w-full rounded-lg border border-line bg-soft pr-3 pl-10 text-sm focus:outline-primary"
      />
    </div>
  );
}
