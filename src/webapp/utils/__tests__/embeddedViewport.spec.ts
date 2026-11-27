import { getEmbeddedViewportHeight } from "../embeddedViewport";

const containerHeight = 640;

function setClientHeight(element: HTMLElement, height: number): void {
    Object.defineProperty(element, "clientHeight", { configurable: true, value: height });
}

function embedFrame(parent: HTMLElement): Window {
    const frame = document.createElement("iframe");
    parent.appendChild(frame);
    const frameWindow = frame.contentWindow;
    if (!frameWindow) throw new Error("iframe has no window");
    return frameWindow;
}

function createWrapper(overflowY?: string): HTMLDivElement {
    const wrapper = document.createElement("div");
    if (overflowY) wrapper.style.overflowY = overflowY;
    document.body.appendChild(wrapper);
    return wrapper;
}

describe("getEmbeddedViewportHeight", () => {
    afterEach(() => {
        document.body.innerHTML = "";
    });

    describe("when the window is not embedded", () => {
        it("returns undefined", () => {
            expect(getEmbeddedViewportHeight(window)).toBe(undefined);
        });
    });

    describe("when the frame is inside a scroll container", () => {
        it.each(["auto", "scroll"])("returns the height of the overflow-y: %s ancestor", overflowY => {
            const scrollContainer = createWrapper(overflowY);
            setClientHeight(scrollContainer, containerHeight);
            const nonScrollingWrapper = document.createElement("div");
            scrollContainer.appendChild(nonScrollingWrapper);

            expect(getEmbeddedViewportHeight(embedFrame(nonScrollingWrapper))).toBe(containerHeight);
        });
    });

    describe("when no ancestor scrolls", () => {
        it("returns the inner height of the parent window", () => {
            const frameWindow = embedFrame(createWrapper());

            expect(getEmbeddedViewportHeight(frameWindow)).toBe(window.innerHeight);
        });
    });
});
