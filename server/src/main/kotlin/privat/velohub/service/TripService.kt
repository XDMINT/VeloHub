package privat.velohub.service

import org.springframework.stereotype.Service
import org.springframework.transaction.annotation.Transactional
import privat.velohub.dto.trip.TripCreateRequest
import privat.velohub.dto.trip.TripResponse
import privat.velohub.dto.trip.TripUpdateRequest
import privat.velohub.exception.ResourceNotFoundException
import privat.velohub.mapper.TripMapper
import privat.velohub.repository.TripRepository
import java.util.*

@Service
@Transactional
class TripService(
    private val tripRepository: TripRepository
) {

    @Transactional(readOnly = true)
    fun getAll(): List<TripResponse> =
        tripRepository.findAll().map(TripMapper::toResponse)

    @Transactional(readOnly = true)
    fun getById(id: UUID): TripResponse {
        val trip = tripRepository.findById(id)
            .orElseThrow { ResourceNotFoundException("Trip mit ID $id nicht gefunden") }
        return TripMapper.toResponse(trip)
    }

    fun create(request: TripCreateRequest): TripResponse {
        val trip = TripMapper.toEntity(request)
        val saved = tripRepository.save(trip)
        return TripMapper.toResponse(saved)
    }

    fun update(id: UUID, request: TripUpdateRequest): TripResponse {
        val trip = tripRepository.findById(id)
            .orElseThrow { ResourceNotFoundException("Trip mit ID $id nicht gefunden") }

        trip.name = request.name
        trip.description = request.description

        val saved = tripRepository.save(trip)
        return TripMapper.toResponse(saved)
    }

    fun delete(id: UUID) {
        if (!tripRepository.existsById(id)) {
            throw ResourceNotFoundException("Trip mit ID $id nicht gefunden")
        }
        tripRepository.deleteById(id)
    }
}

