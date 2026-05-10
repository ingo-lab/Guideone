/**
 * Minimal react-native-svg mock for Jest.
 *
 * lucide-react-native renders SVG paths via react-native-svg primitives.
 * In the Jest/Node environment there are no native SVG modules, so we replace
 * every SVG component with a no-op React.View so that icon renders don't throw.
 */

const React = require('react');
const { View } = require('react-native');

const noopComponent = (name) => {
  const Component = ({ children, ...props }) =>
    React.createElement(View, { testID: `svg-${name}`, ...props }, children);
  Component.displayName = name;
  return Component;
};

module.exports = {
  __esModule: true,
  default: noopComponent('Svg'),
  Svg: noopComponent('Svg'),
  Circle: noopComponent('Circle'),
  Ellipse: noopComponent('Ellipse'),
  G: noopComponent('G'),
  Text: noopComponent('Text'),
  TSpan: noopComponent('TSpan'),
  TextPath: noopComponent('TextPath'),
  Path: noopComponent('Path'),
  Polygon: noopComponent('Polygon'),
  Polyline: noopComponent('Polyline'),
  Line: noopComponent('Line'),
  Rect: noopComponent('Rect'),
  Use: noopComponent('Use'),
  Image: noopComponent('Image'),
  Symbol: noopComponent('Symbol'),
  Defs: noopComponent('Defs'),
  LinearGradient: noopComponent('LinearGradient'),
  RadialGradient: noopComponent('RadialGradient'),
  Stop: noopComponent('Stop'),
  ClipPath: noopComponent('ClipPath'),
  Pattern: noopComponent('Pattern'),
  Mask: noopComponent('Mask'),
  ForeignObject: noopComponent('ForeignObject'),
  Marker: noopComponent('Marker'),
};
