package cl.andesdrive.service;

import cl.andesdrive.model.Sucursal;
import cl.andesdrive.repository.SucursalRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
@RequiredArgsConstructor
public class SucursalService {

    private final SucursalRepository sucursalRepo;

    public List<Sucursal> listarSucursales() {
        return sucursalRepo.findAll();
    }

    public Sucursal obtenerSucursal(Long id) {
        return sucursalRepo.findById(id)
                .orElseThrow(() -> new RuntimeException("Sucursal no encontrada con ID: " + id));
    }

    public Sucursal guardarSucursal(Sucursal sucursal) {
        return sucursalRepo.save(sucursal);
    }

    public Sucursal actualizarSucursal(Long id, Sucursal datos) {
        Sucursal existente = obtenerSucursal(id);
        existente.setNombre(datos.getNombre());
        existente.setCiudad(datos.getCiudad());
        existente.setDireccion(datos.getDireccion());
        return sucursalRepo.save(existente);
    }

    public void eliminarSucursal(Long id) {
        sucursalRepo.deleteById(id);
    }
}