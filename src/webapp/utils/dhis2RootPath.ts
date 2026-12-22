const installedAppPath = /\/api\/apps\/[^/]+\//;

/**
 * Relative path from the page that hosts the form to the DHIS2 root. DHIS2 serves core apps from
 * `/dhis-web-<name>/`, but serves installed apps two levels deeper, from `/api/apps/<name>/`.
 */
export function getDhis2RootPath(pathname: string): string {
    return installedAppPath.test(pathname) ? "../../.." : "..";
}
