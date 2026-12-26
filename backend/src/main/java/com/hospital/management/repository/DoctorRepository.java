package com.hospital.management.repository;

import com.hospital.management.entity.Doctor;
import com.hospital.management.enums.DoctorStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface DoctorRepository extends JpaRepository<Doctor, Long> {
    Optional<Doctor> findByDoctorCode(String doctorCode);

    List<Doctor> findBySpecializationIgnoreCase(String specialization);

    List<Doctor> findByStatus(DoctorStatus status);

    @Query("SELECT d FROM Doctor d WHERE " +
           "(:specialization IS NULL OR :specialization = '' OR LOWER(d.specialization) = LOWER(:specialization)) AND " +
           "(:query IS NULL OR :query = '' OR LOWER(d.name) LIKE LOWER(CONCAT('%', :query, '%')) OR LOWER(d.doctorCode) LIKE LOWER(CONCAT('%', :query, '%')) OR d.phone LIKE CONCAT('%', :query, '%'))")
    List<Doctor> searchDoctors(@Param("specialization") String specialization, @Param("query") String query);

    @Query("SELECT COUNT(d) FROM Doctor d WHERE d.status = 'ACTIVE'")
    long countActiveDoctors();
}
