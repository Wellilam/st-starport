import { lazyView } from '../LazyMount';

export const ApiModelsPage = lazyView(async () => (await import('./ApiModelsPage')).ApiModelsPage);
export const MvuApiConfigCard = lazyView(async () => (await import('../MvuApiConfigCard')).MvuApiConfigCard);
export const CardPage = lazyView(async () => (await import('./CardPage')).CardPage);
export const IllustGlobalPage = lazyView(async () => (await import('./IllustGlobalPage')).IllustGlobalPage);
export const VoiceStudioPage = lazyView(async () => (await import('./VoiceStudioPage')).VoiceStudioPage);
export const NotebookView = lazyView(async () => (await import('../NotebookView')).NotebookView);
