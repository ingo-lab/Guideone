export type {
  CapturedImage,
  EMRField,
  EMRFieldKind,
  MaskedField,
  MaskedFieldKind,
  OCRResult,
} from './types';
export { maskPHI } from './phiMask';
export type { MaskResult } from './phiMask';
export { extractEMR } from './extractEMR';
export { useEmrCapture } from './useEmrCapture';
export type { PermissionStatus, UseEmrCaptureResult } from './useEmrCapture';
