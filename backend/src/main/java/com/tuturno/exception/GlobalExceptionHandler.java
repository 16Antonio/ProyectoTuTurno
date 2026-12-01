package com.tuturno.exception;

import java.util.LinkedHashMap;
import java.util.Map;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.http.converter.HttpMessageNotReadableException;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;
import org.springframework.web.server.ResponseStatusException;

import com.tuturno.dto.ErrorResponse;

@RestControllerAdvice
public class GlobalExceptionHandler {

    //Errores que lanzamos nosotros en los servicios (email repetido, rol no permitido...)
    @ExceptionHandler(ResponseStatusException.class)
    public ResponseEntity<ErrorResponse> errorDelServicio(ResponseStatusException ex) {
        int status = ex.getStatusCode().value();
        ErrorResponse error = new ErrorResponse(status, ex.getReason(), null);
        return ResponseEntity.status(status).body(error);
    }

    //Datos que no cumplen las reglas del DTO (@NotBlank, @Email, @Size...)
    @ExceptionHandler(MethodArgumentNotValidException.class)
    public ResponseEntity<ErrorResponse> datosNoValidos(MethodArgumentNotValidException ex) {
        Map<String, String> errores = new LinkedHashMap<>();
        ex.getBindingResult().getFieldErrors()
                .forEach(e -> errores.putIfAbsent(e.getField(), e.getDefaultMessage()));

        ErrorResponse error = new ErrorResponse(400, "Revisa los datos del formulario", errores);
        return ResponseEntity.badRequest().body(error);
    }

    // JSON mal escrito o con un valor imposible (por ejemplo "rol": "JEFE")
    @ExceptionHandler(HttpMessageNotReadableException.class)
    public ResponseEntity<ErrorResponse> jsonIncorrecto(HttpMessageNotReadableException ex) {
        ErrorResponse error = new ErrorResponse(400, "Los datos enviados no tienen un formato correcto", null);
        return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(error);
    }
}