package com.tuturno.dto;

import com.tuturno.model.Rol;
import com.tuturno.model.Usuario;

import lombok.Data;


@Data
public class UsuarioResponse {

    private Long id;
    private String nombre;
    private String email;
    private String telefono;
    private Rol rol;

    public UsuarioResponse(Usuario usuario) {
        this.id = usuario.getId();
        this.nombre = usuario.getNombre();
        this.email = usuario.getEmail();
        this.telefono = usuario.getTelefono();
        this.rol = usuario.getRol();
    }
}
