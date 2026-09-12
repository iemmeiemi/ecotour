package com.ecotour.domains.qr;

public enum QrScanResult {
    SUCCESS,
    INVALID,
    EXPIRED,
    SCAN_LIMIT_REACHED,
    INACTIVE,
    MISSION_MISMATCH,
    PENDING_ADDITIONAL_VERIFICATION
}
