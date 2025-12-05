"use client";

import { useEffect, useMemo, useState } from "react";
import Loader from "@/components/ui/loader";

type Props = {
  name: string;
  size?: number;
  color?: string;
  className?: string;
  decorative?: boolean;
  ariaLabel?: string;
};

const cache: Record<string, string> = {};

export default function Icon({
  name,
  size = 16,
  color,
  className,
  decorative = true,
  ariaLabel,
}: Props) {
  const [svg, setSvg] = useState<string | null>(null);
  const src = useMemo(() => `/icons/${name}.svg`, [name]);
  useEffect(() => {
    let mounted = true;
    const load = async () => {
      if (cache[src]) {
        if (mounted) setSvg(cache[src]);
        return;
      }
      const res = await fetch(src);
      if (!res.ok) {
        const fallbackSrc = "/icons/default.svg";
        if (cache[fallbackSrc]) {
          if (mounted) setSvg(cache[fallbackSrc]);
          return;
        }
        const fres = await fetch(fallbackSrc);
        if (!fres.ok) {
          if (mounted) setSvg(null);
          return;
        }
        const ftext = await fres.text();
        cache[fallbackSrc] = ftext;
        if (mounted) setSvg(ftext);
        return;
      }
      const text = await res.text();
      cache[src] = text;
      if (mounted) setSvg(text);
    };
    load();
    return () => {
      mounted = false;
    };
  }, [src]);
  const style = useMemo(
    () => ({ width: size, height: size, color }),
    [size, color]
  );
  if (!svg) return <Loader size={size} />;
  const html = svg
    .replace(/<svg(.*?)>/, (m, g1) => {
      let attrs = g1;
      attrs = attrs.replace(/width=".*?"/g, "");
      attrs = attrs.replace(/height=".*?"/g, "");
      if (!/fill=/.test(attrs)) attrs += ' fill="currentColor"';
      return `<svg${attrs}>`;
    })
    .replace(/stroke="(?!currentColor).*?"/g, 'stroke="currentColor"');
  return (
    <span
      className={
        className
          ? `inline-flex items-center justify-center ${className}`
          : "inline-flex items-center justify-center"
      }
      style={style as any}
      role={decorative ? "img" : undefined}
      aria-hidden={decorative ? true : undefined}
      aria-label={decorative ? undefined : ariaLabel || name}
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
}
