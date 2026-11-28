import React from "react";
import {staticFile} from "remotion";

// Nama ikon = nama file di public/icons/lucide (daftar lengkap: iconCatalog.ts).
export type LucideIconName = string;

export const LucideIcon: React.FC<{
  name: LucideIconName;
  size?: number;
  color?: string;
  opacity?: number;
}> = ({name, size = 28, color = "#2997ff", opacity = 1}) => {
  const source = staticFile(`icons/lucide/${name}.svg`);
  return <span style={{
    display: "inline-block",
    width: size,
    height: size,
    flex: "0 0 auto",
    backgroundColor: color,
    opacity,
    WebkitMaskImage: `url(${source})`,
    maskImage: `url(${source})`,
    WebkitMaskRepeat: "no-repeat",
    maskRepeat: "no-repeat",
    WebkitMaskPosition: "center",
    maskPosition: "center",
    WebkitMaskSize: "contain",
    maskSize: "contain",
  }} />;
};
