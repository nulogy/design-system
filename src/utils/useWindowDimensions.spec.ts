import { describe, expect, it } from "vitest";
import { desktop as theme } from "../theme";
import { getWindowDimensionInfo } from "./useWindowDimensions";

describe("getWindowDimensionInfo", () => {
  it("returns the correct dimension info when within medium breakpoint", () => {
    const width = 1300;
    const height = 900;
    const actual = getWindowDimensionInfo(width, height, theme);
    const expected = {
      width,
      height,
      widthBreakpoints: {
        xlargeBreakpoint: 1920,
        largeBreakpoint: 1360,
        mediumBreakpoint: 1024,
        smallBreakpoint: 768,
        xSmallBreakpoint: 0,
        isXlargeScreen: false,
        isLargeScreen: false,
        isMediumScreen: true,
        isSmallScreen: false,
        isSmallestScreen: false,
        isGreaterThanLargeScreen: false,
        isGreaterThanMediumScreen: true,
        isGreaterThanSmallScreen: true,
      },
    };
    expect(actual).toEqual(expected);
  });
  it("returns the correct dimension info when within large breakpoint", () => {
    const width = 1575;
    const height = 900;
    const actual = getWindowDimensionInfo(width, height, theme);
    const expected = {
      width,
      height,
      widthBreakpoints: {
        xlargeBreakpoint: 1920,
        largeBreakpoint: 1360,
        mediumBreakpoint: 1024,
        smallBreakpoint: 768,
        xSmallBreakpoint: 0,
        isXlargeScreen: false,
        isLargeScreen: true,
        isMediumScreen: false,
        isSmallScreen: false,
        isSmallestScreen: false,
        isGreaterThanLargeScreen: true,
        isGreaterThanMediumScreen: true,
        isGreaterThanSmallScreen: true,
      },
    };
    expect(actual).toEqual(expected);
  });
  it("returns the correct dimension info when within xlarge breakpoint", () => {
    const width = 2575;
    const height = 1900;
    const actual = getWindowDimensionInfo(width, height, theme);
    const expected = {
      width,
      height,
      widthBreakpoints: {
        xlargeBreakpoint: 1920,
        largeBreakpoint: 1360,
        mediumBreakpoint: 1024,
        smallBreakpoint: 768,
        xSmallBreakpoint: 0,
        isXlargeScreen: true,
        isLargeScreen: false,
        isMediumScreen: false,
        isSmallScreen: false,
        isSmallestScreen: false,
        isGreaterThanLargeScreen: true,
        isGreaterThanMediumScreen: true,
        isGreaterThanSmallScreen: true,
      },
    };
    expect(actual).toEqual(expected);
  });
  it("returns the correct dimension info when within small breakpoint", () => {
    const width = 900;
    const height = 800;
    const actual = getWindowDimensionInfo(width, height, theme);
    const expected = {
      width,
      height,
      widthBreakpoints: {
        xlargeBreakpoint: 1920,
        largeBreakpoint: 1360,
        mediumBreakpoint: 1024,
        smallBreakpoint: 768,
        xSmallBreakpoint: 0,
        isXlargeScreen: false,
        isLargeScreen: false,
        isMediumScreen: false,
        isSmallScreen: true,
        isSmallestScreen: false,
        isGreaterThanLargeScreen: false,
        isGreaterThanMediumScreen: false,
        isGreaterThanSmallScreen: true,
      },
    };
    expect(actual).toEqual(expected);
  });
  it("returns the correct dimension info when on breakpoint", () => {
    const width = 768;
    const height = 800;
    const actual = getWindowDimensionInfo(width, height, theme);
    const expected = {
      width,
      height,
      widthBreakpoints: {
        xlargeBreakpoint: 1920,
        largeBreakpoint: 1360,
        mediumBreakpoint: 1024,
        smallBreakpoint: 768,
        xSmallBreakpoint: 0,
        isXlargeScreen: false,
        isLargeScreen: false,
        isMediumScreen: false,
        isSmallScreen: true,
        isSmallestScreen: false,
        isGreaterThanLargeScreen: false,
        isGreaterThanMediumScreen: false,
        isGreaterThanSmallScreen: true,
      },
    };
    expect(actual).toEqual(expected);
  });
  it("returns the correct dimension info when within xsmall breakpoint", () => {
    const width = 600;
    const height = 800;
    const actual = getWindowDimensionInfo(width, height, theme);
    const expected = {
      width,
      height,
      widthBreakpoints: {
        xlargeBreakpoint: 1920,
        largeBreakpoint: 1360,
        mediumBreakpoint: 1024,
        smallBreakpoint: 768,
        xSmallBreakpoint: 0,
        isXlargeScreen: false,
        isLargeScreen: false,
        isMediumScreen: false,
        isSmallScreen: false,
        isSmallestScreen: true,
        isGreaterThanLargeScreen: false,
        isGreaterThanMediumScreen: false,
        isGreaterThanSmallScreen: false,
      },
    };
    expect(actual).toEqual(expected);
  });
});
