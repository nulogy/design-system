import {
  autoUpdate,
  FloatingPortal,
  flip,
  type OpenChangeReason,
  offset,
  useDismiss,
  useFloating,
  useInteractions,
} from "@floating-ui/react";
import type React from "react";
import { useMemo } from "react";
import { styled } from "styled-components";
import { resolveFontFamily } from "../styles";

type DatePickerPopoverProps = {
  /** id for the popup, referenced by the input's `aria-controls`. */
  id: string;
  /** Accessible name for the popup. */
  label: string;
  open: boolean;
  onOpenChange: (open: boolean, reason?: OpenChangeReason) => void;
  /** The input the calendar is anchored to; focus returns to it on Escape. */
  referenceElement: HTMLElement | null;
  disableFlipping?: boolean;
  /** NDS locale key, used to pick the matching font (as GlobalStyles does). */
  locale?: string;
  children: React.ReactNode;
};

/**
 * Floating container for the calendar, built on @floating-ui/react (see src/Popper/Popper.tsx).
 * Rendered through a portal so it escapes `overflow: hidden` parents such as Modal.
 */
export function DatePickerPopover({
  id,
  label,
  open,
  onOpenChange,
  referenceElement,
  disableFlipping,
  locale,
  children,
}: DatePickerPopoverProps) {
  const middleware = useMemo(
    () => (disableFlipping ? [offset(10)] : [offset(10), flip({ padding: 15 })]),
    [disableFlipping],
  );

  const { refs, floatingStyles, context } = useFloating({
    open,
    onOpenChange: (nextOpen, _event, reason) => {
      onOpenChange(nextOpen, reason);
      if (!nextOpen && reason === "escape-key") referenceElement?.focus();
    },
    placement: "bottom-start",
    middleware,
    elements: { reference: referenceElement },
    whileElementsMounted: autoUpdate,
  });

  const dismiss = useDismiss(context, { escapeKey: true, outsidePress: true });
  const { getFloatingProps } = useInteractions([dismiss]);

  if (!open) return null;

  return (
    <FloatingPortal>
      <PopoverContainer
        ref={refs.setFloating}
        style={floatingStyles}
        locale={locale}
        data-testid="date-picker-calendar"
        id={id}
        // Non-modal: focus stays in the input, which owns the keyboard.
        role="dialog"
        aria-label={label}
        {...getFloatingProps({
          // Keep focus on the input: it owns the keyboard, and blurring it would revert typed text.
          onMouseDown: (event: React.MouseEvent) => event.preventDefault(),
        })}
      >
        {children}
      </PopoverContainer>
    </FloatingPortal>
  );
}

// The calendar is portaled to document.body, outside NDSProvider's GlobalStyles wrapper, so it
// re-declares what GlobalStyles provides (see the 3a portal notes).
const PopoverContainer = styled.div<{ locale?: string }>(({ theme, locale }) => {
  const fontFamily = resolveFontFamily(theme, locale);
  return {
    zIndex: theme.zIndices.aboveOverlay,
    // A Radix modal sets `pointer-events: none` outside its dialog; the portaled calendar
    // must stay interactive.
    pointerEvents: "auto",
    fontFamily,
    fontSize: theme.fontSizes.base,
    lineHeight: theme.lineHeights.base,
    color: theme.colors.black,
    WebkitFontSmoothing: "antialiased",
    MozOsxFontSmoothing: "grayscale",
    "button, input, textarea": {
      fontFamily,
    },
  };
});
