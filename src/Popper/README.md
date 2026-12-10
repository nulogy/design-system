# Popper Component

A component that wraps [@floating-ui/react](https://floating-ui.com/docs/react) while keeping the legacy react-popper-style API (`popperPlacement`, `modifiers`). Only the `preventOverflow`, `flip` and `offset` modifiers are translated; other keys are ignored with a dev-only warning. Use this component rather than floating-ui directly whenever a new component requires displaying a component on hover or click with dynamic positioning in the window.
