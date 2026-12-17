import { getEmbeddedViewport } from "../embeddedViewport";

const containerHeight = 640;
const frameHeight = 2000;

function setClientHeight(element: Element, height: number): void {
    Object.defineProperty(element, "clientHeight", { configurable: true, value: height });
}

function embedFrame(parent: Element): Window {
    const frame = parent.ownerDocument.createElement("iframe");
    setClientHeight(frame, frameHeight);
    parent.appendChild(frame);
    const frameWindow = frame.contentWindow;
    if (!frameWindow) throw new Error("iframe has no window");
    return frameWindow;
}

function createWrapper(options: { overflowY?: string; height?: number; parent?: Element } = {}): HTMLDivElement {
    const { overflowY, height, parent = document.body } = options;
    const wrapper = parent.ownerDocument.createElement("div");
    if (overflowY) wrapper.style.overflowY = overflowY;
    if (height !== undefined) setClientHeight(wrapper, height);
    parent.appendChild(wrapper);
    return wrapper;
}

describe("getEmbeddedViewport", () => {
    afterEach(() => {
        document.body.innerHTML = "";
    });

    describe("when the window is not embedded", () => {
        it("returns undefined", () => {
            expect(getEmbeddedViewport(window)).toBe(undefined);
        });
    });

    describe("when the frame is inside a scroll container", () => {
        it.each(["auto", "scroll", "overlay"])("returns the overflow-y: %s ancestor and its height", overflowY => {
            const scrollContainer = createWrapper({ overflowY, height: containerHeight });
            const nonScrollingWrapper = createWrapper({ parent: scrollContainer });

            expect(getEmbeddedViewport(embedFrame(nonScrollingWrapper))).toEqual({
                height: containerHeight,
                scrollContainer,
            });
        });
    });

    describe("when the scrollable ancestor is not shorter than the frame", () => {
        it("ignores it and returns the inner height of the parent window", () => {
            const horizontalScroller = createWrapper({ overflowY: "auto", height: frameHeight });

            expect(getEmbeddedViewport(embedFrame(horizontalScroller))).toEqual({
                height: window.innerHeight,
                scrollContainer: undefined,
            });
        });
    });

    describe("when no ancestor scrolls", () => {
        it("returns the inner height of the parent window", () => {
            expect(getEmbeddedViewport(embedFrame(createWrapper()))).toEqual({
                height: window.innerHeight,
                scrollContainer: undefined,
            });
        });
    });

    describe("when the frame is nested in a frame inside a scroll container", () => {
        it("returns the scroll container of the outer document", () => {
            const scrollContainer = createWrapper({ overflowY: "auto", height: containerHeight });
            const outerFrameDocument = embedFrame(scrollContainer).document;

            expect(getEmbeddedViewport(embedFrame(outerFrameDocument.body))).toEqual({
                height: containerHeight,
                scrollContainer,
            });
        });
    });
});
