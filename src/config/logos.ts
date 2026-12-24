export interface DefaultLogoItem {
  id: string;
  label: string;
  url: string;
  defaultSide: 'left' | 'right';
}

const globLogos = import.meta.glob('../../logos/*.{png,svg,jpg,jpeg,webp}', {
  eager: true,
  query: '?url',
  import: 'default',
}) as Record<string, string>;

const KNOWN_META: Record<string, { label: string; side: 'left' | 'right'; order: number }> = {
  gore: { label: 'GORE Biobío', side: 'left', order: 1 },
  muni: { label: 'Municipalidad de Arauco', side: 'left', order: 2 },
  pladetur: { label: 'PLADETUR Arauco', side: 'right', order: 3 },
  rau: { label: 'RAU Consultores', side: 'right', order: 4 },
};

function buildDefaultLogos(): DefaultLogoItem[] {
  const entries = Object.entries(globLogos);
  if (entries.length === 0) {
    return [
      { id: 'gore', label: 'GORE Biobío', url: '/logos/gore.png', defaultSide: 'left' },
      { id: 'muni', label: 'Municipalidad de Arauco', url: '/logos/muni.png', defaultSide: 'left' },
      { id: 'pladetur', label: 'PLADETUR Arauco', url: '/logos/pladetur.png', defaultSide: 'right' },
      { id: 'rau', label: 'RAU Consultores', url: '/logos/rau.png', defaultSide: 'right' },
    ];
  }

  return entries
    .map(([filePath, url]) => {
      const fileName = filePath.split('/').pop() ?? filePath;
      const baseId = fileName.replace(/\.[^.]+$/, '').toLowerCase();
      const meta = KNOWN_META[baseId];
      return {
        id: baseId,
        label: meta?.label ?? baseId.toUpperCase(),
        url,
        defaultSide: meta?.side ?? ('right' as const),
        order: meta?.order ?? 99,
      };
    })
    .sort((a, b) => a.order - b.order)
    .map(({ id, label, url, defaultSide }) => ({ id, label, url, defaultSide }));
}

export const DEFAULT_LOGOS: DefaultLogoItem[] = buildDefaultLogos();

export const DEFAULT_LEFT_LOGO_URLS: string[] = DEFAULT_LOGOS.filter(
  (l) => l.defaultSide === 'left'
).map((l) => l.url);

export const DEFAULT_RIGHT_LOGO_URLS: string[] = DEFAULT_LOGOS.filter(
  (l) => l.defaultSide === 'right'
).map((l) => l.url);
