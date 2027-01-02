const PRODUCTION_HOST = "oheck-ce403.web.app";

/** Forwards to the TV page in production. See firebase.tv-address.json */
const SHORT_ADDRESS = "oldheck.web.app";

/**
 * Get the address to type on a TV, as short as possible
 *
 * @param host - Where the app is running, such as window.location.host
 */
export function getTvAddress(host: string): string {
  return host === PRODUCTION_HOST ? SHORT_ADDRESS : `${host}/tv`;
}
