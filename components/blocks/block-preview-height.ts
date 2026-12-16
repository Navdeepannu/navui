export const BLOCK_PREVIEW_HEIGHT_MESSAGE = "navui-block-preview-height";
export const BLOCK_PREVIEW_PREPARED_MESSAGE = "navui-block-preview-prepared";
export const BLOCK_PREVIEW_ACTIVATE_MESSAGE = "navui-block-preview-activate";
export const BLOCK_PREVIEW_CHROME_PX = 12;
export const BLOCK_PREVIEW_MIN_HEIGHT_PX = 680;

export type BlockPreviewHeightPayload = {
  type: typeof BLOCK_PREVIEW_HEIGHT_MESSAGE;
  blockId: string;
  height: number;
  width?: number;
  instance?: string;
  failed?: boolean;
  initial?: boolean;
};

export function clampBlockPreviewHeight(
  contentHeight: number,
  minimumHeight = BLOCK_PREVIEW_MIN_HEIGHT_PX,
  chrome = BLOCK_PREVIEW_CHROME_PX,
) {
  return Math.max(Math.ceil(contentHeight) + chrome, minimumHeight);
}

export function isBlockPreviewHeightPayload(
  data: unknown,
): data is BlockPreviewHeightPayload {
  if (!data || typeof data !== "object") return false;

  const payload = data as Partial<BlockPreviewHeightPayload>;

  return (
    payload.type === BLOCK_PREVIEW_HEIGHT_MESSAGE &&
    typeof payload.blockId === "string" &&
    typeof payload.height === "number" &&
    Number.isFinite(payload.height) &&
    payload.height > 0 &&
    (payload.width === undefined ||
      (Number.isSafeInteger(payload.width) && payload.width > 0)) &&
    (payload.instance === undefined || typeof payload.instance === "string") &&
    (payload.failed === undefined || typeof payload.failed === "boolean") &&
    (payload.initial === undefined || typeof payload.initial === "boolean")
  );
}

export type BlockPreviewEstimate = {
  mobile: number;
  tablet: number;
  desktop: number;
};

export const BLOCK_PREVIEW_MEASUREMENT_TIMEOUT = 20_000;

const measuredHeights = new Map<string, number>();
const maxCachedHeights = 96;

export function getCachedBlockPreviewHeight(identity: string, width: number) {
  return measuredHeights.get(`${identity}:${width}`);
}

export function cacheBlockPreviewHeight(
  identity: string,
  width: number,
  height: number,
) {
  const key = `${identity}:${width}`;
  if (measuredHeights.get(key) === height) return;
  measuredHeights.delete(key);
  measuredHeights.set(key, height);
  if (measuredHeights.size > maxCachedHeights) {
    const oldest = measuredHeights.keys().next();
    if (!oldest.done) measuredHeights.delete(oldest.value);
  }
}

export function getBlockPreviewEstimateAtWidth(
  estimate: BlockPreviewEstimate,
  width: number,
) {
  return width < 640
    ? estimate.mobile
    : width < 1024
      ? estimate.tablet
      : estimate.desktop;
}

export function readBlockPreviewMeasurement(
  content: HTMLElement,
  width: number,
) {
  const header = content.closest('[data-block-category="header"]')
    ? content.querySelector("header")
    : null;
  return {
    height: Math.ceil(
      Math.max(content.offsetHeight, header?.scrollHeight ?? 0),
    ),
    width: Math.round(width),
    failed: content.querySelector("[data-block-preview-error]") !== null,
  };
}
