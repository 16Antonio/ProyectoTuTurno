package com.tuturno.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import lombok.Data;

@Data
public class ActualizarPerfilRequest {

    @NotBlank(message = "El nombre es obligatorio")
    @Size(max = 100, message = "El nombre no puede tener más de 100 caracteres")
    private String nombre;

    // Opcional: vacío, o entre 9 y 20 caracteres con números, espacios y un + al principio
    @Pattern(regexp = "^$|^\\+?[0-9 ]{9,19}$", message = "El teléfono no es válido (ej. 612 345 678)")
    private String telefono;
}