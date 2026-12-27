// THE ONLY CODE FILE YOU EDIT. One entry per scene; the names must match the ids in scenes.json.
//   title, kicker : heading at the top left (keep the title under 16 characters)
//   hero          : where the messenger stands, x from 250 to 700 (leave out for no messenger)
//   draw(P)       : the things in the scene, from P in cast.js. Space: x 850-1750, y 300-900
//   play(s)       : what happens, each timed to a spoken word with s.at("word")
const SCENES = {
  cache: {
    title: "The resolver",
    kicker: "first stop",
    hero: 420,
    draw: (P) => P.owl("owl", 1350) + P.desk() + P.cabinet("records", 920) +
      P.bubble("none", 900, 420, "nothing on file", { hidden: true }),
    play(s) {
      s.pop("#owl", s.at("first"));
      s.open("#records", s.at("checks"));
      s.pop("#none", s.at("nothing"));
      s.shrug("#owl", s.at("nothing") + 0.3);
    },
  },
  root: {
    title: "Root server",
    kicker: "ask the top",
    hero: 450,
    draw: (P) => P.link("path", 1200, 640, 1200, 420) + P.guide("tree", 1200) +
      P.node("com", 1200, 300, ".com") + P.node("org", 800, 450, ".org") + P.node("net", 1650, 460, ".net"),
    play(s) {
      s.jump("#tree", s.at("root"));
      s.draw("#path", s.at("points"));
      s.light("#com", s.at("dot"));
      s.dim("#org, #net", s.at("dot"));
      s.surprise(s.at("dot") + 0.3);
    },
  },
};
