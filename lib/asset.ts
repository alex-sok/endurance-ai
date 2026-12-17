// The deployment fingerprint changes with a release. Bare URLs revalidate.
export function asset(path: string) {
  const version = process.env.NEXT_PUBLIC_ASSET_RELEASE;
  return version ? path + "?v=" + version : path;
}
