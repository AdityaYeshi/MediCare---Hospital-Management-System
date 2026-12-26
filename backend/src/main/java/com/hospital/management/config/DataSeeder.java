package com.hospital.management.config;

import com.hospital.management.entity.*;
import com.hospital.management.enums.*;
import com.hospital.management.repository.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;

@Component
public class DataSeeder implements CommandLineRunner {

    private final UserRepository userRepository;
    private final PatientRepository patientRepository;
    private final DoctorRepository doctorRepository;
    private final AppointmentRepository appointmentRepository;
    private final MedicalRecordRepository medicalRecordRepository;

    @Autowired
    public DataSeeder(UserRepository userRepository,
                      PatientRepository patientRepository,
                      DoctorRepository doctorRepository,
                      AppointmentRepository appointmentRepository,
                      MedicalRecordRepository medicalRecordRepository) {
        this.userRepository = userRepository;
        this.patientRepository = patientRepository;
        this.doctorRepository = doctorRepository;
        this.appointmentRepository = appointmentRepository;
        this.medicalRecordRepository = medicalRecordRepository;
    }

    @Override
    public void run(String... args) throws Exception {
        if (userRepository.count() == 0) {
            seedUsers();
        }
        if (doctorRepository.count() == 0) {
            seedDoctors();
        }
        if (patientRepository.count() == 0) {
            seedPatients();
        }
        if (appointmentRepository.count() == 0) {
            seedAppointments();
        }
        if (medicalRecordRepository.count() == 0) {
            seedMedicalRecords();
        }
    }

    private void seedUsers() {
        User admin = new User(null, "admin", "Password123!", "System Administrator", "admin@hospital.com", Role.ADMIN, LocalDateTime.now());
        User doctorUser = new User(null, "drpriya", "Password123!", "Dr. Priya", "doctor@hospital.com", Role.DOCTOR, LocalDateTime.now());
        User reception = new User(null, "reception", "Password123!", "Front Desk Receptionist", "reception@hospital.com", Role.RECEPTIONIST, LocalDateTime.now());

        userRepository.save(admin);
        userRepository.save(doctorUser);
        userRepository.save(reception);
    }

    private void seedDoctors() {
        Doctor doc1 = new Doctor();
        doc1.setDoctorCode("DOC-2001");
        doc1.setName("Dr. Priya");
        doc1.setSpecialization("Cardiology");
        doc1.setQualification("MBBS, MD (Cardiology)");
        doc1.setExperienceYears(10);
        doc1.setPhone("9876543211");
        doc1.setEmail("priya@hospital.com");
        doc1.setConsultationFee(new BigDecimal("800.00"));
        doc1.setAvailableDays("Monday–Friday");
        doc1.setAvailableTimeSlots("09:00 AM - 01:00 PM, 04:00 PM - 07:00 PM");
        doc1.setRoomNumber("Room 101");
        doc1.setStatus(DoctorStatus.ACTIVE);
        doctorRepository.save(doc1);

        Doctor doc2 = new Doctor();
        doc2.setDoctorCode("DOC-2002");
        doc2.setName("Dr. Rajesh Sharma");
        doc2.setSpecialization("Orthopedics");
        doc2.setQualification("MBBS, MS (Orthopedics)");
        doc2.setExperienceYears(14);
        doc2.setPhone("9876543212");
        doc2.setEmail("rajesh@hospital.com");
        doc2.setConsultationFee(new BigDecimal("750.00"));
        doc2.setAvailableDays("Monday, Wednesday, Friday");
        doc2.setAvailableTimeSlots("10:00 AM - 02:00 PM");
        doc2.setRoomNumber("Room 104");
        doc2.setStatus(DoctorStatus.ACTIVE);
        doctorRepository.save(doc2);

        Doctor doc3 = new Doctor();
        doc3.setDoctorCode("DOC-2003");
        doc3.setName("Dr. Ananya Verma");
        doc3.setSpecialization("Pediatrics");
        doc3.setQualification("MBBS, DCH, MD");
        doc3.setExperienceYears(8);
        doc3.setPhone("9876543213");
        doc3.setEmail("ananya@hospital.com");
        doc3.setConsultationFee(new BigDecimal("600.00"));
        doc3.setAvailableDays("Tuesday, Thursday, Saturday");
        doc3.setAvailableTimeSlots("09:30 AM - 03:00 PM");
        doc3.setRoomNumber("Room 202");
        doc3.setStatus(DoctorStatus.ACTIVE);
        doctorRepository.save(doc3);
    }

    private void seedPatients() {
        Patient p1 = new Patient();
        p1.setPatientCode("PAT-1001");
        p1.setName("Ravi Kumar");
        p1.setAge(25);
        p1.setGender(Gender.MALE);
        p1.setPhone("9876543210");
        p1.setEmail("ravi.kumar@gmail.com");
        p1.setAddress("Hyderabad");
        p1.setBloodGroup("O+");
        p1.setEmergencyContact("9876540000");
        p1.setMedicalHistory("No major prior surgeries. Known mild seasonal allergy.");
        patientRepository.save(p1);

        Patient p2 = new Patient();
        p2.setPatientCode("PAT-1002");
        p2.setName("Suresh Patel");
        p2.setAge(45);
        p2.setGender(Gender.MALE);
        p2.setPhone("9876543222");
        p2.setEmail("suresh.patel@gmail.com");
        p2.setAddress("Bangalore");
        p2.setBloodGroup("B+");
        p2.setEmergencyContact("9876540011");
        p2.setMedicalHistory("History of mild hypertension.");
        patientRepository.save(p2);
    }

    private void seedAppointments() {
        Patient ravi = patientRepository.findByPatientCode("PAT-1001").orElse(null);
        Doctor drPriya = doctorRepository.findByDoctorCode("DOC-2001").orElse(null);

        if (ravi != null && drPriya != null) {
            Appointment app1 = new Appointment();
            app1.setAppointmentNumber("APT-3001");
            app1.setPatient(ravi);
            app1.setDoctor(drPriya);
            app1.setAppointmentDate(LocalDate.now().plusDays(2));
            app1.setAppointmentTime("10:00 AM");
            app1.setStatus(AppointmentStatus.SCHEDULED);
            app1.setReasonForVisit("Routine Cardiac Checkup");
            app1.setNotes("Patient reported mild tiredness");
            appointmentRepository.save(app1);

            Appointment app2 = new Appointment();
            app2.setAppointmentNumber("APT-3002");
            app2.setPatient(ravi);
            app2.setDoctor(drPriya);
            app2.setAppointmentDate(LocalDate.now());
            app2.setAppointmentTime("11:30 AM");
            app2.setStatus(AppointmentStatus.COMPLETED);
            app2.setReasonForVisit("Initial Consultation for Fever");
            app2.setNotes("Prescribed paracetamol and hydration");
            appointmentRepository.save(app2);
        }
    }

    private void seedMedicalRecords() {
        Patient ravi = patientRepository.findByPatientCode("PAT-1001").orElse(null);
        Doctor drPriya = doctorRepository.findByDoctorCode("DOC-2001").orElse(null);

        if (ravi != null && drPriya != null) {
            MedicalRecord rec = new MedicalRecord();
            rec.setRecordNumber("REC-4001");
            rec.setPatient(ravi);
            rec.setDoctor(drPriya);
            rec.setVisitDate(LocalDateTime.now().minusDays(5));
            rec.setDiagnosis("Viral Fever");
            rec.setSymptoms("High temperature, body ache, mild headache");
            rec.setTreatment("Medication and rest for 5 days");
            rec.setPrescription("Paracetamol 650mg TDS, Vitamin C once daily");
            rec.setNotes("Follow-up after one week if symptoms persist");
            medicalRecordRepository.save(rec);
        }
    }
}
