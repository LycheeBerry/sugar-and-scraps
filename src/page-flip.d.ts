declare module 'page-flip' {
  export interface PageRect {
    left: number
    top: number
    width: number
    height: number
    pageWidth: number
  }
  export class PageFlip {
    constructor(el: HTMLElement, settings: Record<string, unknown>)
    loadFromHTML(items: HTMLElement[]): void
    on(event: string, cb: (e: { data: unknown; object: PageFlip }) => void): PageFlip
    flipNext(corner?: 'top' | 'bottom'): void
    flipPrev(corner?: 'top' | 'bottom'): void
    flip(page: number, corner?: 'top' | 'bottom'): void
    turnToPage(page: number): void
    getBoundsRect(): PageRect
    getOrientation(): 'portrait' | 'landscape'
    getCurrentPageIndex(): number
    getPageCount(): number
    update(): void
    destroy(): void
  }
}
