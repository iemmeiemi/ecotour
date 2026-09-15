import type { ScanDto, ScanResult } from '../../services/api/dto';

export function extractQrToken(raw: string): string | null {
  let value = raw.trim();
  if (/^https?:\/\//i.test(value)) {
    try { const url = new URL(value); if (url.pathname !== '/scan') return null; value = url.searchParams.get('t') ?? ''; } catch { return null; }
  }
  // QrService.newPublicToken() emits UUIDs with hyphens removed. Never follow QR URLs.
  return /^[a-f0-9]{32}$/.test(value) ? value : null;
}
const labels: Record<ScanResult, string> = {
  SUCCESS: 'Mã QR hợp lệ', INVALID: 'Mã QR không hợp lệ', EXPIRED: 'Mã QR đã hết hạn',
  SCAN_LIMIT_REACHED: 'Mã đã hết lượt quét', INACTIVE: 'Mã QR đã bị tắt',
  MISSION_MISMATCH: 'Mã không khớp Mission', PENDING_ADDITIONAL_VERIFICATION: 'Cần xác minh bổ sung',
};
const englishLabels: Record<ScanResult, string> = {
  SUCCESS: 'QR code accepted', INVALID: 'Invalid QR code', EXPIRED: 'QR code expired',
  SCAN_LIMIT_REACHED: 'Scan limit reached', INACTIVE: 'QR code revoked',
  MISSION_MISMATCH: 'Code does not match this Mission', PENDING_ADDITIONAL_VERIFICATION: 'Confirmed booking required',
};
export function scanSummary(dto: ScanDto, language: 'en' | 'vi' = 'en') {
  if (language === 'en') return {
    title: englishLabels[dto.result],
    verification: dto.verificationRecorded ? 'Verification has been recorded.' : 'No verification has been recorded.',
    completion: dto.completionChanged ? `Participation status: ${dto.participationStatus ?? 'unavailable'}.` : 'Scanning alone does not complete the Mission.',
  };
  return {
    title: labels[dto.result],
    verification: dto.verificationRecorded ? 'Backend đã ghi nhận bằng chứng xác minh.' : 'Chưa ghi nhận bằng chứng xác minh.',
    completion: dto.completionChanged
      ? `Backend đã thay đổi trạng thái tham gia: ${dto.participationStatus ?? 'chưa cung cấp trạng thái'}.`
      : 'Lượt quét này không làm thay đổi trạng thái hoàn thành Mission.',
  };
}
