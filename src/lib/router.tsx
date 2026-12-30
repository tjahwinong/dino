import { useEffect, useState, type AnchorHTMLAttributes, type MouseEvent, type ReactNode } from "react";

function normalizePath(path: string): string {
  const bersih = path.replace(/\/+$/, "");
  return bersih === "" ? "/" : bersih;
}

function hashPath(): string | null {
  const h = window.location.hash;
  return h.startsWith("#/") ? h.slice(1) || "/" : null;
}

function currentPath(): string {
  return normalizePath(hashPath() ?? window.location.pathname);
}

function redirectHash(): void {
  const target = hashPath();
  if (target !== null) window.history.replaceState(window.history.state, "", target);
}

function navigate(to: string, opsi: { replace?: boolean } = {}): void {
  if (opsi.replace) window.history.replaceState(window.history.state, "", to);
  else window.history.pushState(window.history.state, "", to);
  window.dispatchEvent(new PopStateEvent("popstate"));
}

export function useRoute(): string[] {
  const [path, setPath] = useState(currentPath);
  useEffect(() => {
    redirectHash();
    const onChange = () => {
      redirectHash();
      setPath(currentPath());
      window.scrollTo({ top: 0 });
    };
    window.addEventListener("popstate", onChange);
    window.addEventListener("hashchange", onChange);
    return () => {
      window.removeEventListener("popstate", onChange);
      window.removeEventListener("hashchange", onChange);
    };
  }, []);
  return path.split("/").filter(Boolean);
}

interface LinkProps extends Omit<AnchorHTMLAttributes<HTMLAnchorElement>, "href"> {
  to: string;
  children: ReactNode;
}
export function Link({ to, children, onClick, ...rest }: LinkProps) {
  const handleClick = (e: MouseEvent<HTMLAnchorElement>) => {
    onClick?.(e);
    if (
      e.defaultPrevented ||
      e.button !== 0 ||
      e.metaKey ||
      e.ctrlKey ||
      e.shiftKey ||
      e.altKey ||
      rest.target === "_blank" ||
      rest.download !== undefined
    ) {
      return;
    }
    e.preventDefault();
    navigate(to);
  };
  return (
    <a href={to} {...rest} onClick={handleClick}>
      {children}
    </a>
  );
}
