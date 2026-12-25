import { cardThemes, themeList } from './cardThemes';
import { getCardBgStyle } from './cards';

it('offers the Piggy Icon design once with its own artwork', () => {
  const design = cardThemes['piggy-icon'];
  expect(themeList.filter(({ id }) => id === design.id)).toEqual([design]);
  expect(design.backgroundImage).toBeDefined();
  expect(design.backgroundImageResizeMode).toBe('contain');
  expect(getCardBgStyle(design.backgroundImageStyle, false)).toEqual(
    expect.objectContaining({ width: '42%' }),
  );
});
