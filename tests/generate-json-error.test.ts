import assert from "node:assert/strict";
import test from "node:test";
import { formatBlueprintJsonParseError } from "../src/commands/generate";

test("formatBlueprintJsonParseError reports the blueprint path, location, and hint", () => {
  const error = new SyntaxError("Unexpected token } in JSON at position 8");

  const message = formatBlueprintJsonParseError(
    "blueprints/app.json",
    "first\nsecond\nthird",
    error,
  );

  assert.match(
    message,
    /Invalid JSON in blueprint file: blueprints\/app\.json at line 2, column 3/,
  );
  assert.match(
    message,
    /JSON parser error: Unexpected token } in JSON at position 8/,
  );
  assert.match(message, /Validate the blueprint JSON syntax before retrying\./);
});
