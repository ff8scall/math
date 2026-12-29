// The place of a mouse or finger in the units of the picture
export const toSvgPoint = (svg, { clientX, clientY }) => {
    const point = new DOMPoint(clientX, clientY).matrixTransform(svg.getScreenCTM().inverse());
    return { x: point.x, y: point.y };
};
