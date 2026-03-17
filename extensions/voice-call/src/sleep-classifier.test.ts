import { describe, expect, it } from "vitest";
import { classifySleepIntent } from "./sleep-classifier.js";

describe("classifySleepIntent", () => {
  // -------------------------------------------------------------------------
  // Default word lists
  // -------------------------------------------------------------------------

  describe("with default word lists", () => {
    it('returns "none" for unrelated transcript', () => {
      expect(classifySleepIntent("what time is it")).toBe("none");
      expect(classifySleepIntent("play some music")).toBe("none");
      expect(classifySleepIntent("")).toBe("none");
    });

    it('returns "wake" for "jarvis"', () => {
      expect(classifySleepIntent("jarvis")).toBe("wake");
      expect(classifySleepIntent("Hey Jarvis, are you there?")).toBe("wake");
    });

    it('returns "wake" for "wake up"', () => {
      expect(classifySleepIntent("wake up please")).toBe("wake");
    });

    it('returns "wake" for "are you there"', () => {
      expect(classifySleepIntent("jarvis, are you there")).toBe("wake");
    });

    it('returns "sleep" for "sleep"', () => {
      expect(classifySleepIntent("go to sleep")).toBe("sleep");
      expect(classifySleepIntent("sleep mode")).toBe("sleep");
    });

    it('returns "sleep" for "shhh"', () => {
      expect(classifySleepIntent("shhh")).toBe("sleep");
    });

    it('returns "sleep" for "shut up"', () => {
      expect(classifySleepIntent("shut up")).toBe("sleep");
    });

    it('returns "sleep" for "be quiet"', () => {
      expect(classifySleepIntent("please be quiet")).toBe("sleep");
    });

    it("wake takes priority over sleep when both match", () => {
      // "jarvis sleep" — contains both a wake word and a sleep word
      expect(classifySleepIntent("jarvis sleep")).toBe("wake");
    });

    it("matching is case-insensitive", () => {
      expect(classifySleepIntent("JARVIS")).toBe("wake");
      expect(classifySleepIntent("SLEEP MODE")).toBe("sleep");
    });

    it("matching trims leading/trailing whitespace", () => {
      expect(classifySleepIntent("  jarvis  ")).toBe("wake");
      expect(classifySleepIntent("  sleep  ")).toBe("sleep");
    });
  });

  // -------------------------------------------------------------------------
  // Custom word lists
  // -------------------------------------------------------------------------

  describe("with custom word lists", () => {
    const customCfg = {
      wakeWords: ["computer", "activate"],
      sleepWords: ["standby", "power down"],
    };

    it("uses custom wake words", () => {
      expect(classifySleepIntent("computer, play music", customCfg)).toBe("wake");
      expect(classifySleepIntent("activate now", customCfg)).toBe("wake");
    });

    it("uses custom sleep words", () => {
      expect(classifySleepIntent("standby", customCfg)).toBe("sleep");
      expect(classifySleepIntent("please power down", customCfg)).toBe("sleep");
    });

    it("ignores default words when custom lists are provided", () => {
      // "jarvis" is default wake — should not match when custom list is used
      expect(classifySleepIntent("jarvis", customCfg)).toBe("none");
    });

    it("custom wake takes priority over custom sleep", () => {
      expect(classifySleepIntent("computer standby", customCfg)).toBe("wake");
    });
  });

  // -------------------------------------------------------------------------
  // Edge cases
  // -------------------------------------------------------------------------

  describe("edge cases", () => {
    it("handles empty custom lists gracefully", () => {
      expect(classifySleepIntent("anything", { wakeWords: [], sleepWords: [] })).toBe("none");
    });

    it("handles undefined config fields (falls back to defaults)", () => {
      expect(classifySleepIntent("jarvis", {})).toBe("wake");
      expect(classifySleepIntent("sleep", {})).toBe("sleep");
    });
  });
});
