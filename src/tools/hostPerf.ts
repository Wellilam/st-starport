type Host = typeof globalThis & {
  Luker?: unknown;
  __ASTRA_HOST__?: { isAstraHost: boolean };
  __TAURITAVERN__?: { api?: { chatSurface?: { isManagedOwnershipRequired?: () => boolean } } };
};
const host = globalThis as Host;
export const virtualChat = () => host.__TAURITAVERN__?.api?.chatSurface?.isManagedOwnershipRequired?.() === true;
export const REPLY_START_MANAGED_HINT = 'TauriTavern 虚拟聊天已接管滚动，暂不支持「生成后回到本条回复开头」。';
const luker = () => Boolean(host.Luker || globalThis.document?.getElementById?.('luker_update_controls'));
export const hostWindow = () => virtualChat() || luker();
export const hostSave = () => Boolean(host.__ASTRA_HOST__?.isAstraHost || luker());
