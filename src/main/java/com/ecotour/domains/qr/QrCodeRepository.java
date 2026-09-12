package com.ecotour.domains.qr;

import jakarta.persistence.LockModeType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface QrCodeRepository extends JpaRepository<QrCode, UUID> {

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("select q from QrCode q where q.publicToken = :token")
    Optional<QrCode> lockByPublicToken(@Param("token") String token);

    List<QrCode> findByCreatedBy_IdOrderByCreatedAtDesc(UUID createdById);

    List<QrCode> findAllByOrderByCreatedAtDesc();
}
