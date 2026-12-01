// rocc fork: the fork's CLI changes live in binCli.ts; their tests live here so upstream's stay untouched.
import * as NodeCrypto from "@effect/platform-node/NodeCrypto";
import * as NodeServices from "@effect/platform-node/NodeServices";
import * as NetService from "@t3tools/shared/Net";
import { assert, it } from "@effect/vitest";
import * as Cause from "effect/Cause";
import * as Effect from "effect/Effect";
import * as Exit from "effect/Exit";
import * as Layer from "effect/Layer";
import { Command } from "effect/cli";

import packageJson from "../package.json" with { type: "json" };
import { makeCli, rebrandCliText } from "./binCli.ts";

it.layer(Layer.mergeAll(NodeServices.layer, NodeCrypto.layer, NetService.layer))(
  "rocc CLI",
  (it) => {
    it.effect.each([["up"], ["update"], ["service", "install"], ["service", "update"]])(
      "refuses %s, which would run the upstream t3 release",
      (args) =>
        Effect.gen(function* () {
          const exit = yield* Command.runWith(makeCli({ cloudEnabled: false }), {
            version: packageJson.version,
          })([...args, "--base-dir", "/nonexistent/rocc-test-home"]).pipe(Effect.exit);
          assert.isTrue(Exit.isFailure(exit));
          if (Exit.isFailure(exit)) {
            const error = Cause.squash(exit.cause);
            assert.include(
              String((error as Error).message),
              `\`rocc ${args.join(" ")}\` is disabled`,
            );
          }
        }),
    );
  },
);

it("names the rocc command in CLI hints", () => {
  assert.strictEqual(
    rebrandCliText("No running T3 Code server found. Start one with `t3 serve`."),
    "No running rocc server found. Start one with `rocc serve`.",
  );
  assert.strictEqual(rebrandCliText("t3 pair --label phone"), "rocc pair --label phone");
  const untouched = "/runtime/versions/0.1.13/t3 __service-launcher, t3@0.1.13, T3CODE_HOME";
  assert.strictEqual(rebrandCliText(untouched), untouched);
});
