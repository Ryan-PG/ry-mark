import { describe, expect, it } from "vitest";
import { repositoryUrl } from "../scripts/repository-url";

describe("repositoryUrl", () => {
  it.each([
    ["https://github.com/example/project.git", "https://github.com/example/project"],
    ["git@github.com:example/project.git", "https://github.com/example/project"],
    ["ssh://git@gitlab.com/example/project.git", "https://gitlab.com/example/project"],
    [" https://gitlab.com/example/project/?query=1#readme ", "https://gitlab.com/example/project"],
  ])("normalizes %s", (remote, expected) => {
    expect(repositoryUrl(remote)).toBe(expected);
  });

  it.each(["", "not a URL", "javascript:alert(1)", "http://example.com/repo", "https://user:token@example.com/repo"]) (
    "hides unusable or credential-bearing URL %s", (remote) => {
      expect(repositoryUrl(remote)).toBe("");
    },
  );
});
