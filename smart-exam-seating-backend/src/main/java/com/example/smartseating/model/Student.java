package com.example.smartseating.model;

public class Student {
    private final int id;
    private final String name;
    private final boolean needsAccessible;
    private StudentStatus status;
    private Integer hallNumber;
    private Integer seatNumber;

    public Student(int id, String name, boolean needsAccessible) {
        this.id = id;
        this.name = name.trim();
        this.needsAccessible = needsAccessible;
        this.status = StudentStatus.WAITING;
    }

    public int getId() {
        return id;
    }

    public String getName() {
        return name;
    }

    public boolean isNeedsAccessible() {
        return needsAccessible;
    }

    public StudentStatus getStatus() {
        return status;
    }

    public Integer getHallNumber() {
        return hallNumber;
    }

    public Integer getSeatNumber() {
        return seatNumber;
    }

    public void assignSeat(Seat seat) {
        this.hallNumber = seat.hallNumber();
        this.seatNumber = seat.seatNumber();
        this.status = StudentStatus.ASSIGNED;
    }

    public void markWaiting() {
        this.hallNumber = null;
        this.seatNumber = null;
        this.status = StudentStatus.WAITING;
    }

    public void withdraw() {
        this.hallNumber = null;
        this.seatNumber = null;
        this.status = StudentStatus.WITHDRAWN;
    }
}
