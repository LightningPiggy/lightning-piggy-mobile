// Regression test for #1831: a forged, newer kind 37516 listing served by a
// relay must never be returned as the base of an edit. Kind 37516 is only
// structure-checked on read, so fetchCache has to run the schnorr check and
// the author check itself.

import { finalizeEvent, generateSecretKey, getPublicKey } from 'nostr-tools/pure';
import { setCurrentUserPubkey } from './nostrActiveAccount';

const mockQuerySync = jest.fn();
const mockSubscribeMany = jest.fn();

jest.mock('./nostrService', () => ({
  pool: {
    querySync: (...a: unknown[]) => mockQuerySync(...a),
    subscribeMany: (...a: unknown[]) => mockSubscribeMany(...a),
    subscribeMap: jest.fn(),
  },
  DEFAULT_RELAYS: ['wss://default.example'],
  publishSignedEvent: jest.fn(),
}));

jest.mock('./devEventDenylist', () => ({
  isDevLeftover: () => false,
}));

jest.mock('./nostrPlacesService', () => ({
  GC_LISTING_KIND: 37516,
  GC_FOUND_LOG_KIND: 7516,
  GC_COMMENT_KIND: 1111,
  parseCache: (e: unknown) => e,
  parseFoundLogEvent: (e: unknown) => e,
}));

jest.mock('./geocacheRelays', () => ({
  GC_RELAYS: ['wss://gc.example'],
}));

// eslint-disable-next-line import/first
import { fetchCache, fetchCachesByAuthor, subscribeNearbyCaches } from './nostrPlacesPublisher';

const sk = generateSecretKey();
const hider = getPublicKey(sk);

const signListing = (createdAt: number, geohash: string) =>
  finalizeEvent(
    {
      kind: 37516,
      created_at: createdAt,
      tags: [
        ['d', 'piglet-1'],
        ['g', geohash],
        ['name', 'Real Piglet'],
      ],
      content: '',
    },
    sk,
  );

const forge = (genuine: ReturnType<typeof signListing>) => ({
  ...genuine,
  tags: [
    ['d', 'piglet-1'],
    ['g', 'ezzzzzz'],
    ['name', 'Real Piglet'],
  ],
});

beforeEach(() => {
  jest.clearAllMocks();
  setCurrentUserPubkey(null);
});

describe('listing reads only return verified, author-matching revisions (#1831)', () => {
  it('fetchCache ignores a newer forged revision and keeps the genuine one', async () => {
    const genuine = signListing(1_700_000_000, 'u4pruyd');
    // Relay serves a newer revision: same id/sig envelope, pin moved in the
    // tags, so the id no longer hashes to the content.
    const forged = {
      ...signListing(1_800_000_000, 'u4pruyd'),
      tags: [
        ['d', 'piglet-1'],
        ['g', 'ezzzzzz'],
        ['name', 'Real Piglet'],
      ],
    };
    mockQuerySync.mockResolvedValueOnce([forged, genuine]);

    const result = await fetchCache(hider, 'piglet-1', ['wss://gc.example']);

    expect(result).toBe(genuine);
  });

  it('fetchCache ignores a valid listing signed by a different author', async () => {
    const foreign = finalizeEvent(
      {
        kind: 37516,
        created_at: 1_800_000_000,
        tags: [
          ['d', 'piglet-1'],
          ['g', 'u4pruyd'],
          ['name', 'Foreign Piglet'],
        ],
        content: '',
      },
      generateSecretKey(),
    );
    mockQuerySync.mockResolvedValueOnce([foreign]);

    const result = await fetchCache(hider, 'piglet-1', ['wss://gc.example']);

    expect(result).toBeNull();
  });

  it('fetchCachesByAuthor drops a forged newer revision and keeps the genuine one', async () => {
    const genuine = signListing(1_700_000_000, 'u4pruyd');
    mockQuerySync.mockResolvedValueOnce([forge(signListing(1_800_000_000, 'u4pruyd')), genuine]);

    const result = await fetchCachesByAuthor(hider, ['wss://gc.example']);

    expect(result).toHaveLength(1);
    expect(result[0]).toBe(genuine);
  });

  it('subscribeNearbyCaches keeps a forged event claiming the active user as author out of the stream', () => {
    setCurrentUserPubkey(hider);
    const forgedOwn = forge(signListing(1_800_000_000, 'u4pruyd'));
    const onEvent = jest.fn();
    mockSubscribeMany.mockImplementationOnce(
      (_relays: unknown, _filter: unknown, handlers: { onevent: (e: unknown) => void }) => {
        handlers.onevent(forgedOwn);
        return { close: jest.fn() };
      },
    );

    const closer = subscribeNearbyCaches(['u4pruy'], onEvent, ['wss://gc.example']);
    closer();

    expect(onEvent).not.toHaveBeenCalled();
  });
});
