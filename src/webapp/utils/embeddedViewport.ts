import { Maybe } from "../../utils/ts-utils";

export const viewportHeightCssVar = "--autogen-forms-viewport-height";

const scrollableOverflows: ReadonlyArray<string> = ["auto", "scroll", "overlay"];

/**
 * Height of the area that shows this window to the user, or `undefined` when the window is not
 * embedded in a same-origin frame.
 *
 * The new DHIS2 Data Entry app sizes the form iframe to its content and scrolls an ancestor element
 * instead. Inside that iframe `100vh` is the full form height, so scroll boxes limited to `100vh`
 * never scroll and their sticky headers never stick.
 */
export function getEmbeddedViewportHeight(win: Window): Maybe<number> {
    const frame = getFrameElement(win);
    if (!frame) return undefined;

    return findScrollContainer(frame)?.clientHeight ?? getParentViewportHeight(frame);
}

function getParentViewportHeight(frame: Element): Maybe<number> {
    const parentWindow = frame.ownerDocument.defaultView;
    if (!parentWindow) return undefined;

    return getEmbeddedViewportHeight(parentWindow) ?? parentWindow.innerHeight;
}

function getFrameElement(win: Window): Maybe<Element> {
    try {
        return win.frameElement ?? undefined;
    } catch {
        // Cross-origin parent: its layout is not accessible.
        return undefined;
    }
}

function findScrollContainer(element: Element): Maybe<Element> {
    const parent = element.parentElement;
    if (!parent) return undefined;

    return isScrollContainer(parent) ? parent : findScrollContainer(parent);
}

function isScrollContainer(element: Element): boolean {
    const overflowY = element.ownerDocument.defaultView?.getComputedStyle(element).overflowY ?? "";
    return scrollableOverflows.includes(overflowY);
}
