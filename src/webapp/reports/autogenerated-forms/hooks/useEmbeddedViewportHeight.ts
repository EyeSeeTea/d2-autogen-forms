import { useEffect } from "react";
import { getEmbeddedViewportHeight, viewportHeightCssVar } from "../../../utils/embeddedViewport";
import { getTopAccessibleWindow } from "../../../utils/topAccessibleWindow";

/**
 * Exposes the visible height of the embedding page as a CSS variable, so the fixed-header tables
 * scroll inside their own box (as in the DHIS2 v40 data entry) and not with the whole page.
 */
export function useEmbeddedViewportHeight(): void {
    useEffect(() => {
        const root = document.documentElement;
        const topWindow = getTopAccessibleWindow();

        const update = () => {
            const height = getEmbeddedViewportHeight(window);
            if (height) {
                root.style.setProperty(viewportHeightCssVar, `${height}px`);
            } else {
                root.style.removeProperty(viewportHeightCssVar);
            }
        };

        update();
        topWindow.addEventListener("resize", update);

        return () => {
            topWindow.removeEventListener("resize", update);
            root.style.removeProperty(viewportHeightCssVar);
        };
    }, []);
}
