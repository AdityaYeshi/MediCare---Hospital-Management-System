package com.hospital.management.repository;

import com.hospital.management.entity.MedicalRecord;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface MedicalRecordRepository extends JpaRepository<MedicalRecord, Long> {
    Optional<MedicalRecord> findByRecordNumber(String recordNumber);

    List<MedicalRecord> findByPatientIdOrderByVisitDateDesc(Long patientId);

    List<MedicalRecord> findByDoctorIdOrderByVisitDateDesc(Long doctorId);

    @Query("SELECT m FROM MedicalRecord m WHERE " +
           "(:patientId IS NULL OR m.patient.id = :patientId) AND " +
           "(:doctorId IS NULL OR m.doctor.id = :doctorId) AND " +
           "(:query IS NULL OR :query = '' OR LOWER(m.patient.name) LIKE LOWER(CONCAT('%', :query, '%')) OR LOWER(m.diagnosis) LIKE LOWER(CONCAT('%', :query, '%'))) " +
           "ORDER BY m.visitDate DESC")
    List<MedicalRecord> searchMedicalRecords(
            @Param("patientId") Long patientId,
            @Param("doctorId") Long doctorId,
            @Param("query") String query);
}
