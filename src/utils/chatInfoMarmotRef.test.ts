import { chatInfoMarmotRef, resolveChatInfoChatId } from './chatInfoMarmotRef';

const contact = { pubkey: 'a'.repeat(64) } as never;

describe('chatInfoMarmotRef (#1828)', () => {
  it('looks a group up by its app group id', () => {
    expect(chatInfoMarmotRef({ groupId: 'marmot:abc', protocol: 'marmot' })).toEqual({
      groupId: 'marmot:abc',
    });
  });

  it('looks a 1:1 up by peer only when it runs on Marmot', () => {
    expect(chatInfoMarmotRef({ protocol: 'marmot', contact })).toEqual({ peer: 'a'.repeat(64) });
    expect(chatInfoMarmotRef({ protocol: 'nip17', contact })).toEqual({});
    expect(chatInfoMarmotRef({ protocol: 'nip04', contact })).toEqual({});
  });
});

describe('resolveChatInfoChatId (#1828)', () => {
  it('uses the live chat id when the captured one was null (session not loaded at navigation)', () => {
    expect(resolveChatInfoChatId('chat-live', null)).toBe('chat-live');
    expect(resolveChatInfoChatId('chat-live', undefined)).toBe('chat-live');
  });

  it('prefers the live id over the captured one', () => {
    expect(resolveChatInfoChatId('chat-live', 'chat-captured')).toBe('chat-live');
  });

  it('falls back to the captured id until the live lookup resolves', () => {
    expect(resolveChatInfoChatId(null, 'chat-captured')).toBe('chat-captured');
  });

  it('is null while neither id is known', () => {
    expect(resolveChatInfoChatId(null, null)).toBeNull();
  });
});
