export const svg = (inner, vb) => '<svg viewBox="' + (vb || "0 0 120 90") + '" role="img">' + inner + "</svg>";

export const em = e => svg('<text x="60" y="62" text-anchor="middle" font-size="46">' + e + "</text>");

export const spark = (x, y, s) => '<path transform="translate(' + x + " " + y + ") scale(" + s + ')" d="M0-10 3-3 10 0 3 3 0 10-3 3-10 0-3-3Z" fill="#C99B50"/>';

export const pie = (parts, r = 36, cx = 60, cy = 45) => {
  let a = -Math.PI / 2;
  return parts.map(([p, col]) => {
    const a2 = a + p / 100 * 2 * Math.PI;
    const x1 = cx + r * Math.cos(a), y1 = cy + r * Math.sin(a);
    const x2 = cx + r * Math.cos(a2), y2 = cy + r * Math.sin(a2);
    const d = "M" + cx + " " + cy + " L" + x1.toFixed(1) + " " + y1.toFixed(1) + " A" + r + " " + r + " 0 " + (p > 50 ? 1 : 0) + " 1 " + x2.toFixed(1) + " " + y2.toFixed(1) + " Z";
    a = a2;
    return '<path d="' + d + '" fill="' + col + '" stroke="#fffdf8" stroke-width="2"/>';
  }).join("");
};
