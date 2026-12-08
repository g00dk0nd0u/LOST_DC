// Rebuild both review sheets from the same room geometry and routing as play.
import { writeFile } from "node:fs/promises";
import { createServer } from "vite";

const server = await createServer({ server: { middlewareMode: true }, appType: "custom" });
try {
  const { mainFloorMap } = await server.ssrLoadModule("/src/main-floor-map.ts");
  const { pathfind } = await server.ssrLoadModule("/src/game/navigation.ts");
  const { rooms } = await server.ssrLoadModule("/src/data/world.ts");
  const { plantGroups, apron } = await server.ssrLoadModule("/src/data/main-building.ts");
  const sheet = mainFloorMap();
  const paths = [];
  const entry = id => rooms.find(room => room.id === id).entry;
  function draw(color, points) {
    const route = [points[0]];
    for (let i = 1; i < points.length; i++) {
      const leg = pathfind(points[i-1], points[i]);
      if (!leg.length) throw Error("Disconnected route to " + points[i]);
      route.push(...leg);
    }
    const vertices = route.map(([x,z]) => z + "," + x).join(" ");
    paths.push('<polyline points="' + vertices + '" fill="none" stroke="' + color + '" stroke-width=".65"/>');
  }
  const freight = [apron.entry, ...["receiving","unpack","staging","freight"].map(entry)];
  draw("#ffc354", freight);
  for (const [index, group] of plantGroups.entries()) {
    const z = [10.5,25,51,77][index];
    draw("#ffc354", [freight.at(-1), [59,z], [55,z]]);
    const lobby = group.vestibule.entry;
    draw("#89ffa0", [[-2,group.z+2], lobby, [31,group.z+2]]);
    for (const system of group.systems) draw("#89ffa0", [lobby, system.room.entry]);
  }
  draw("#ff8ee0", [entry("reception"),entry("noc")]);
  draw("#ff8ee0", [entry("reception"),entry("crew")]);
  const overlay = sheet.replace("</svg>", paths.join("") + "</svg>").replace('viewBox=', 'x="5" y="5" width="910" height="497" viewBox=');
  const annotated = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 920 570"><rect width="920" height="570" fill="#232c39"/>' + overlay +
    '<g font-family="sans-serif" font-size="17"><text x="18" y="530" fill="#ffc354">Freight · court to each east bay</text><text x="310" y="530" fill="#89ffa0">Service · west walk to E/U/M</text><text x="595" y="530" fill="#ff8ee0">Staff · Reception to NOC / Crew</text><text x="18" y="555" fill="white">E Electrical    U UPS    M Cooling    S Vestibule    A–D Assigned hall    ↑ West / outward exit</text></g></svg>';
  await writeFile("docs/main-building/ground-floor.svg", sheet);
  await writeFile("docs/main-building/routes.svg", annotated);
} finally {
  await server.close();
}
