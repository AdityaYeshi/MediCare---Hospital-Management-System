package com.hospital.management.controller;

import com.hospital.management.dto.ApiResponse;
import com.hospital.management.dto.MedicalRecordDTO;
import com.hospital.management.service.MedicalRecordService;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/medical-records")
@CrossOrigin(origins = "*", maxAge = 3600)
public class MedicalRecordController {

    private final MedicalRecordService medicalRecordService;

    @Autowired
    public MedicalRecordController(MedicalRecordService medicalRecordService) {
        this.medicalRecordService = medicalRecordService;
    }

    @GetMapping
    public ResponseEntity<ApiResponse<List<MedicalRecordDTO>>> getMedicalRecords(
            @RequestParam(required = false) Long patientId,
            @RequestParam(required = false) Long doctorId,
            @RequestParam(required = false) String query) {
        List<MedicalRecordDTO> records = medicalRecordService.getMedicalRecords(patientId, doctorId, query);
        return ResponseEntity.ok(ApiResponse.success("Medical records retrieved", records));
    }

    @GetMapping("/patient/{patientId}")
    public ResponseEntity<ApiResponse<List<MedicalRecordDTO>>> getRecordsByPatientId(@PathVariable Long patientId) {
        List<MedicalRecordDTO> records = medicalRecordService.getRecordsByPatientId(patientId);
        return ResponseEntity.ok(ApiResponse.success("Patient medical history retrieved", records));
    }

    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<MedicalRecordDTO>> getRecordById(@PathVariable Long id) {
        MedicalRecordDTO record = medicalRecordService.getRecordById(id);
        return ResponseEntity.ok(ApiResponse.success("Medical record details retrieved", record));
    }

    @PostMapping
    public ResponseEntity<ApiResponse<MedicalRecordDTO>> createRecord(@Valid @RequestBody MedicalRecordDTO dto) {
        MedicalRecordDTO created = medicalRecordService.createRecord(dto);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.success("Medical record saved successfully", created));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<ApiResponse<Void>> deleteRecord(@PathVariable Long id) {
        medicalRecordService.deleteRecord(id);
        return ResponseEntity.ok(ApiResponse.success("Medical record deleted successfully", null));
    }
}
