import { useEffect, useState } from "react";

// Quanto o tamanho de fonte da raiz cresceu em relação aos 16px padrão.
// O CSS aumenta a fonte da raiz em telas grandes; os gráficos usam alturas em px
// e precisam crescer junto com o resto da interface.
function readScale() {
  if (typeof window === "undefined") return 1;
  const size = parseFloat(getComputedStyle(document.documentElement).fontSize);
  return Number.isFinite(size) && size > 0 ? size / 16 : 1;
}

export function useRootScale() {
  const [scale, setScale] = useState(readScale);
  useEffect(() => {
    const onResize = () => setScale(readScale());
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);
  return scale;
}
