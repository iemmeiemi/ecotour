package com.ecotour.domains.catalog.collections;

import com.ecotour.shared.domain.PublishStatus;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface CollectionRepository extends JpaRepository<Collection, UUID> {

    Optional<Collection> findBySlug(String slug);

    List<Collection> findByStatus(PublishStatus status);

    boolean existsBySlug(String slug);

    boolean existsBySlugAndIdNot(String slug, UUID id);
}
