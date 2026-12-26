-- Hospital Management System - MySQL Seed Data
USE hospital_db;

-- 1. Insert Initial Users
INSERT INTO users (username, password, full_name, email, role, created_at) VALUES
('admin', 'Password123!', 'System Administrator', 'admin@hospital.com', 'ADMIN', NOW()),
('drpriya', 'Password123!', 'Dr. Priya', 'doctor@hospital.com', 'DOCTOR', NOW()),
('reception', 'Password123!', 'Front Desk Receptionist', 'reception@hospital.com', 'RECEPTIONIST', NOW())
ON DUPLICATE KEY UPDATE username=username;

-- 2. Insert Doctors
INSERT INTO doctors (doctor_code, name, specialization, qualification, experience_years, phone, email, consultation_fee, available_days, available_time_slots, room_number, status, created_at) VALUES
('DOC-2001', 'Dr. Priya', 'Cardiology', 'MBBS, MD (Cardiology)', 10, '9876543211', 'priya@hospital.com', 800.00, 'Monday–Friday', '09:00 AM - 01:00 PM, 04:00 PM - 07:00 PM', 'Room 101', 'ACTIVE', NOW()),
('DOC-2002', 'Dr. Rajesh Sharma', 'Orthopedics', 'MBBS, MS (Orthopedics)', 14, '9876543212', 'rajesh@hospital.com', 750.00, 'Monday, Wednesday, Friday', '10:00 AM - 02:00 PM', 'Room 104', 'ACTIVE', NOW()),
('DOC-2003', 'Dr. Ananya Verma', 'Pediatrics', 'MBBS, DCH, MD', 8, '9876543213', 'ananya@hospital.com', 600.00, 'Tuesday, Thursday, Saturday', '09:30 AM - 03:00 PM', 'Room 202', 'ACTIVE', NOW())
ON DUPLICATE KEY UPDATE doctor_code=doctor_code;

-- 3. Insert Patients
INSERT INTO patients (patient_code, name, age, gender, phone, email, address, blood_group, emergency_contact, medical_history, created_at, updated_at) VALUES
('PAT-1001', 'Ravi Kumar', 25, 'MALE', '9876543210', 'ravi.kumar@gmail.com', 'Hyderabad', 'O+', '9876540000', 'No major prior surgeries. Known mild seasonal allergy.', NOW(), NOW()),
('PAT-1002', 'Suresh Patel', 45, 'MALE', '9876543222', 'suresh.patel@gmail.com', 'Bangalore', 'B+', '9876540011', 'History of mild hypertension.', NOW(), NOW())
ON DUPLICATE KEY UPDATE patient_code=patient_code;

-- 4. Insert Appointments
INSERT INTO appointments (appointment_number, patient_id, doctor_id, appointment_date, appointment_time, status, reason_for_visit, notes, created_at) VALUES
('APT-3001', 1, 1, DATE_ADD(CURDATE(), INTERVAL 2 DAY), '10:00 AM', 'SCHEDULED', 'Routine Cardiac Checkup', 'Patient reported mild tiredness', NOW()),
('APT-3002', 1, 1, CURDATE(), '11:30 AM', 'COMPLETED', 'Initial Consultation for Fever', 'Prescribed paracetamol and hydration', NOW())
ON DUPLICATE KEY UPDATE appointment_number=appointment_number;

-- 5. Insert Medical Records
INSERT INTO medical_records (record_number, patient_id, doctor_id, visit_date, diagnosis, symptoms, treatment, prescription, notes, created_at) VALUES
('REC-4001', 1, 1, DATE_SUB(NOW(), INTERVAL 5 DAY), 'Viral Fever', 'High temperature, body ache, mild headache', 'Medication and rest for 5 days', 'Paracetamol 650mg TDS, Vitamin C once daily', 'Follow-up after one week if symptoms persist', NOW())
ON DUPLICATE KEY UPDATE record_number=record_number;
