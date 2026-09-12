package com.ecotour.domains.booking;

public class CapacityExceededException extends RuntimeException {

    public CapacityExceededException() {
        super("Confirmed bookings exceed the schedule's effective capacity");
    }
}
