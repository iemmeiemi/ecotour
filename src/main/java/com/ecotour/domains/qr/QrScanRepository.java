package com.ecotour.domains.qr;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;
import java.util.UUID;

public interface QrScanRepository extends JpaRepository<QrScan, UUID> {

    Optional<QrScan> findByQrCode_IdAndIdempotencyKey(UUID qrCodeId, String idempotencyKey);
}
