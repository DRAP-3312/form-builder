import type { ReactNode } from "react";

type PageContainerProps = {
  children: ReactNode;
  className?: string;
  wide?: boolean;
};

export function PageContainer({ children, className = "", wide = false }: PageContainerProps) {
  const widthClassName = wide ? "max-w-7xl" : "max-w-5xl";

  return (
    <div className={`mx-auto w-full ${widthClassName} px-4 py-8 sm:px-6 ${className}`.trim()}>
      {children}
    </div>
  );
}
