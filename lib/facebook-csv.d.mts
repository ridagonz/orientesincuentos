export type FacebookNote = {
  external_id: string; title: string; subtitle: string; body_html: string; tags: string[]; sources: { title: string; url: string }[];
  published_at: string; video_url: string | null; video_vertical: boolean; warnings: string[];
};
export function parseCsv(text: string): Record<string, string>[];
export function toUtc(value: string, zone?: string): string;
export function sentenceCase(title: string, body?: string): string;
export function tagName(raw: string): string | null;
export function noteFromPost(row: Record<string, string>): { id: string; note?: FacebookNote; reason?: string };
