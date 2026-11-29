import { Search } from "lucide-react"
import { Input, type InputProps } from "@/components/ui/input"
import { cn } from "@/lib/utils"

/** Búsqueda en píldora con lupa; ocupa el espacio libre de la fila de filtros. */
export function SearchInput({ className, ...props }: Readonly<InputProps>) {
  return (
    <div className="relative min-w-[180px] basis-full sm:flex-1 sm:basis-auto">
      <Search
        aria-hidden="true"
        className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground"
      />
      <Input
        type="search"
        aria-label={props.placeholder}
        className={cn("rounded-full pl-10", className)}
        {...props}
      />
    </div>
  )
}
