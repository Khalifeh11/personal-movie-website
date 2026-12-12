import { Fragment, type ReactNode } from "react";

/**
 * Items separated by " · " where a line may only break between items: each item keeps its
 * trailing dot and never splits ("IMDb / 7.9", "Slow / & quiet", a dot starting a line).
 */
export function Joined({ items }: { items: ReactNode[] }) {
  return items.map((item, i) => (
    <Fragment key={i}>
      {i > 0 && " "}
      <span className="whitespace-nowrap">
        {item}
        {i < items.length - 1 && " ·"}
      </span>
    </Fragment>
  ));
}
