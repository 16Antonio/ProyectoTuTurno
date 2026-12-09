package com.tuturno.controller;

import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import com.tuturno.dto.ActualizarPerfilRequest;
import jakarta.validation.Valid;

import com.tuturno.dto.UsuarioResponse;
import com.tuturno.service.UsuarioService;

@RestController 
@RequestMapping ("/usuarios")
public class UsuarioController {
    
    private final UsuarioService  usuarioService;


    public UsuarioController(UsuarioService  usuarioService) {
        this.usuarioService = usuarioService;
    }


    @GetMapping("/yo")
    public UsuarioResponse yo(@AuthenticationPrincipal Jwt token) {
        Long id = Long.valueOf(token.getSubject());
        return usuarioService.obtenerPorId(id);
    }

        // Cambiar mis datos (nombre y teléfono)
    @PutMapping("/yo")
    public UsuarioResponse actualizarPerfil(@AuthenticationPrincipal Jwt token,
                                            @Valid @RequestBody ActualizarPerfilRequest datos) {
        Long id = Long.valueOf(token.getSubject());
        return usuarioService.actualizarPerfil(id, datos);
    }
}
