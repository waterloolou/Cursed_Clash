# Dec 31: the Godot version

**New folder `godot/`.** The 3D game now runs in Godot 4.8. Nothing in the web game or the Electron build changed except two names added to the list `r3d_stage.js` shares (`signs`, `pack`).

- Same fighters, moves, maps, modes, items, feats and online play: the rule files are shared, not copied.
- New drawing: real sun shadows on everything, reflections, contact shadows, glow, Godot's film colour. Falls back to OpenGL on older cards (no reflections, flatter shade).
- New menus and fight display made of Godot controls. Opens full screen, F11 for a window, Quit game on the menu.
- Rules and hand-over take about 1.3 ms a frame (measured on a 2-core machine, city map).

**To undo:** delete `godot/` and take `signs, pack:load, ` out of the `kit` line in `r3d_stage.js`.

**Not done:** the rules are still JavaScript. They can move to C# one file at a time later. Never run yet on a real graphics card.
