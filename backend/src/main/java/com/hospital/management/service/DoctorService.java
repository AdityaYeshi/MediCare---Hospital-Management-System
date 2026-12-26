package com.hospital.management.service;

import com.hospital.management.dto.DoctorDTO;
import com.hospital.management.entity.Doctor;
import com.hospital.management.enums.DoctorStatus;
import com.hospital.management.exception.ResourceNotFoundException;
import com.hospital.management.repository.DoctorRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
public class DoctorService {

    private final DoctorRepository doctorRepository;

    @Autowired
    public DoctorService(DoctorRepository doctorRepository) {
        this.doctorRepository = doctorRepository;
    }

    public List<DoctorDTO> getAllDoctors(String specialization, String query) {
        List<Doctor> doctors = doctorRepository.searchDoctors(specialization, query);
        return doctors.stream().map(this::mapToDTO).collect(Collectors.toList());
    }

    public DoctorDTO getDoctorById(Long id) {
        Doctor doctor = doctorRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Doctor not found with ID: " + id));
        return mapToDTO(doctor);
    }

    @Transactional
    public DoctorDTO createDoctor(DoctorDTO doctorDTO) {
        Doctor doctor = mapToEntity(doctorDTO);
        doctor.setDoctorCode(generateDoctorCode());
        if (doctor.getStatus() == null) {
            doctor.setStatus(DoctorStatus.ACTIVE);
        }
        Doctor savedDoctor = doctorRepository.save(doctor);
        return mapToDTO(savedDoctor);
    }

    @Transactional
    public DoctorDTO updateDoctor(Long id, DoctorDTO doctorDTO) {
        Doctor existing = doctorRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Doctor not found with ID: " + id));

        existing.setName(doctorDTO.getName());
        existing.setSpecialization(doctorDTO.getSpecialization());
        existing.setQualification(doctorDTO.getQualification());
        existing.setExperienceYears(doctorDTO.getExperienceYears());
        existing.setPhone(doctorDTO.getPhone());
        existing.setEmail(doctorDTO.getEmail());
        existing.setConsultationFee(doctorDTO.getConsultationFee());
        existing.setAvailableDays(doctorDTO.getAvailableDays());
        existing.setAvailableTimeSlots(doctorDTO.getAvailableTimeSlots());
        existing.setRoomNumber(doctorDTO.getRoomNumber());
        if (doctorDTO.getStatus() != null) {
            existing.setStatus(doctorDTO.getStatus());
        }

        Doctor updated = doctorRepository.save(existing);
        return mapToDTO(updated);
    }

    @Transactional
    public DoctorDTO updateDoctorStatus(Long id, DoctorStatus status) {
        Doctor doctor = doctorRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Doctor not found with ID: " + id));
        doctor.setStatus(status);
        Doctor updated = doctorRepository.save(doctor);
        return mapToDTO(updated);
    }

    @Transactional
    public void deleteDoctor(Long id) {
        if (!doctorRepository.existsById(id)) {
            throw new ResourceNotFoundException("Doctor not found with ID: " + id);
        }
        doctorRepository.deleteById(id);
    }

    private String generateDoctorCode() {
        long count = doctorRepository.count();
        return String.format("DOC-%04d", count + 2001);
    }

    public DoctorDTO mapToDTO(Doctor doctor) {
        DoctorDTO dto = new DoctorDTO();
        dto.setId(doctor.getId());
        dto.setDoctorCode(doctor.getDoctorCode());
        dto.setName(doctor.getName());
        dto.setSpecialization(doctor.getSpecialization());
        dto.setQualification(doctor.getQualification());
        dto.setExperienceYears(doctor.getExperienceYears());
        dto.setPhone(doctor.getPhone());
        dto.setEmail(doctor.getEmail());
        dto.setConsultationFee(doctor.getConsultationFee());
        dto.setAvailableDays(doctor.getAvailableDays());
        dto.setAvailableTimeSlots(doctor.getAvailableTimeSlots());
        dto.setRoomNumber(doctor.getRoomNumber());
        dto.setStatus(doctor.getStatus());
        dto.setCreatedAt(doctor.getCreatedAt());
        return dto;
    }

    public Doctor mapToEntity(DoctorDTO dto) {
        Doctor doctor = new Doctor();
        doctor.setName(dto.getName());
        doctor.setSpecialization(dto.getSpecialization());
        doctor.setQualification(dto.getQualification());
        doctor.setExperienceYears(dto.getExperienceYears());
        doctor.setPhone(dto.getPhone());
        doctor.setEmail(dto.getEmail());
        doctor.setConsultationFee(dto.getConsultationFee());
        doctor.setAvailableDays(dto.getAvailableDays());
        doctor.setAvailableTimeSlots(dto.getAvailableTimeSlots());
        doctor.setRoomNumber(dto.getRoomNumber());
        doctor.setStatus(dto.getStatus());
        return doctor;
    }
}
