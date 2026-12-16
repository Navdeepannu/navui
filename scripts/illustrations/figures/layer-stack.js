/* global HL, hairline */
const { Cam, clamp, disposer, facing, fit, mk, pointer, prism, proj, put, register, rings, solid, spring, stepS } = HL;

// Broad sheets, a small offset, and uneven rest gaps make the stack read before interaction.
function geometry() {
  const C = Cam(45, 0.5, 1.6);
  fit(C, [[-58, -42, 0], [58, 42, 0], [-58, 42, 0], [58, -42, 124]], 200, 166);
  const P = proj(C), front = facing(C);
  return [0, 14, 32, 54].map((z, i) => {
    const [ring, inner] = rings(-54 + i * 2, -38, 54 + i * 2, 38, 8, 1.4);
    return { ...prism(P, front, ring, inner, z, z + 3), y: P(i * 2, 0, z + 3)[1], factor: i * 1.6 };
  });
}

function mount({ stage, svg, read }, value) {
  const bag = disposer(), parts = geometry(), gap = spring(0);
  let reach = value, active = -1, last = NaN;
  const g = mk("g", {}, svg);
  const plates = parts.map((part, i) => {
    const plate = solid(g);
    put(plate, part);
    plate.sil.classList.toggle("hi", i === parts.length - 1);
    return plate;
  });
  const loop = register(stage, (dt) => {
    const moving = stepS(gap, dt);
    if (last !== gap.x) {
      plates.forEach((plate, i) => plate.g.setAttribute("transform", `translate(0 ${-gap.x * parts[i].factor})`));
      last = gap.x;
    }
    return moving;
  });
  bag.add(loop.unregister);
  function answer(point) {
    active = point && point[0] > 55 && point[0] < 345 && point[1] > 60 && point[1] < 285
      ? parts.reduce((best, part, i) => Math.abs(point[1] - part.y) < Math.abs(point[1] - parts[best].y) ? i : best, 0) : -1;
    gap.t = active < 0 ? 0 : clamp((point[0] - 55) / 290, 0, 1) * reach;
    plates.forEach((plate, i) => plate.sil.classList.toggle("hi", i === (active < 0 ? parts.length - 1 : active)));
    read.textContent = active < 0 ? "rest" : `layer ${String(active + 1).padStart(2, "0")}`;
    loop.wake();
  }
  bag.add(pointer(stage, { move: answer, leave: () => answer(null) }));
  bag.add(() => svg.replaceChildren());
  read.textContent = "rest";
  return { set: (v) => { reach = v; }, destroy: bag.dispose };
}

hairline({
  name: "layer-stack",
  means: "Rounded sheets separate under the pointer, revealing how a whole is built from layers.",
  rules: [1, 3, 5, 6, 7, 8, 9],
  range: [4, 10, 18],
  tour: [[110, 200], [240, 150], [290, 110], null],
  mount,
});
