export function ensureBundledStitcherInitialized(): Promise<void>;
export function mountInlineStitcher(
  hostEl: HTMLElement,
  initialMode?: 'manage' | 'manage_preset' | 'manage_wb' | 'preset' | 'worldbook' | 'convert',
): Promise<void>;
export function unmountInlineStitcher(): void;
export function openStandaloneStitcherModal(
  initialMode?: 'manage' | 'manage_preset' | 'manage_wb' | 'preset' | 'worldbook' | 'convert',
): Promise<void>;
