import { useEffect } from "react";
import _ from "lodash";
import { getEmbeddedViewport, viewportHeightCssVar } from "../../../utils/embeddedViewport";
import { getTopAccessibleWindow } from "../../../utils/topAccessibleWindow";
import { Maybe } from "../../../../utils/ts-utils";

/**
 * Sets the visible height of the embedding page as a CSS variable, so fixed-header tables scroll in
 * their own box. A frame resize can change which ancestor is the scroll container.
 */
export function useEmbeddedViewportHeight(): void {
    useEffect(() => {
        const root = document.documentElement;
        const resizeWindows = _.uniq([window, getTopAccessibleWindow()]);
        const containerObserver = createElementResizeObserver(() => update());

        function update() {
            const viewport = getEmbeddedViewport(window);
            containerObserver.observe(viewport?.scrollContainer);

            if (viewport) {
                root.style.setProperty(viewportHeightCssVar, `${viewport.height}px`);
            } else {
                root.style.removeProperty(viewportHeightCssVar);
            }
        }

        // Data Entry removes the iframe without unmounting React, so also clean up on pagehide.
        function teardown() {
            window.removeEventListener("pagehide", teardown);
            resizeWindows.forEach(win => win.removeEventListener("resize", update));
            containerObserver.disconnect();
            root.style.removeProperty(viewportHeightCssVar);
        }

        update();
        resizeWindows.forEach(win => win.addEventListener("resize", update));
        window.addEventListener("pagehide", teardown);

        return teardown;
    }, []);
}

type ObservedElement = Readonly<{ element: Element; observer: ResizeObserver }>;

function createElementResizeObserver(onResize: () => void) {
    let observed: Maybe<ObservedElement>;

    const disconnect = () => {
        observed?.observer.disconnect();
        observed = undefined;
    };

    const observe = (element: Maybe<Element>) => {
        if (observed?.element === element) return;
        disconnect();
        if (!element) return;

        // The element can be in a parent document.
        const ElementResizeObserver = element.ownerDocument.defaultView?.ResizeObserver;
        if (!ElementResizeObserver) return;

        const observer = new ElementResizeObserver(onResize);
        observer.observe(element);
        observed = { element, observer };
    };

    return { observe, disconnect };
}
