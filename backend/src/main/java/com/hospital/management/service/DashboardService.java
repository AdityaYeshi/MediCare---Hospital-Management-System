package com.hospital.management.service;

import com.hospital.management.dto.AppointmentDTO;
import com.hospital.management.dto.DashboardStatsDTO;
import com.hospital.management.enums.AppointmentStatus;
import com.hospital.management.repository.AppointmentRepository;
import com.hospital.management.repository.DoctorRepository;
import com.hospital.management.repository.PatientRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.util.List;
import java.util.stream.Collectors;

@Service
public class DashboardService {

    private final PatientRepository patientRepository;
    private final DoctorRepository doctorRepository;
    private final AppointmentRepository appointmentRepository;
    private final AppointmentService appointmentService;

    @Autowired
    public DashboardService(PatientRepository patientRepository,
                             DoctorRepository doctorRepository,
                             AppointmentRepository appointmentRepository,
                             AppointmentService appointmentService) {
        this.patientRepository = patientRepository;
        this.doctorRepository = doctorRepository;
        this.appointmentRepository = appointmentRepository;
        this.appointmentService = appointmentService;
    }

    public DashboardStatsDTO getDashboardStats() {
        long totalPatients = patientRepository.countTotalPatients();
        long totalDoctors = doctorRepository.countActiveDoctors();
        long todayAppointments = appointmentRepository.countByAppointmentDate(LocalDate.now());
        long pendingAppointments = appointmentRepository.countByStatus(AppointmentStatus.SCHEDULED) +
                                    appointmentRepository.countByStatus(AppointmentStatus.RESCHEDULED);
        long completedAppointments = appointmentRepository.countByStatus(AppointmentStatus.COMPLETED);

        List<AppointmentDTO> recentAppointments = appointmentRepository.findAll()
                .stream()
                .sorted((a, b) -> b.getCreatedAt().compareTo(a.getCreatedAt()))
                .limit(5)
                .map(appointmentService::mapToDTO)
                .collect(Collectors.toList());

        return new DashboardStatsDTO(
                totalPatients,
                totalDoctors,
                todayAppointments,
                pendingAppointments,
                completedAppointments,
                recentAppointments
        );
    }
}
