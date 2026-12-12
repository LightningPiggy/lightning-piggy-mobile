import type { MarmotChatRef } from '../hooks/useMarmotDevices';
import type { RootStackParamList } from '../navigation/types';

/**
 * Which Marmot chat the Chat info screen should look up live (#1828). The
 * menu captures `chatId` when it opens, which is null if the Marmot session
 * hasn't loaded its groups yet, so the screen re-resolves the chat from the
 * same ref the conversation used. A 1:1 counts only when it runs on Marmot.
 */
export function chatInfoMarmotRef(
  params: Pick<RootStackParamList['ChatInfo'], 'groupId' | 'protocol' | 'contact'>,
): MarmotChatRef {
  if (params.groupId) return { groupId: params.groupId };
  if (params.protocol === 'marmot' && params.contact?.pubkey) {
    return { peer: params.contact.pubkey };
  }
  return {};
}

/**
 * The chat id Chat info acts on: the live lookup wins once the session has
 * resolved it, otherwise the id captured at navigation (#1828). Null while
 * neither is known, which hides the members and relays entry points.
 */
export function resolveChatInfoChatId(
  liveChatId: string | null,
  capturedChatId: string | null | undefined,
): string | null {
  return liveChatId ?? capturedChatId ?? null;
}

/** Device counts must come from the same chat id as the selected lookup. */
export function resolveChatInfoDeviceCounts(
  liveChatId: string | null,
  liveCounts: ReadonlyMap<string, number> | null,
  selectedChatId: string | null,
  capturedCounts: ReadonlyMap<string, number>,
): ReadonlyMap<string, number> | null {
  return liveChatId !== null && selectedChatId === liveChatId ? liveCounts : capturedCounts;
}
