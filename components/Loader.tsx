import { LoaderCircle } from "lucide-react";
export default function Loader() {
  return (
    <LoaderCircle
      aria-label="Loading"
      className="mx-auto my-12 animate-spin text-primary"
    />
  );
}
