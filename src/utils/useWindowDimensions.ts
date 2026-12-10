import { useEffect, useState } from "react";
import { useTheme } from "styled-components";
import type { DefaultNDSThemeType } from "../theme";

const xlargeBreakpoint = (theme: DefaultNDSThemeType) => parseFloat(theme.breakpoints.extraLarge);
const largeBreakpoint = (theme: DefaultNDSThemeType) => parseFloat(theme.breakpoints.large);
const mediumBreakpoint = (theme: DefaultNDSThemeType) => parseFloat(theme.breakpoints.medium);
const smallBreakpoint = (theme: DefaultNDSThemeType) => parseFloat(theme.breakpoints.small);
const xSmallBreakpoint = (theme: DefaultNDSThemeType) => parseFloat(theme.breakpoints.extraSmall);

export const getWindowDimensionInfo = (width: number | null, height: number | null, theme: DefaultNDSThemeType) => ({
  width,
  height,
  widthBreakpoints: {
    xlargeBreakpoint: xlargeBreakpoint(theme),
    largeBreakpoint: largeBreakpoint(theme),
    mediumBreakpoint: mediumBreakpoint(theme),
    smallBreakpoint: smallBreakpoint(theme),
    xSmallBreakpoint: xSmallBreakpoint(theme),
    isXlargeScreen: width >= xlargeBreakpoint(theme),
    isLargeScreen: width >= largeBreakpoint(theme) && width < xlargeBreakpoint(theme),
    isMediumScreen: width >= mediumBreakpoint(theme) && width < largeBreakpoint(theme),
    isSmallScreen: width >= smallBreakpoint(theme) && width < mediumBreakpoint(theme),
    isSmallestScreen: width >= xSmallBreakpoint(theme) && width < smallBreakpoint(theme),
    isGreaterThanLargeScreen: width >= largeBreakpoint(theme),
    isGreaterThanMediumScreen: width >= mediumBreakpoint(theme),
    isGreaterThanSmallScreen: width >= smallBreakpoint(theme),
  },
});

const useWindowDimensions = () => {
  const hasWindow = typeof window !== "undefined";
  const theme = useTheme();

  const getWindowDimensions = () => {
    const width = hasWindow ? window.innerWidth : null;
    const height = hasWindow ? window.innerHeight : null;
    return getWindowDimensionInfo(width, height, theme);
  };

  const [windowDimensions, setWindowDimensions] = useState(getWindowDimensions());

  useEffect(() => {
    if (hasWindow) {
      const handleResize = () => {
        setWindowDimensions(getWindowDimensions());
      };

      window.addEventListener("resize", handleResize);
      return () => window.removeEventListener("resize", handleResize);
    }
  });

  return windowDimensions;
};

export default useWindowDimensions;
