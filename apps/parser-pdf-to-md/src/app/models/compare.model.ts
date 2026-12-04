export type ViewMode = 'preview' | 'raw';

export type PanelStatus = 'idle' | 'loading' | 'ready' | 'error';

export interface ParseResult {
  markdown: string;
  error?: string;
  pdfType?: string;
}

export interface PanelState {
  status: PanelStatus;
  markdown: string;
  error: string | null;
  viewMode: ViewMode;
}

export interface RecentPanelSnapshot {
  markdown: string;
  error: string | null;
}

export interface RecentDocument {
  id: string;
  fileName: string;
  savedAt: number;
  pdfInspector: RecentPanelSnapshot;
  cloudflare: RecentPanelSnapshot;
}

export function createIdlePanel(): PanelState {
  return {
    status: 'idle',
    markdown: '',
    error: null,
    viewMode: 'preview',
  };
}
