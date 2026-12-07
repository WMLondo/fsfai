import type { HeroUINativeConfig } from "heroui-native";

/** HeroUI Native provider config. The styling-principles dev log is off: the frontend skill documents the rules. */
export const HERO_UI_CONFIG = {
  devInfo: { stylingPrinciples: false },
} as const satisfies HeroUINativeConfig;
