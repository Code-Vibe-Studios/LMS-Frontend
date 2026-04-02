import { Search } from "lucide-react";

import { Input } from "@/components/ui/input";

type SearchInputProps = Omit<React.InputHTMLAttributes<HTMLInputElement>, "type">;

export function SearchInput(props: SearchInputProps) {
  return (
    <div className="relative w-full">
      <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
      <Input className="pl-9" type="search" {...props} />
    </div>
  );
}
