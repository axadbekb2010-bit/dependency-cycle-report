import { test } from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { run } from "./index.mjs";
test("behavior 1", async () =>
  assert.deepEqual(
    await run({ graph: { app: ["lib"], lib: [], test: ["app"] } }),
    { cycles: [], order: ["lib", "app", "test"] },
  ));
test("behavior 2", async () =>
  assert.deepEqual(await run({ graph: { a: ["b"], b: ["a"], c: ["c"] } }), {
    cycles: [["a", "b"], ["c"]],
    order: null,
  }));
test("behavior 3", async () =>
  assert.deepEqual(await run({ graph: {} }), { cycles: [], order: [] }));
test("invalid input 1", async () =>
  assert.rejects(async () => run({ graph: { a: ["missing"] } })));
test("CLI uses stdin and returns JSON", () => {
  const r = spawnSync(process.execPath, ["cli.mjs"], {
    input: '{"graph":{"app":["lib"],"lib":[],"test":["app"]}}',
    encoding: "utf8",
  });
  assert.equal(r.status, 0, r.stderr);
  assert.deepEqual(JSON.parse(r.stdout), {
    cycles: [],
    order: ["lib", "app", "test"],
  });
});
test("CLI rejects malformed JSON", () => {
  const r = spawnSync(process.execPath, ["cli.mjs"], {
    input: "{",
    encoding: "utf8",
  });
  assert.equal(r.status, 1);
  assert.ok(r.stderr.length > 0);
});

test("library preserves the caller input", async () => {
  const input = JSON.parse('{"graph":{"app":["lib"],"lib":[],"test":["app"]}}');
  const copy = structuredClone(input);
  await run(input);
  assert.deepEqual(input, copy);
});
test("CLI accepts a JSON file path", () => {
  const r = spawnSync(process.execPath, ["cli.mjs", "example.json"], {
    encoding: "utf8",
  });
  assert.equal(r.status, 0, r.stderr);
  assert.doesNotThrow(() => JSON.parse(r.stdout));
});
test("CLI reports unreadable input files", () => {
  const r = spawnSync(
    process.execPath,
    ["cli.mjs", "__missing_input_file__.json"],
    { encoding: "utf8" },
  );
  assert.equal(r.status, 1);
  assert.equal(r.stdout, "");
  assert.ok(r.stderr.length > 0);
});

test("every dependency precedes its dependent in an acyclic build", () => {
  const graph = { app: ["a", "b"], a: ["core"], b: ["core"], core: [] };
  const r = run({ graph });
  assert.deepEqual(r.cycles, []);
  for (const [n, deps] of Object.entries(graph))
    for (const dep of deps)
      assert.ok(r.order.indexOf(dep) < r.order.indexOf(n));
});
