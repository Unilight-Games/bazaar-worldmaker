// v0.48.0, shared: a point on the map near (fx, fy) of the map's box that a click reaches the map at. Since the floating panels
// (v0.27) the options panel lies over the left of the map and grows with the city form, so a fixed point a test clicked at can
// land on the panel. The search walks out from the asked point, rightward and downward first, and takes the first point where
// the topmost thing is a canvas of the map.
module.exports = async function spot(page, fx, fy) {
  return page.evaluate(([fx, fy]) => {
    const r = document.getElementById('map').getBoundingClientRect(), box = document.getElementById('mapbox');
    const free = (x, y) => { if (x < r.left + 4 || x > r.right - 4 || y < r.top + 4 || y > r.bottom - 4) return false; const e = document.elementFromPoint(x, y); return !!e && e.tagName === 'CANVAS' && box.contains(e); };
    const x0 = r.left + r.width * fx, y0 = r.top + r.height * fy;
    for (let ring = 0; ring <= 16; ring++) for (const [dx, dy] of ring ? [[1, 0], [0, 1], [1, 1], [-1, 0], [0, -1], [1, -1], [-1, 1], [-1, -1]] : [[0, 0]]) {
      const x = x0 + dx * ring * 0.035 * r.width, y = y0 + dy * ring * 0.035 * r.height; if (free(x, y)) return { x, y };
    }
    return { x: x0, y: y0 };
  }, [fx, fy]);
};
