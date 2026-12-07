const React = require('react');

// Shared values are plain boxes; animations resolve to their target at once.
const sharedValue = (initial) => ({ value: initial, __isSharedValue: true });

// Applies animated props at render time so tests can read them from the DOM.
const createAnimatedComponent = (Component) =>
  React.forwardRef(({ animatedProps, ...props }, ref) =>
    React.createElement(Component, { ...props, ...animatedProps, ref })
  );

const ReanimatedMock = {
  useSharedValue: sharedValue,
  isSharedValue: (value) => value != null && value.__isSharedValue === true,
  useAnimatedStyle: (updater) => ({ __mocked: true, updater }),
  useAnimatedProps: (updater) => updater(),
  useDerivedValue: (factory) => ({ value: factory() }),
  useAnimatedReaction: () => {},
  useReducedMotion: () => false,
  withTiming: (value) => value,
  withRepeat: (value) => value,
  cancelAnimation: () => {},
  runOnJS: (fn) => fn,
  Easing: {
    linear: (x) => x,
    ease: (x) => x,
    quad: (x) => x,
    cubic: (x) => x,
    inOut: (fn) => fn
  },
  Extrapolation: {},
  createAnimatedComponent
};

ReanimatedMock.default = ReanimatedMock;

module.exports = ReanimatedMock;
