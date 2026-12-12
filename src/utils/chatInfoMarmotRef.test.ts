import {
  chatInfoMarmotRef,
  resolveChatInfoChatId,
  resolveChatInfoDeviceCounts,
} from './chatInfoMarmotRef';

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

describe('resolveChatInfoDeviceCounts (#1828)', () => {
  it('uses live counts when the live chat id is selected', () => {
    const liveCounts = new Map([['peer-live', 2]]);
    const capturedCounts = new Map([['peer-captured', 1]]);

    expect(resolveChatInfoDeviceCounts('chat-live', liveCounts, 'chat-live', capturedCounts)).toBe(
      liveCounts,
    );
  });

  it('uses navigation counts while the captured chat id is the fallback', () => {
    const capturedCounts = new Map([['peer-captured', 1]]);

    expect(resolveChatInfoDeviceCounts(null, null, 'chat-captured', capturedCounts)).toBe(
      capturedCounts,
    );
  });

  it('does not use captured counts when the live id is selected without live counts', () => {
    const capturedCounts = new Map([['peer-captured', 1]]);

    expect(resolveChatInfoDeviceCounts('chat-live', null, 'chat-live', capturedCounts)).toBeNull();
  });
});
