import { MotionGlobalConfig } from "framer-motion";

// Storybook's preview annotations (NDSProvider, etc.) are applied automatically
// by @storybook/addon-vitest (since Storybook 10.3).

// Skip framer-motion animations in tests so assertions don't race against WAAPI transitions
MotionGlobalConfig.skipAnimations = true;
