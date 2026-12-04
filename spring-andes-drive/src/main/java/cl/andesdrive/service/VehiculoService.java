package cl.andesdrive.service;

import cl.andesdrive.model.Sucursal;
import cl.andesdrive.model.Vehiculo;
import cl.andesdrive.repository.VehiculoRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
@RequiredArgsConstructor
public class VehiculoService {

    private final VehiculoRepository vehiculoRepo;
    private final SucursalService sucursalService;

    public List<Vehiculo> listarVehiculos() {
        return vehiculoRepo.findAll();
    }

    public List<Vehiculo> listarVehiculosDisponibles() {
        return vehiculoRepo.findByEstado("DISPONIBLE");
    }

    public List<Vehiculo> listarVehiculosPorSucursal(Long sucursalId) {
        return vehiculoRepo.findBySucursalId(sucursalId);
    }

    public Vehiculo obtenerVehiculo(Long id) {
        return vehiculoRepo.findById(id)
                .orElseThrow(() -> new RuntimeException("Vehículo no encontrado con ID: " + id));
    }

    public Vehiculo guardarVehiculo(Vehiculo vehiculo) {
        Sucursal sucursal = sucursalService.obtenerSucursal(vehiculo.getSucursal().getId());
        vehiculo.setSucursal(sucursal);
        if (vehiculo.getEstado() == null || vehiculo.getEstado().isBlank()) {
            vehiculo.setEstado("DISPONIBLE");
        }
        return vehiculoRepo.save(vehiculo);
    }

    public Vehiculo actualizarVehiculo(Long id, Vehiculo datos) {
        Vehiculo existente = obtenerVehiculo(id);
        Sucursal sucursal = sucursalService.obtenerSucursal(datos.getSucursal().getId());
        existente.setPatente(datos.getPatente());
        existente.setMarca(datos.getMarca());
        existente.setModelo(datos.getModelo());
        existente.setAnio(datos.getAnio());
        existente.setTarifaDiaria(datos.getTarifaDiaria());
        existente.setEstado(datos.getEstado());
        existente.setSucursal(sucursal);
        return vehiculoRepo.save(existente);
    }

    public void eliminarVehiculo(Long id) {
        vehiculoRepo.deleteById(id);
    }
}