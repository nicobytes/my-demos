/** Keep page content only; drop Cloudflare Metadata (and Contents wrapper). */
export function stripCloudflareMetadata(markdown: string): string {
  const value = markdown.trim();
  if (!value) {
    return '';
  }

  const contentsMatch = value.match(/^## Contents\s*$/m);
  if (contentsMatch?.index !== undefined) {
    return value.slice(contentsMatch.index + contentsMatch[0].length).trim();
  }

  return value
    .replace(/^## Metadata\s*[\s\S]*?(?=^## |\z)/m, '')
    .trim();
}
