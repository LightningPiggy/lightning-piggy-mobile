import { cardThemes, themeList } from './cardThemes';
import { getCardBgStyle } from './cards';

it('offers the Cycling Pig design once with its own artwork', () => {
  const design = cardThemes['cycling-pig'];
  expect(themeList.filter(({ id }) => id === design.id)).toEqual([design]);
  expect(design.backgroundImage).toBeDefined();
  expect(design.backgroundImageResizeMode).toBe('stretch');
  expect(getCardBgStyle(design.backgroundImageStyle, false)).toEqual(
    expect.objectContaining({ left: 0, right: 0 }),
  );
});
