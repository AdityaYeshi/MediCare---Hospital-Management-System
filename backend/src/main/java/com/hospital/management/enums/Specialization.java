package com.hospital.management.enums;

public enum Specialization {
    CARDIOLOGY("Cardiology"),
    NEUROLOGY("Neurology"),
    ORTHOPEDICS("Orthopedics"),
    PEDIATRICS("Pediatrics"),
    DERMATOLOGY("Dermatology"),
    GENERAL_MEDICINE("General Medicine"),
    GYNECOLOGY("Gynecology"),
    ENT("ENT (Ear, Nose, Throat)"),
    ONCOLOGY("Oncology");

    private final String displayName;

    Specialization(String displayName) {
        this.displayName = displayName;
    }

    public String getDisplayName() {
        return displayName;
    }
}
