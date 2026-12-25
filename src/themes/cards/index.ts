import { ImageStyle } from 'react-native';
import { knowAllCardStyles } from '../../styles/KnowAllCard.styles';
import type { CardBackgroundStyle } from '../cardThemes';
import { bgStyle as zaplieStyle } from '../../styles/ZaplieCard.styles';
import { bgStyle as albyStyle } from './alby';
import { bgStyle as bitcoinStyle } from './bitcoin';
import { bgStyle as bitpopartStyle } from './bitpopart';
import { bgStyle as defaultStyle } from './default';
import { bgStyle as bikeCard } from './cycling-pig';
import { bgStyle as lightningBeeStyle } from './lightning-bee';
import { bgStyle as lightningCatStyle } from './lightning-cat';
import { bgStyle as lightningCowStyle } from './lightning-cow';
import { bgStyle as lightningGoatStyle } from './lightning-goat';
import { bgStyle as lightningPiggyStyle } from './lightning-piggy';
import { bgStyle as lightningWhaleStyle } from './lightning-whale';
import { bgStyle as lnbitsStyle } from './lnbits';
import { bgStyle as nostrichStyle } from './nostrich';
import { bgStyle as coinosStyle } from './coinos';
import { bgStyle as primalStyle } from './primal';
import { bgStyle as revolutStyle } from './revolut';
import { bgStyle as xapoStyle } from './xapo';
import { bgStyle as tennisStyle } from './tennis';
import { bgStyle as footballStyle } from './football';
import { bgStyle as basketballStyle } from './basketball';
import { bgStyle as f1Style } from './f1';
import { bgStyle as spaceshipStyle } from './spaceship';
import { bgStyle as aiRobotStyle } from './ai-robot';
import { bgStyle as invadersStyle } from '../../styles/InvadersCard.styles';
import { bgStyle as wiseOwlStyle } from '../../styles/WiseOwlCard.styles';

// CardBackgroundStyle includes every CardTheme plus named artwork styles,
// so adding a new theme or artwork name forces a corresponding entry here at
// compile time. `'default'` lives outside `CardTheme` because it's
// the fallback when no theme is selected, not a user-pickable option.
const cardBgStyles: Record<CardBackgroundStyle | 'default', ImageStyle> = {
  default: defaultStyle.full,
  'cycling-pig': bikeCard.full,
  'lightning-bee': lightningBeeStyle.full,
  'lightning-cat': lightningCatStyle.full,
  bitpopart: bitpopartStyle.full,
  'lightning-cow': lightningCowStyle.full,
  'lightning-goat': lightningGoatStyle.full,
  nostrich: nostrichStyle.full,
  'lightning-piggy': lightningPiggyStyle.full,
  'wise-owl': wiseOwlStyle.full,
  invaders: invadersStyle.full,
  zaplie: zaplieStyle.full,
  'zaplie-bolt': zaplieStyle.full,
  'lightning-whale': lightningWhaleStyle.full,
  sallie: knowAllCardStyles.background,
  poppie: knowAllCardStyles.background,
  bitcoin: bitcoinStyle.full,
  alby: albyStyle.full,
  lnbits: lnbitsStyle.full,
  primal: primalStyle.full,
  coinos: coinosStyle.full,
  revolut: revolutStyle.full,
  xapo: xapoStyle.full,
  // Sports themes (#102) — graffiti artwork positioned per theme.
  tennis: tennisStyle.full,
  football: footballStyle.full,
  basketball: basketballStyle.full,
  f1: f1Style.full,
  spaceship: spaceshipStyle.full,
  'ai-robot': aiRobotStyle.full,
};

export function getCardBgStyle(
  styleName: CardBackgroundStyle | undefined,
  _mini: boolean,
): ImageStyle {
  return cardBgStyles[styleName ?? 'default'] ?? cardBgStyles.default;
}
