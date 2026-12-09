# dependency-cycle-report

Find cyclic dependency groups and a deterministic dependency-first build order.

Validate a small workspace dependency map before scheduling builds.

## Run

Requires Node.js 22 or newer. No dependencies, installation, account, or network access required.

```sh
node cli.mjs example.json
# Or pipe a JSON request to stdin:
node cli.mjs < example.json
node --test
```

## Input

graph maps each project name to an array of dependency names. All dependency names must exist.

```json
{
  "graph": {
    "app": [
      "lib"
    ],
    "lib": [],
    "test": [
      "app"
    ]
  }
}
```

## Output

```json
{
  "cycles": [],
  "order": [
    "lib",
    "app",
    "test"
  ]
}
```

Strongly connected cyclic components and a build order, which is null when any cycle exists.

## Library

```js
import { run } from './index.mjs';
const result = await run({"graph":{"app":["lib"],"lib":[],"test":["app"]}});
```

The CLI accepts a UTF-8 JSON file path as its only argument, or reads JSON from standard input. It writes JSON to stdout. Invalid input produces an error on stderr and exit code 1. It does not modify input files.

## Scope and limits

In-memory recursive Tarjan traversal; intended for small and medium workspace graphs. Self-dependencies are cycles. Duplicate edges are ignored.

Version 0.1.0 is an initial implementation. Review results before using them in a production workflow.

## Development

Run `node --test` after changes. Tests cover examples, edge cases, invalid input, and the CLI protocol. Contributions should include a reproducible example and a regression test.

## License

MIT. See [LICENSE](LICENSE).
