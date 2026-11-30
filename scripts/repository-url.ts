/** Convert a Git remote or explicit HTTPS URL into a browser-safe repository link. */
export function repositoryUrl(value: string): string {
  const remote = value.trim().replace(/^git@([^:]+):/, "https://$1/").replace(/^ssh:\/\/git@/, "https://");
  try {
    const url = new URL(remote);
    if (url.protocol !== "https:" || url.username || url.password) return "";
    url.pathname = url.pathname.replace(/\/$/, "").replace(/\.git$/, "");
    url.search = "";
    url.hash = "";
    return url.href;
  } catch {
    return "";
  }
}
