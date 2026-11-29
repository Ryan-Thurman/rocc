import { assert, describe, it } from "@effect/vitest";
import * as Effect from "effect/Effect";
import * as Layer from "effect/Layer";
import { vi } from "vite-plus/test";

vi.mock("electron", () => ({ app: {} }));

import * as ElectronApp from "../electron/ElectronApp.ts";
import { applyLanguage, m } from "./messages.ts";

const electronApp = Layer.succeed(ElectronApp.ElectronApp, {
  preferredSystemLanguages: Effect.succeed(["de"]),
} as unknown as ElectronApp.ElectronApp["Service"]);

describe("desktop i18n catalogs", () => {
  it.effect("renders a translated catalog message as rocc, not T3 Code", () =>
    Effect.gen(function* () {
      yield* applyLanguage("de");
      // The upstream German catalog says "T3 Code konnte nicht starten".
      assert.strictEqual(m("T3 Code could not start"), "rocc konnte nicht starten");
    }).pipe(Effect.provide(electronApp)),
  );
});
