package com.hospital.management.service;

import com.hospital.management.dto.PatientDTO;
import com.hospital.management.entity.Patient;
import com.hospital.management.exception.DuplicateResourceException;
import com.hospital.management.exception.ResourceNotFoundException;
import com.hospital.management.repository.PatientRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
public class PatientService {

    private final PatientRepository patientRepository;

    @Autowired
    public PatientService(PatientRepository patientRepository) {
        this.patientRepository = patientRepository;
    }

    public List<PatientDTO> getAllPatients(String query) {
        List<Patient> patients;
        if (query != null && !query.trim().isEmpty()) {
            patients = patientRepository.searchPatients(query.trim());
        } else {
            patients = patientRepository.findAll();
        }
        return patients.stream().map(this::mapToDTO).collect(Collectors.toList());
    }

    public PatientDTO getPatientById(Long id) {
        Patient patient = patientRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Patient not found with ID: " + id));
        return mapToDTO(patient);
    }

    @Transactional
    public PatientDTO createPatient(PatientDTO patientDTO) {
        if (patientDTO.getPhone() != null && patientRepository.existsByPhone(patientDTO.getPhone())) {
            throw new DuplicateResourceException("Patient already registered with phone number: " + patientDTO.getPhone());
        }

        Patient patient = mapToEntity(patientDTO);
        patient.setPatientCode(generatePatientCode());
        Patient savedPatient = patientRepository.save(patient);
        return mapToDTO(savedPatient);
    }

    @Transactional
    public PatientDTO updatePatient(Long id, PatientDTO patientDTO) {
        Patient existing = patientRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Patient not found with ID: " + id));

        existing.setName(patientDTO.getName());
        existing.setAge(patientDTO.getAge());
        existing.setGender(patientDTO.getGender());
        existing.setPhone(patientDTO.getPhone());
        existing.setEmail(patientDTO.getEmail());
        existing.setAddress(patientDTO.getAddress());
        existing.setBloodGroup(patientDTO.getBloodGroup());
        existing.setEmergencyContact(patientDTO.getEmergencyContact());
        existing.setMedicalHistory(patientDTO.getMedicalHistory());

        Patient updated = patientRepository.save(existing);
        return mapToDTO(updated);
    }

    @Transactional
    public void deletePatient(Long id) {
        if (!patientRepository.existsById(id)) {
            throw new ResourceNotFoundException("Patient not found with ID: " + id);
        }
        patientRepository.deleteById(id);
    }

    private String generatePatientCode() {
        long count = patientRepository.count();
        return String.format("PAT-%04d", count + 1001);
    }

    public PatientDTO mapToDTO(Patient patient) {
        PatientDTO dto = new PatientDTO();
        dto.setId(patient.getId());
        dto.setPatientCode(patient.getPatientCode());
        dto.setName(patient.getName());
        dto.setAge(patient.getAge());
        dto.setGender(patient.getGender());
        dto.setPhone(patient.getPhone());
        dto.setEmail(patient.getEmail());
        dto.setAddress(patient.getAddress());
        dto.setBloodGroup(patient.getBloodGroup());
        dto.setEmergencyContact(patient.getEmergencyContact());
        dto.setMedicalHistory(patient.getMedicalHistory());
        dto.setCreatedAt(patient.getCreatedAt());
        dto.setUpdatedAt(patient.getUpdatedAt());
        return dto;
    }

    public Patient mapToEntity(PatientDTO dto) {
        Patient patient = new Patient();
        patient.setName(dto.getName());
        patient.setAge(dto.getAge());
        patient.setGender(dto.getGender());
        patient.setPhone(dto.getPhone());
        patient.setEmail(dto.getEmail());
        patient.setAddress(dto.getAddress());
        patient.setBloodGroup(dto.getBloodGroup());
        patient.setEmergencyContact(dto.getEmergencyContact());
        patient.setMedicalHistory(dto.getMedicalHistory());
        return patient;
    }
}
