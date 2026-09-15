package com.ecotour.shared.api;

import com.ecotour.domains.booking.CapacityExceededException;
import com.ecotour.domains.catalog.experiences.HostRequiredException;
import com.ecotour.domains.identity.DuplicateEmailException;
import com.ecotour.domains.identity.InvalidGoogleTokenException;
import com.ecotour.domains.identity.PasswordLoginNotAvailableException;
import com.ecotour.domains.identity.UserNotFoundException;
import com.ecotour.domains.participation.BookingMissionMismatchException;
import com.ecotour.domains.qr.QrForbiddenException;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.http.converter.HttpMessageNotReadableException;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.authentication.DisabledException;
import org.springframework.security.core.AuthenticationException;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;

@RestControllerAdvice
public class ApiExceptionHandler {

    @ExceptionHandler(ForbiddenException.class)
    ResponseEntity<ApiError> forbidden(ForbiddenException ex) {
        return ResponseEntity.status(HttpStatus.FORBIDDEN).body(new ApiError("forbidden", ex.getMessage()));
    }

    @ExceptionHandler(DuplicateEmailException.class)
    ResponseEntity<ApiError> duplicateEmail(DuplicateEmailException ex) {
        return ResponseEntity.status(HttpStatus.CONFLICT)
                .body(new ApiError("email_taken", ex.getMessage()));
    }

    @ExceptionHandler(UserNotFoundException.class)
    ResponseEntity<ApiError> userNotFound(UserNotFoundException ex) {
        return ResponseEntity.status(HttpStatus.NOT_FOUND)
                .body(new ApiError("not_found", ex.getMessage()));
    }

    @ExceptionHandler(InvalidGoogleTokenException.class)
    ResponseEntity<ApiError> invalidGoogleToken(InvalidGoogleTokenException ex) {
        return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                .body(new ApiError("invalid_google_token", ex.getMessage()));
    }

    @ExceptionHandler(PasswordLoginNotAvailableException.class)
    ResponseEntity<ApiError> googleOnly(PasswordLoginNotAvailableException ex) {
        return ResponseEntity.status(HttpStatus.CONFLICT)
                .body(new ApiError("use_google", ex.getMessage()));
    }

    @ExceptionHandler(CapacityExceededException.class)
    ResponseEntity<ApiError> capacityExceeded(CapacityExceededException ex) {
        return ResponseEntity.status(HttpStatus.CONFLICT)
                .body(new ApiError("capacity_exceeded", ex.getMessage()));
    }

    @ExceptionHandler(BookingMissionMismatchException.class)
    ResponseEntity<ApiError> bookingMissionMismatch(BookingMissionMismatchException ex) {
        return ResponseEntity.status(HttpStatus.CONFLICT)
                .body(new ApiError("booking_mission_mismatch", ex.getMessage()));
    }

    @ExceptionHandler(QrForbiddenException.class)
    ResponseEntity<ApiError> qrForbidden(QrForbiddenException ex) {
        return ResponseEntity.status(HttpStatus.FORBIDDEN)
                .body(new ApiError("forbidden", ex.getMessage()));
    }

    @ExceptionHandler(ResourceNotFoundException.class)
    ResponseEntity<ApiError> notFound(ResourceNotFoundException ex) {
        return ResponseEntity.status(HttpStatus.NOT_FOUND)
                .body(new ApiError("not_found", ex.getMessage()));
    }

    @ExceptionHandler(DuplicateSlugException.class)
    ResponseEntity<ApiError> duplicateSlug(DuplicateSlugException ex) {
        return ResponseEntity.status(HttpStatus.CONFLICT)
                .body(new ApiError("slug_taken", ex.getMessage()));
    }

    @ExceptionHandler(ResourceConflictException.class)
    ResponseEntity<ApiError> conflict(ResourceConflictException ex) {
        return ResponseEntity.status(HttpStatus.CONFLICT)
                .body(new ApiError("conflict", ex.getMessage()));
    }

    @ExceptionHandler(HostRequiredException.class)
    ResponseEntity<ApiError> hostRequired(HostRequiredException ex) {
        return ResponseEntity.badRequest()
                .body(new ApiError("host_required", ex.getMessage()));
    }

    @ExceptionHandler(IllegalArgumentException.class)
    ResponseEntity<ApiError> illegalArgument(IllegalArgumentException ex) {
        return ResponseEntity.badRequest()
                .body(new ApiError("validation_error", ex.getMessage()));
    }

    @ExceptionHandler(HttpMessageNotReadableException.class)
    ResponseEntity<ApiError> unreadable() {
        return ResponseEntity.badRequest()
                .body(new ApiError("validation_error", "Request body is invalid"));
    }

    @ExceptionHandler(DataIntegrityViolationException.class)
    ResponseEntity<ApiError> dataIntegrity() {
        return ResponseEntity.status(HttpStatus.CONFLICT)
                .body(new ApiError("conflict", "Request conflicts with existing data"));
    }

    @ExceptionHandler(BadCredentialsException.class)
    ResponseEntity<ApiError> badCredentials() {
        return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                .body(new ApiError("unauthorized", "Invalid email or password"));
    }

    @ExceptionHandler(DisabledException.class)
    ResponseEntity<ApiError> disabled() {
        return ResponseEntity.status(HttpStatus.FORBIDDEN)
                .body(new ApiError("disabled", "Account is disabled"));
    }

    @ExceptionHandler(AuthenticationException.class)
    ResponseEntity<ApiError> authentication(AuthenticationException ex) {
        return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                .body(new ApiError("unauthorized", "Authentication failed"));
    }

    @ExceptionHandler(MethodArgumentNotValidException.class)
    ResponseEntity<ApiError> validation(MethodArgumentNotValidException ex) {
        String message = ex.getBindingResult().getFieldErrors().stream()
                .findFirst()
                .map(error -> error.getField() + " " + error.getDefaultMessage())
                .orElse("Validation failed");
        return ResponseEntity.badRequest().body(new ApiError("validation_error", message));
    }
}
