package com.ecotour.domains.qr;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.UUID;

public interface QrCodeMissionRepository extends JpaRepository<QrCodeMission, QrCodeMissionId> {

    List<QrCodeMission> findByQrCode_Id(UUID qrCodeId);

    @Query("select link from QrCodeMission link join fetch link.mission where link.qrCode.id = :qrCodeId")
    List<QrCodeMission> findWithMissionByQrCodeId(@Param("qrCodeId") UUID qrCodeId);
}
