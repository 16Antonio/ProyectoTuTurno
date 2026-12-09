package com.tuturno.service;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import com.tuturno.dao.UsuarioDao;
import com.tuturno.dto.UsuarioResponse;
import com.tuturno.model.Usuario;
import com.tuturno.dto.ActualizarPerfilRequest;

@Service
public class UsuarioService {

    private final UsuarioDao usuarioDao;

    public UsuarioService(UsuarioDao usuarioDao) {
        this.usuarioDao = usuarioDao;
    }
    

    @Transactional(readOnly = true)
    public UsuarioResponse obtenerPorId(Long id) {
        Usuario usuario = usuarioDao.findById(id)
                .filter(Usuario::isActivo)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED,
                        "Tu sesión ya no es válida. Vuelve a iniciar sesión"));
        return new UsuarioResponse(usuario);
    }

        @Transactional
    public UsuarioResponse actualizarPerfil(Long id, ActualizarPerfilRequest datos) {
        // 1. Buscar al usuario (el mismo control que en obtenerPorId)
        Usuario usuario = usuarioDao.findById(id)
                .filter(Usuario::isActivo)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED,
                        "Tu sesión ya no es válida. Vuelve a iniciar sesión"));

        // 2. Cambiar SOLO lo que se puede cambiar (email y rol no)
        usuario.setNombre(datos.getNombre().trim());

        String telefono = datos.getTelefono() == null ? "" : datos.getTelefono().trim();
        usuario.setTelefono(telefono.isEmpty() ? null : telefono);

        // 3. Guardar y devolver los datos actualizados
        return new UsuarioResponse(usuarioDao.save(usuario));
    }

    
}


