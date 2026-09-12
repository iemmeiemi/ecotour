package com.ecotour.domains.impact;

import com.ecotour.domains.participation.MissionParticipation;
import com.ecotour.domains.participation.MissionParticipationRepository;
import com.ecotour.shared.api.ResourceNotFoundException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.UUID;

@Service
public class ImpactService {

    private final ImpactRepository impacts;
    private final MissionParticipationRepository participations;

    public ImpactService(ImpactRepository impacts, MissionParticipationRepository participations) {
        this.impacts = impacts;
        this.participations = participations;
    }

    @Transactional(readOnly = true)
    public List<Impact> list(UUID participationId) {
        if (participationId != null) {
            if (!participations.existsById(participationId)) {
                throw new ResourceNotFoundException("Participation");
            }
            return impacts.findByParticipationId(participationId);
        }
        return impacts.findAll();
    }

    @Transactional(readOnly = true)
    public Impact get(UUID id) {
        return impacts.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Impact"));
    }

    @Transactional
    public Impact create(ImpactApi.WriteRequest request) {
        MissionParticipation participation = participations.findById(request.participationId())
                .orElseThrow(() -> new ResourceNotFoundException("Participation"));
        return impacts.save(new Impact(
                participation,
                request.impactType().trim(),
                request.value(),
                request.unit(),
                request.evidenceRef(),
                request.metadata()
        ));
    }

    @Transactional
    public Impact update(UUID id, ImpactApi.WriteRequest request) {
        Impact impact = get(id);
        MissionParticipation participation = participations.findById(request.participationId())
                .orElseThrow(() -> new ResourceNotFoundException("Participation"));
        impact.update(
                participation,
                request.impactType().trim(),
                request.value(),
                request.unit(),
                request.evidenceRef(),
                request.metadata()
        );
        return impact;
    }

    @Transactional
    public void delete(UUID id) {
        Impact impact = get(id);
        impacts.delete(impact);
    }
}
