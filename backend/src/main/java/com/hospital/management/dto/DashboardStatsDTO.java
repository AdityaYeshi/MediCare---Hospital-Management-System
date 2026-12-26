package com.hospital.management.dto;

import java.util.List;

public class DashboardStatsDTO {
    private long totalPatients;
    private long totalDoctors;
    private long todayAppointments;
    private long pendingAppointments;
    private long completedAppointments;
    private List<AppointmentDTO> recentAppointments;

    public DashboardStatsDTO() {
    }

    public DashboardStatsDTO(long totalPatients, long totalDoctors, long todayAppointments, long pendingAppointments, long completedAppointments, List<AppointmentDTO> recentAppointments) {
        this.totalPatients = totalPatients;
        this.totalDoctors = totalDoctors;
        this.todayAppointments = todayAppointments;
        this.pendingAppointments = pendingAppointments;
        this.completedAppointments = completedAppointments;
        this.recentAppointments = recentAppointments;
    }

    public long getTotalPatients() {
        return totalPatients;
    }

    public void setTotalPatients(long totalPatients) {
        this.totalPatients = totalPatients;
    }

    public long getTotalDoctors() {
        return totalDoctors;
    }

    public void setTotalDoctors(long totalDoctors) {
        this.totalDoctors = totalDoctors;
    }

    public long getTodayAppointments() {
        return todayAppointments;
    }

    public void setTodayAppointments(long todayAppointments) {
        this.todayAppointments = todayAppointments;
    }

    public long getPendingAppointments() {
        return pendingAppointments;
    }

    public void setPendingAppointments(long pendingAppointments) {
        this.pendingAppointments = pendingAppointments;
    }

    public long getCompletedAppointments() {
        return completedAppointments;
    }

    public void setCompletedAppointments(long completedAppointments) {
        this.completedAppointments = completedAppointments;
    }

    public List<AppointmentDTO> getRecentAppointments() {
        return recentAppointments;
    }

    public void setRecentAppointments(List<AppointmentDTO> recentAppointments) {
        this.recentAppointments = recentAppointments;
    }
}
