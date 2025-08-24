import { useEffect } from "react";

interface DynamicBackgroundProps {
  hue: string;
}

export function DynamicBackground({ hue }: DynamicBackgroundProps) {
  useEffect(() => {
    const hueNum = parseInt(hue);
    const background = `linear-gradient(135deg, 
      hsl(${hueNum}, 20%, 96%) 0%, 
      hsl(${(hueNum + 30) % 360}, 15%, 94%) 50%, 
      hsl(${(hueNum + 60) % 360}, 25%, 96%) 100%)`;

    document.documentElement.style.setProperty('--dynamic-bg', background);
  }, [hue]);

  return (
    <div 
      className="fixed inset-0 animate-gradient-x transition-all duration-1000 -z-10"
      style={{ 
        background: `var(--dynamic-bg, linear-gradient(135deg, hsl(220, 20%, 96%) 0%, hsl(250, 15%, 94%) 50%, hsl(280, 25%, 96%) 100%))`
      }}
    />
  );
}
