// Ajuda os eixos numéricos dos gráficos a caberem na tela.
//
// O Recharts reserva uma largura fixa (60px) para o eixo Y e não mede o texto.
// Números grandes ("2.000.000.000") ou uma fonte maior em telas grandes passam
// dessa largura e o SVG corta o começo dos rótulos. Aqui os números viram uma
// forma curta ("2 bi", "350 mil") e a largura do eixo é calculada a partir do
// maior rótulo e do tamanho da fonte.

const compact = new Intl.NumberFormat("pt-BR", {
  notation: "compact",
  maximumFractionDigits: 1,
});

export function formatAxisNumber(value: unknown): string {
  if (typeof value !== "number" || !Number.isFinite(value)) {
    return String(value ?? "");
  }
  // Anos ficam como estão (1900 a 2100).
  if (Number.isInteger(value) && value >= 1900 && value <= 2100) {
    return value.toString();
  }
  if (Math.abs(value) < 10_000) return value.toLocaleString("pt-BR");
  return compact.format(value);
}

// Largura do eixo Y para os valores dados, com folga para o traço do eixo.
// fontPx é o tamanho da fonte dos rótulos em pixels.
export function yAxisWidth(
  values: unknown[],
  fontPx: number,
  format: (v: unknown) => string = formatAxisNumber,
): number {
  let longest = 1;
  for (const v of values) {
    if (typeof v !== "number" || !Number.isFinite(v)) continue;
    // O Recharts arredonda o topo da escala para cima; o dobro do valor cobre
    // o rótulo mais longo que ele pode escolher.
    for (const candidate of [v, v * 2]) {
      longest = Math.max(longest, format(candidate).length);
    }
  }
  // ~0,62 da altura da fonte por caractere, mais o traço e um respiro.
  return Math.ceil(longest * fontPx * 0.62 + 14);
}

// Todos os valores numéricos das chaves pedidas, para medir o eixo.
export function valuesOf<T extends object>(
  data: T[] | undefined,
  keys: (keyof T | string)[],
): number[] {
  if (!data) return [];
  const out: number[] = [];
  for (const row of data) {
    for (const k of keys) {
      const v = (row as Record<string, unknown>)[k as string];
      if (typeof v === "number") out.push(v);
    }
  }
  return out;
}
