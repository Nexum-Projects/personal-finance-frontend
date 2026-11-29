import type { ReactNode } from "react"
import { Button } from "@/components/ui/button"

type Props<F extends string> = Readonly<{
  fields: readonly F[]
  labels: Record<F, string>
  onSort: (field: F) => void
  sortIcon: (field: F) => ReactNode
}>

/** Orden para listas en tarjetas (sin cabecera de tabla): mismos campos y parámetros. */
export function SortBar<F extends string>({
  fields,
  labels,
  onSort,
  sortIcon,
}: Props<F>) {
  return (
    <div className="flex flex-wrap gap-2">
      {fields.map((field) => (
        <Button
          key={field}
          variant="outline"
          size="sm"
          onClick={() => onSort(field)}
        >
          {labels[field]}
          {sortIcon(field)}
        </Button>
      ))}
    </div>
  )
}
