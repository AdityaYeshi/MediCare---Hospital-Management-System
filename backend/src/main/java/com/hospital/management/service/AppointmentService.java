package com.hospital.management.service;

import com.hospital.management.dto.AppointmentBookingRequest;
import com.hospital.management.dto.AppointmentDTO;
import com.hospital.management.dto.RescheduleRequest;
import com.hospital.management.entity.Appointment;
import com.hospital.management.entity.Doctor;
import com.hospital.management.entity.Patient;
import com.hospital.management.enums.AppointmentStatus;
import com.hospital.management.enums.DoctorStatus;
import com.hospital.management.exception.BadRequestException;
import com.hospital.management.exception.DuplicateResourceException;
import com.hospital.management.exception.ResourceNotFoundException;
import com.hospital.management.repository.AppointmentRepository;
import com.hospital.management.repository.DoctorRepository;
import com.hospital.management.repository.PatientRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.List;
import java.util.stream.Collectors;

@Service
public class AppointmentService {

    private final AppointmentRepository appointmentRepository;
    private final PatientRepository patientRepository;
    private final DoctorRepository doctorRepository;

    @Autowired
    public AppointmentService(AppointmentRepository appointmentRepository,
                              PatientRepository patientRepository,
                              DoctorRepository doctorRepository) {
        this.appointmentRepository = appointmentRepository;
        this.patientRepository = patientRepository;
        this.doctorRepository = doctorRepository;
    }

    public List<AppointmentDTO> filterAppointments(LocalDate date, Long doctorId, Long patientId, AppointmentStatus status) {
        List<Appointment> appointments = appointmentRepository.filterAppointments(date, doctorId, patientId, status);
        return appointments.stream().map(this::mapToDTO).collect(Collectors.toList());
    }

    public AppointmentDTO getAppointmentById(Long id) {
        Appointment appointment = appointmentRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Appointment not found with ID: " + id));
        return mapToDTO(appointment);
    }

    @Transactional
    public AppointmentDTO bookAppointment(AppointmentBookingRequest request) {
        Patient patient = patientRepository.findById(request.getPatientId())
                .orElseThrow(() -> new ResourceNotFoundException("Patient not found with ID: " + request.getPatientId()));

        Doctor doctor = doctorRepository.findById(request.getDoctorId())
                .orElseThrow(() -> new ResourceNotFoundException("Doctor not found with ID: " + request.getDoctorId()));

        if (doctor.getStatus() != DoctorStatus.ACTIVE) {
            throw new BadRequestException("Doctor " + doctor.getName() + " is currently inactive or on leave");
        }

        // Conflict check
        List<Appointment> conflicts = appointmentRepository.findConflictingAppointments(
                doctor.getId(), request.getAppointmentDate(), request.getAppointmentTime(), null);

        if (!conflicts.isEmpty()) {
            throw new DuplicateResourceException("Doctor " + doctor.getName() + " already has an appointment scheduled at " +
                    request.getAppointmentDate() + " " + request.getAppointmentTime());
        }

        Appointment appointment = new Appointment();
        appointment.setAppointmentNumber(generateAppointmentNumber());
        appointment.setPatient(patient);
        appointment.setDoctor(doctor);
        appointment.setAppointmentDate(request.getAppointmentDate());
        appointment.setAppointmentTime(request.getAppointmentTime());
        appointment.setStatus(AppointmentStatus.SCHEDULED);
        appointment.setReasonForVisit(request.getReasonForVisit());
        appointment.setNotes(request.getNotes());

        Appointment saved = appointmentRepository.save(appointment);
        return mapToDTO(saved);
    }

    @Transactional
    public AppointmentDTO updateStatus(Long id, AppointmentStatus status) {
        Appointment appointment = appointmentRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Appointment not found with ID: " + id));
        appointment.setStatus(status);
        Appointment updated = appointmentRepository.save(appointment);
        return mapToDTO(updated);
    }

    @Transactional
    public AppointmentDTO rescheduleAppointment(Long id, RescheduleRequest request) {
        Appointment appointment = appointmentRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Appointment not found with ID: " + id));

        // Check conflicts
        List<Appointment> conflicts = appointmentRepository.findConflictingAppointments(
                appointment.getDoctor().getId(), request.getNewDate(), request.getNewTime(), appointment.getId());

        if (!conflicts.isEmpty()) {
            throw new DuplicateResourceException("Doctor already has an appointment at " +
                    request.getNewDate() + " " + request.getNewTime());
        }

        appointment.setAppointmentDate(request.getNewDate());
        appointment.setAppointmentTime(request.getNewTime());
        appointment.setStatus(AppointmentStatus.RESCHEDULED);
        if (request.getReason() != null && !request.getReason().trim().isEmpty()) {
            appointment.setNotes((appointment.getNotes() != null ? appointment.getNotes() + " | " : "") + "Rescheduled: " + request.getReason());
        }

        Appointment updated = appointmentRepository.save(appointment);
        return mapToDTO(updated);
    }

    @Transactional
    public void cancelAppointment(Long id) {
        Appointment appointment = appointmentRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Appointment not found with ID: " + id));
        appointment.setStatus(AppointmentStatus.CANCELLED);
        appointmentRepository.save(appointment);
    }

    private String generateAppointmentNumber() {
        long count = appointmentRepository.count();
        return String.format("APT-%04d", count + 3001);
    }

    public AppointmentDTO mapToDTO(Appointment appointment) {
        AppointmentDTO dto = new AppointmentDTO();
        dto.setId(appointment.getId());
        dto.setAppointmentNumber(appointment.getAppointmentNumber());
        dto.setPatientId(appointment.getPatient().getId());
        dto.setPatientName(appointment.getPatient().getName());
        dto.setPatientPhone(appointment.getPatient().getPhone());
        dto.setDoctorId(appointment.getDoctor().getId());
        dto.setDoctorName(appointment.getDoctor().getName());
        dto.setDoctorSpecialization(appointment.getDoctor().getSpecialization());
        dto.setAppointmentDate(appointment.getAppointmentDate());
        dto.setAppointmentTime(appointment.getAppointmentTime());
        dto.setStatus(appointment.getStatus());
        dto.setReasonForVisit(appointment.getReasonForVisit());
        dto.setNotes(appointment.getNotes());
        dto.setCreatedAt(appointment.getCreatedAt());
        return dto;
    }
}
