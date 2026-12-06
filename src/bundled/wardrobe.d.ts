export function ensureBundledWardrobeInitialized(opts?: { backgroundHooks?: boolean }): Promise<void>;
export function mountInlineWardrobe(hostEl: HTMLElement, initialAvatarId?: string | null): Promise<void>;
export function unmountInlineWardrobe(): void;
export function openStandaloneWardrobeModal(initialAvatarId?: string | null): Promise<void>;
export function runBundledWardrobeInterceptor(chat: unknown[], contextSize: number, abort: unknown, type: string): Promise<void>;
