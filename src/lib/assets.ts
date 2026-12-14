export function getBasePath(): string {
  if (process.env.NEXT_PUBLIC_BASE_PATH) {
    return process.env.NEXT_PUBLIC_BASE_PATH.replace(/\/+$/, '');
  }
  if (process.env.NEXT_PUBLIC_STATIC_PREVIEW === 'true') {
    return '/litelearn';
  }
  return '';
}

export function withBasePath(assetPath: string): string {
  const normalized = assetPath.startsWith('/') ? assetPath : `/${assetPath}`;
  const base = getBasePath();
  if (!base) return normalized;
  if (normalized.startsWith(`${base}/`) || normalized === base) {
    return normalized;
  }
  return `${base}${normalized}`;
}