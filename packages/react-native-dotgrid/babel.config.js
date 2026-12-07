// Used by Jest only; the published build is emitted by tsrs.
module.exports = {
  presets: [['@babel/preset-env', { targets: { node: 'current' } }], '@babel/preset-typescript'],
  overrides: [{ test: /\.tsx$/, presets: [['@babel/preset-react', { runtime: 'classic' }]] }]
};
