# Jan 1: a better look for the Godot version

Only `godot/` changed. The rule files are untouched, so moves, speeds, hits and online play are the same.

- **Props** (`shaders/std.gdshader`): grime, chipped paint, settled dust, uneven shine.
- **Containers** (`shaders/tint.gdshader`): painted, rusting steel instead of the plate pattern.
- **Trees** (`shaders/leaf.gdshader`): each card is now seven leaves; light shines through, wind moves them.
- **Lawns** (`shaders/grass.gdshader`, `World.Lawn`, `mow` in `js/view.js`): real blades around the camera.
- **Ground** (`shaders/surf.gdshader`): damp patches and puddles, more at night, none indoors.
- **Air**: mist round lamps at night, thin haze by day. Flashes from moves are softer.
- **Dust** (`shaders/puff.gdshader`): thins out when a cloud would fill the view.
- **Colour**: darker exposure, more contrast, cooler shade and warmer light; plain white no longer glows.
- **Speed guard** (`World.Lower`): under 45 frames a second it lowers the 3D resolution in steps, down to half.

Graphics: Medium and High have mist and grass; only High has reflections; Low has neither.

**To undo:** revert this commit. To drop one thing: set `wear`, `wet` or the fog density to 0 in `cs/World.cs`, or hide `grass`.
