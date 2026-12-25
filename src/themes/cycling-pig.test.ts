import { cardThemes, themeList } from './cardThemes';
import { getCardBgStyle } from './cards';

it.each(['cycling-pig', 'skateboarding-pig', 'electric-car-pig'] as const)(
  'offers %s once with its own artwork',
  (key) => {
    const design = cardThemes[key];
    expect(themeList.filter(({ id }) => id === design.id)).toEqual([design]);
    expect(design.backgroundImage).toBeDefined();
    expect(design.backgroundImageResizeMode).toBe('stretch');
    expect(getCardBgStyle(design.backgroundImageStyle, false)).toEqual(
      expect.objectContaining({ left: 0, right: 0 }),
    );
  },
);
