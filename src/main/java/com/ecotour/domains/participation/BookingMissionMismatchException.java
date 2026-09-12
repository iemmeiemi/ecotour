package com.ecotour.domains.participation;

public class BookingMissionMismatchException extends RuntimeException {

    public BookingMissionMismatchException() {
        super("Hosted participation booking must belong to the same Mission");
    }
}
