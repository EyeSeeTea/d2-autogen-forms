import { Maybe } from "../../utils/ts-utils";

export const viewportHeightCssVar = "--autogen-forms-viewport-height";

const scrollableOverflows: ReadonlyArray<string> = ["auto", "scroll", "overlay"];

export type EmbeddedViewport = Readonly<{
    height: number;
    /** `undefined` when a window, not an element, limits the height. */
    scrollContainer: Maybe<Element>;
}>;

/**
 * The new DHIS2 Data Entry app sizes the form iframe to its content and scrolls an ancestor, so
 * `100vh` inside the iframe is the full form height. This finds the height the user really sees.
 */
export function getEmbeddedViewport(win: Window): Maybe<EmbeddedViewport> {
    const frame = getFrameElement(win);
    if (!frame) return undefined;

    const scrollContainer = findScrollContainer(frame, frame.clientHeight);
    return scrollContainer ? { height: scrollContainer.clientHeight, scrollContainer } : getParentViewport(frame);
}

function getParentViewport(frame: Element): Maybe<EmbeddedViewport> {
    const parentWindow = frame.ownerDocument.defaultView;
    if (!parentWindow) return undefined;

    return getEmbeddedViewport(parentWindow) ?? { height: parentWindow.innerHeight, scrollContainer: undefined };
}

function getFrameElement(win: Window): Maybe<Element> {
    try {
        return win.frameElement ?? undefined;
    } catch {
        // Cross-origin parent.
        return undefined;
    }
}

function findScrollContainer(element: Element, frameHeight: number): Maybe<Element> {
    const parent = element.parentElement;
    if (!parent) return undefined;

    return limitsFrameHeight(parent, frameHeight) ? parent : findScrollContainer(parent, frameHeight);
}

/** `overflow-x: auto` also makes `overflow-y` scrollable, but such an ancestor grows with its content. */
function limitsFrameHeight(element: Element, frameHeight: number): boolean {
    const overflowY = element.ownerDocument.defaultView?.getComputedStyle(element).overflowY ?? "";
    return scrollableOverflows.includes(overflowY) && element.clientHeight < frameHeight;
}
