import type { ReactNode } from "react";

/** Only authentication and profile forms should be centered in the viewport. */
export function FormShell({children}:{children:ReactNode}) {
  return <div className="grid min-h-dvh place-items-center overflow-hidden p-4">{children}</div>;
}
