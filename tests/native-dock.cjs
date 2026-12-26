// Run in the page. The second subpath clips the native moving lens. Its top
// horizontal line has the same midpoint as the whole capsule.
module.exports = function nativeDockAt(index) {
  const dock = document.querySelector('.jy-dock[data-uiui-bar]');
  const frame = dock?.querySelector('.jy-uiui-bar');
  if (!frame || getComputedStyle(frame).pointerEvents !== 'none' ||
      getComputedStyle(frame).position !== 'absolute' || frame.style.opacity !== '1') return false;
  const lens = frame.style.clipPath.split('M')[2];
  const ends = lens?.match(/^\s*([\d.-]+)[ ,]+[\d.-]+\s*[HL]\s*([\d.-]+)/);
  if (!ends) return false;
  const center = frame.getBoundingClientRect().left + (+ends[1] + +ends[2]) / 2;
  const target = dock.querySelectorAll('button')[index].getBoundingClientRect();
  return Math.abs(center - target.left - target.width / 2) < 10;
};
