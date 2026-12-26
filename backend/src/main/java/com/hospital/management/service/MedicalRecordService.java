package com.hospital.management.service;

import com.hospital.management.dto.MedicalRecordDTO;
import com.hospital.management.entity.Doctor;
import com.hospital.management.entity.MedicalRecord;
import com.hospital.management.entity.Patient;
import com.hospital.management.exception.ResourceNotFoundException;
import com.hospital.management.repository.DoctorRepository;
import com.hospital.management.repository.MedicalRecordRepository;
import com.hospital.management.repository.PatientRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;

@Service
public class MedicalRecordService {

    private final MedicalRecordRepository medicalRecordRepository;
    private final PatientRepository patientRepository;
    private final DoctorRepository doctorRepository;

    @Autowired
    public MedicalRecordService(MedicalRecordRepository medicalRecordRepository,
                                PatientRepository patientRepository,
                                DoctorRepository doctorRepository) {
        this.medicalRecordRepository = medicalRecordRepository;
        this.patientRepository = patientRepository;
        this.doctorRepository = doctorRepository;
    }

    public List<MedicalRecordDTO> getMedicalRecords(Long patientId, Long doctorId, String query) {
        List<MedicalRecord> records = medicalRecordRepository.searchMedicalRecords(patientId, doctorId, query);
        return records.stream().map(this::mapToDTO).collect(Collectors.toList());
    }

    public List<MedicalRecordDTO> getRecordsByPatientId(Long patientId) {
        if (!patientRepository.existsById(patientId)) {
            throw new ResourceNotFoundException("Patient not found with ID: " + patientId);
        }
        List<MedicalRecord> records = medicalRecordRepository.findByPatientIdOrderByVisitDateDesc(patientId);
        return records.stream().map(this::mapToDTO).collect(Collectors.toList());
    }

    public MedicalRecordDTO getRecordById(Long id) {
        MedicalRecord record = medicalRecordRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Medical record not found with ID: " + id));
        return mapToDTO(record);
    }

    @Transactional
    public MedicalRecordDTO createRecord(MedicalRecordDTO dto) {
        Patient patient = patientRepository.findById(dto.getPatientId())
                .orElseThrow(() -> new ResourceNotFoundException("Patient not found with ID: " + dto.getPatientId()));

        Doctor doctor = doctorRepository.findById(dto.getDoctorId())
                .orElseThrow(() -> new ResourceNotFoundException("Doctor not found with ID: " + dto.getDoctorId()));

        MedicalRecord record = new MedicalRecord();
        record.setRecordNumber(generateRecordNumber());
        record.setPatient(patient);
        record.setDoctor(doctor);
        record.setVisitDate(dto.getVisitDate() != null ? dto.getVisitDate() : LocalDateTime.now());
        record.setDiagnosis(dto.getDiagnosis());
        record.setSymptoms(dto.getSymptoms());
        record.setTreatment(dto.getTreatment());
        record.setPrescription(dto.getPrescription());
        record.setNotes(dto.getNotes());

        MedicalRecord saved = medicalRecordRepository.save(record);
        return mapToDTO(saved);
    }

    @Transactional
    public void deleteRecord(Long id) {
        if (!medicalRecordRepository.existsById(id)) {
            throw new ResourceNotFoundException("Medical record not found with ID: " + id);
        }
        medicalRecordRepository.deleteById(id);
    }

    private String generateRecordNumber() {
        long count = medicalRecordRepository.count();
        return String.format("REC-%04d", count + 4001);
    }

    public MedicalRecordDTO mapToDTO(MedicalRecord record) {
        MedicalRecordDTO dto = new MedicalRecordDTO();
        dto.setId(record.getId());
        dto.setRecordNumber(record.getRecordNumber());
        dto.setPatientId(record.getPatient().getId());
        dto.setPatientName(record.getPatient().getName());
        dto.setPatientCode(record.getPatient().getPatientCode());
        dto.setDoctorId(record.getDoctor().getId());
        dto.setDoctorName(record.getDoctor().getName());
        dto.setDoctorSpecialization(record.getDoctor().getSpecialization());
        dto.setVisitDate(record.getVisitDate());
        dto.setDiagnosis(record.getDiagnosis());
        dto.setSymptoms(record.getSymptoms());
        dto.setTreatment(record.getTreatment());
        dto.setPrescription(record.getPrescription());
        dto.setNotes(record.getNotes());
        dto.setCreatedAt(record.getCreatedAt());
        return dto;
    }
}
