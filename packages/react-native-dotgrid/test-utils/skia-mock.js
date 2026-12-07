const React = require('react');

const createComponent = (name) =>
  React.forwardRef((props, ref) =>
    React.createElement(name.toLowerCase(), { ...props, ref }, props.children)
  );

// Every picture records the circles it draws, so tests can inspect output.
const pictures = [];

const createPaint = () => ({
  color: null,
  alpha: 1,
  setAntiAlias() {},
  setColor(color) {
    this.color = color.source;
    this.alpha = color[3];
  },
  setAlphaf(alpha) {
    this.alpha = alpha;
  }
});

module.exports = {
  __pictures: pictures,
  Canvas: createComponent('canvas'),
  Picture: createComponent('div'),
  createPicture: (draw, size) => {
    const circles = [];
    const canvas = {
      drawCircle: (cx, cy, r, paint) => {
        circles.push({ cx, cy, r, color: paint.color, alpha: paint.alpha });
      }
    };

    draw(canvas);

    const picture = { size, circles };
    pictures.push(picture);
    return picture;
  },
  Skia: {
    Color: (value) => Object.assign([0, 0, 0, 1], { source: value }),
    Paint: createPaint
  }
};
