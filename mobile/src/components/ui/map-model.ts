export function mapSearchUrl(query: string) {
  return `https://www.google.com/maps/search/?${new URLSearchParams({ api: '1', query })}`;
}
export function mapEmbedUrl(query: string, language: string, key?: string, sharedUrl?: string) {
  if (!query.trim()) return null;
  if (sharedUrl) {
    try {
      const url = new URL(sharedUrl);
      if (url.protocol !== 'https:' || url.hostname !== 'www.google.com' || url.pathname !== '/maps/embed' || !url.searchParams.has('pb')) return null;
      url.searchParams.set('hl', language === 'vi' ? 'vi' : 'en');
      return url.toString();
    } catch { return null; }
  }
  if (!key?.trim()) return null;
  return `https://www.google.com/maps/embed/v1/place?${new URLSearchParams({ key: key.trim(), q: query, language: language === 'vi' ? 'vi' : 'en' })}`;
}
export function mapHtml(url: string) {
  const escaped = url.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
  return `<!doctype html><html><head><meta name="viewport" content="width=device-width,initial-scale=1"><style>html,body{margin:0;height:100%;background:#f3f4f1}iframe{border:0;width:100%;height:100%}</style></head><body><iframe title="Google Maps" src="${escaped}" referrerpolicy="strict-origin-when-cross-origin" allowfullscreen></iframe></body></html>`;
}
